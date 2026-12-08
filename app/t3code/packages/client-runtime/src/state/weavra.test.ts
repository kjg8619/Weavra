import { it } from "@effect/vitest";
import {
  AuthOrchestrationOperateScope,
  type AuthSessionState,
  CommandId,
  EnvironmentId,
  ProjectId,
  ThreadId,
  WeavraTaskId,
  WS_METHODS,
  type WeavraObservation,
  type WeavraSnapshotEnvelope,
} from "@t3tools/contracts";
import * as Effect from "effect/Effect";
import * as Deferred from "effect/Deferred";
import * as Fiber from "effect/Fiber";
import * as Layer from "effect/Layer";
import * as Option from "effect/Option";
import * as Queue from "effect/Queue";
import * as Scope from "effect/Scope";
import * as Exit from "effect/Exit";
import * as Stream from "effect/Stream";
import * as SubscriptionRef from "effect/SubscriptionRef";
import { Atom, AtomRegistry, AsyncResult } from "effect/reactivity";
import { expect, vi } from "vite-plus/test";
import {
  AVAILABLE_CONNECTION_STATE,
  PrimaryConnectionTarget,
  type NetworkStatus,
  type PreparedConnection,
} from "../connection/model.ts";
import type { ConnectionCatalogEntry } from "../connection/catalog.ts";
import { EnvironmentSupervisor } from "../connection/supervisor.ts";
import { EnvironmentRegistry } from "../connection/registry.ts";
import type { RpcSession } from "../rpc/session.ts";
import type { WsRpcProtocolClient } from "../rpc/protocol.ts";
import {
  createEnvironmentWeavraTaskConfirmCommand,
  createEnvironmentWeavraTaskListCommand,
  makeEnvironmentWeavraState,
  type WeavraViewState,
} from "./weavra.ts";

vi.mock("./session.ts", () => ({
  createEnvironmentSessionAtoms: () => ({ sessionStateAtom: sessions }),
}));
const sessions = Atom.family((_id: EnvironmentId) =>
  Atom.make<AsyncResult.AsyncResult<AuthSessionState, string>>(AsyncResult.initial()),
);

const target = new PrimaryConnectionTarget({
  environmentId: EnvironmentId.make("weavra-env"),
  label: "Fixture",
  httpBaseUrl: "http://localhost",
  wsBaseUrl: "ws://localhost",
});
function observed(
  projectRevision: number,
  stateRevision = projectRevision,
  runId = "run",
): WeavraObservation {
  const snapshot: WeavraSnapshotEnvelope = {
    protocolVersion: 1,
    runId,
    projectRevision,
    stateRevision,
    eventId: `${runId}:${stateRevision}`,
    timestamp: projectRevision,
    data: {
      status: {
        source: "durable-canonical-state",
        ownerObserved: false,
        state: "available",
        writerPresent: true,
        run: {
          runId,
          status: "RUNNING",
          phase: "IMPLEMENT",
          workflow: "STANDARD",
          risk: "R1",
          executionMode: "EDIT",
          codeRevision: 0,
          currentStep: { stepId: "implement", attempt: 1 },
          activeAgentCount: 1,
          taskContractDigest: null,
          createdAt: 1,
          updatedAt: projectRevision,
        },
      },
      graph: {
        runId,
        stateRevision,
        status: "RUNNING",
        nodes: [{ id: "implement:1", kind: "agent", status: "running", role: "Developer" }],
        edges: [],
      },
      graphAvailable: true,
      evidence: null,
      configuration: { source: "project-config-not-frozen-run-config", status: "missing" },
    },
  };
  return {
    status: "CONNECTED",
    snapshot,
    stale: false,
    runtimeVersion: "0.85.1",
    observedAt: projectRevision,
    errorCode: null,
  };
}
function session(
  events: Queue.Queue<WeavraObservation>,
  supported = true,
  onSubscribe = () => {},
): RpcSession {
  const client = {
    [WS_METHODS.weavraObserve]: () => {
      onSubscribe();
      return Stream.fromQueue(events);
    },
  } as unknown as WsRpcProtocolClient;
  return {
    client,
    initialConfig: Effect.succeed({
      environment: { capabilities: supported ? { weavraReadOnly: true } : {} },
    } as never),
    subscribeServerConfig: () => Stream.empty,
    ready: Effect.void,
    probe: Effect.void,
    inboundFrames: Effect.succeed(0),
    awaitingReply: Effect.succeed(false),
    closed: Effect.never,
  };
}
const setup = Effect.fnUntraced(function* (current: RpcSession) {
  const active = yield* SubscriptionRef.make<Option.Option<RpcSession>>(Option.some(current));
  return EnvironmentSupervisor.of({
    target,
    session: active,
    state: yield* SubscriptionRef.make(AVAILABLE_CONNECTION_STATE),
    prepared: yield* SubscriptionRef.make<Option.Option<PreparedConnection>>(Option.none()),
    connect: Effect.void,
    disconnect: Effect.void,
    retryNow: Effect.void,
  });
});
function waitFor(
  state: SubscriptionRef.SubscriptionRef<WeavraViewState>,
  predicate: (value: WeavraViewState) => boolean,
) {
  return SubscriptionRef.changes(state).pipe(
    Stream.filter(predicate),
    Stream.runHead,
    Effect.map(Option.getOrThrow),
  );
}

it.effect.each([false, true])(
  "discards a task response after session replacement (confirmation: %s)",
  (confirmation) =>
    Effect.gen(function* () {
      const events = yield* Queue.unbounded<WeavraObservation>();
      const entered = yield* Deferred.make<void>();
      const finish = yield* Deferred.make<void>();
      const previous = session(events);
      const supervisor = yield* setup({
        ...previous,
        initialConfig: Effect.succeed({
          environment: {
            capabilities: { weavraTaskDiscovery: true, weavraTaskConfirmation: confirmation },
          },
        } as never),
        client: {
          ...previous.client,
          [WS_METHODS.weavraTaskList]: () =>
            Deferred.succeed(entered, undefined).pipe(
              Effect.andThen(Deferred.await(finish)),
              Effect.as([]),
            ),
          [WS_METHODS.weavraTaskConfirm]: () =>
            Deferred.succeed(entered, undefined).pipe(Effect.andThen(Deferred.await(finish))),
        } as WsRpcProtocolClient,
      });
      const runtime = Atom.runtime(
        Layer.mock(EnvironmentRegistry)({
          entries: yield* SubscriptionRef.make<ReadonlyMap<EnvironmentId, ConnectionCatalogEntry>>(
            new Map(),
          ),
          networkStatus: yield* SubscriptionRef.make<NetworkStatus>("online"),
          run: (_id, effect) => Effect.provideService(effect, EnvironmentSupervisor, supervisor),
        }),
      );
      const command = createEnvironmentWeavraTaskListCommand(runtime);
      const confirm = createEnvironmentWeavraTaskConfirmCommand(runtime);
      const registry = yield* Effect.acquireRelease(Effect.sync(AtomRegistry.make), (value) =>
        Effect.sync(() => value.dispose()),
      );
      const sessionState = sessions(target.environmentId);
      registry.mount(sessionState);
      registry.set(
        sessionState,
        AsyncResult.success({
          authenticated: true,
          auth: {
            policy: "remote-reachable",
            bootstrapMethods: [],
            sessionMethods: [],
            sessionCookieName: "test",
          },
          scopes: [AuthOrchestrationOperateScope],
          permissions: [AuthOrchestrationOperateScope],
        }),
      );
      const scope = {
        environmentId: target.environmentId,
        projectId: ProjectId.make("project"),
        threadId: ThreadId.make("thread"),
      };
      const confirmationRequest = confirm.run(registry, {
        environmentId: scope.environmentId,
        input: {
          task: { ...scope, taskId: WeavraTaskId.make("11111111-1111-4111-8111-111111111111") },
          commandId: CommandId.make("confirm"),
          expectedRevision: 1,
        },
      });
      if (!confirmation) {
        expect(yield* confirmationRequest.pipe(Effect.flip)).toMatchObject({
          _tag: "WeavraTaskRpcError",
          code: "RUNTIME_UNAVAILABLE",
        });
      }
      const request = confirmation
        ? confirmationRequest.pipe(Effect.asVoid)
        : command
            .run(registry, { environmentId: scope.environmentId, input: scope })
            .pipe(Effect.asVoid);
      const pending = yield* request.pipe(
        Effect.flip,
        Effect.forkChild({ startImmediately: true }),
      );
      yield* Deferred.await(entered);
      yield* SubscriptionRef.set(supervisor.session, Option.some(session(events, false)));
      yield* Deferred.succeed(finish, undefined);
      expect(yield* Fiber.join(pending)).toMatchObject({
        _tag: "WeavraTaskRpcError",
        code: "TARGET_CHANGED",
      });
    }).pipe(Effect.scoped),
);

it.effect("does not send feature RPC to an environment without the capability", () =>
  Effect.gen(function* () {
    const events = yield* Queue.unbounded<WeavraObservation>();
    let calls = 0;
    const supervisor = yield* setup(
      session(events, false, () => {
        calls++;
      }),
    );
    const state = yield* makeEnvironmentWeavraState(ProjectId.make("project")).pipe(
      Effect.provideService(EnvironmentSupervisor, supervisor),
    );
    expect(
      (yield* waitFor(state, (view) => view.support === "unsupported")).observation.stale,
    ).toBe(true);
    expect(calls).toBe(0);
  }).pipe(Effect.scoped),
);

it.effect(
  "retains stale Run state through disconnect and replaces it only with a new-session canonical snapshot",
  () =>
    Effect.gen(function* () {
      const oldEvents = yield* Queue.unbounded<WeavraObservation>();
      const supervisor = yield* setup(session(oldEvents));
      const state = yield* makeEnvironmentWeavraState(ProjectId.make("project")).pipe(
        Effect.provideService(EnvironmentSupervisor, supervisor),
      );
      yield* Queue.offer(oldEvents, observed(10));
      yield* waitFor(state, (view) => !view.observation.stale);
      yield* SubscriptionRef.set(supervisor.session, Option.none());
      const disconnected = yield* waitFor(
        state,
        (view) => view.observation.status === "DISCONNECTED",
      );
      expect(disconnected.observation).toMatchObject({
        stale: true,
        snapshot: { projectRevision: 10, data: { status: { run: { status: "RUNNING" } } } },
      });
      const freshEvents = yield* Queue.unbounded<WeavraObservation>();
      yield* SubscriptionRef.set(supervisor.session, Option.some(session(freshEvents)));
      const reconnecting = yield* waitFor(
        state,
        (view) => view.support === "supported" && view.observation.status === "RECONNECTING",
      );
      expect(reconnecting.observation.snapshot?.projectRevision).toBe(10);
      expect(reconnecting.observation.stale).toBe(true);
      yield* Queue.offer(oldEvents, observed(999));
      yield* Queue.offer(freshEvents, {
        ...observed(0),
        status: "CONNECTING",
        snapshot: null,
        stale: true,
      });
      yield* waitFor(state, (view) => view.observation.status === "CONNECTING");
      expect((yield* SubscriptionRef.get(state)).observation.snapshot?.projectRevision).toBe(10);
      yield* Queue.offer(freshEvents, observed(11, 1, "new-run"));
      const connected = yield* waitFor(state, (view) => !view.observation.stale);
      expect(connected.observation.snapshot).toMatchObject({
        projectRevision: 11,
        stateRevision: 1,
        runId: "new-run",
        data: { evidence: null },
      });
    }).pipe(Effect.scoped),
);

it.effect("rejects a regressed first snapshot after the backend loses its subscription cache", () =>
  Effect.gen(function* () {
    const events = yield* Queue.unbounded<WeavraObservation>();
    const supervisor = yield* setup(session(events));
    const cache = { observation: observed(10) };
    const state = yield* makeEnvironmentWeavraState(ProjectId.make("project"), cache).pipe(
      Effect.provideService(EnvironmentSupervisor, supervisor),
    );
    yield* Queue.offer(events, observed(9));
    const failed = yield* waitFor(
      state,
      (view) => view.observation.errorCode === "REVISION_REGRESSION",
    );
    expect(failed.observation.snapshot?.projectRevision).toBe(10);
    expect(failed.observation.stale).toBe(true);
    yield* Queue.offer(events, observed(11, 9));
    yield* waitFor(state, (view) => view.observation.errorCode === "REVISION_REGRESSION");
    yield* Queue.offer(events, observed(11, 11));
    expect(
      (yield* waitFor(state, (view) => !view.observation.stale)).observation.snapshot
        ?.stateRevision,
    ).toBe(11);
  }).pipe(Effect.scoped),
);

it.effect("clears old graph and evidence when the project scope is revoked", () =>
  Effect.gen(function* () {
    const events = yield* Queue.unbounded<WeavraObservation>();
    const supervisor = yield* setup(session(events));
    const state = yield* makeEnvironmentWeavraState(ProjectId.make("project"), {
      observation: observed(3),
    }).pipe(Effect.provideService(EnvironmentSupervisor, supervisor));
    yield* Queue.offer(events, {
      ...observed(3),
      status: "ERROR",
      errorCode: "PROJECT_CHANGED",
      snapshot: null,
      stale: true,
      observedAt: null,
    });
    const revoked = yield* waitFor(
      state,
      (view) => view.observation.errorCode === "PROJECT_CHANGED",
    );
    expect(revoked.observation.snapshot).toBeNull();
    expect(revoked.observation.observedAt).toBeNull();
  }).pipe(Effect.scoped),
);

it.effect(
  "an obsolete scope cannot overwrite the successor's retained snapshot during teardown",
  () =>
    Effect.gen(function* () {
      const firstEvents = yield* Queue.unbounded<WeavraObservation>();
      const secondEvents = yield* Queue.unbounded<WeavraObservation>();
      const cache = { observation: observed(1) };
      const oldScope = yield* Scope.make();
      const firstSupervisor = yield* setup(session(firstEvents));
      yield* makeEnvironmentWeavraState(ProjectId.make("project"), cache).pipe(
        Effect.provideService(EnvironmentSupervisor, firstSupervisor),
        Scope.provide(oldScope),
      );
      const secondSupervisor = yield* setup(session(secondEvents));
      const current = yield* makeEnvironmentWeavraState(ProjectId.make("project"), cache).pipe(
        Effect.provideService(EnvironmentSupervisor, secondSupervisor),
      );
      yield* Queue.offer(secondEvents, observed(20));
      yield* waitFor(current, (view) => !view.observation.stale);
      yield* Scope.close(oldScope, Exit.void);
      expect(cache.observation.snapshot?.projectRevision).toBe(20);
      expect(cache.observation.stale).toBe(false);
    }).pipe(Effect.scoped),
);
