import {
  EnvironmentId,
  ProjectId,
  WeavraTaskRpcError,
  WeavraProjectSetupError,
  WS_METHODS,
  type WeavraObservation,
  type WeavraTaskReadInput,
} from "@t3tools/contracts";
import * as Effect from "effect/Effect";
import * as Clock from "effect/Clock";
import * as Duration from "effect/Duration";
import * as Option from "effect/Option";
import * as Stream from "effect/Stream";
import * as SubscriptionRef from "effect/SubscriptionRef";
import { Atom } from "effect/reactivity";
import { EnvironmentRegistry } from "../connection/registry.ts";
import { EnvironmentSupervisor } from "../connection/supervisor.ts";
import {
  requestInSession,
  subscribeDynamicWithSession,
  type EnvironmentRpcInput,
} from "../rpc/client.ts";
import type { RpcSession } from "../rpc/session.ts";
import { createEnvironmentRpcCommand, followStreamInEnvironment } from "./runtime.ts";
import {
  makeCapabilityInventoryTracker,
  type CapabilityInventoryView,
} from "./capabilityInventory.ts";

export interface WeavraViewState {
  readonly support: "unknown" | "supported" | "unsupported";
  readonly observation: WeavraObservation;
}
interface WeavraCache {
  observation?: WeavraObservation;
  owner?: symbol;
}
const empty: WeavraObservation = {
  status: "DISCONNECTED",
  snapshot: null,
  stale: true,
  observedAt: null,
  runtimeVersion: null,
  errorCode: null,
};
const initial: WeavraViewState = { support: "unknown", observation: empty };

/** Each session must receive a canonical snapshot before cached data becomes current. */
export const makeEnvironmentWeavraState = Effect.fn("EnvironmentWeavraState.make")(function* (
  projectId: ProjectId,
  cache: WeavraCache = {},
  task?: WeavraTaskReadInput,
) {
  const supervisor = yield* EnvironmentSupervisor;
  const owner = Symbol();
  cache.owner = owner;
  let current: WeavraViewState = {
    support: "unknown",
    observation: { ...(cache.observation ?? empty), status: "DISCONNECTED", stale: true },
  };
  let producer: RpcSession | undefined;
  const state = yield* SubscriptionRef.make(current);
  const update = Effect.fn("WeavraState.update")(function* (next: WeavraViewState) {
    if (cache.owner !== owner) return;
    current = next;
    cache.observation = next.observation;
    yield* SubscriptionRef.set(state, next);
  });
  const unavailable = () =>
    update({
      ...current,
      observation: {
        ...current.observation,
        status: "ERROR",
        stale: true,
        errorCode: "STATE_UNAVAILABLE",
      },
    });
  yield* SubscriptionRef.changes(supervisor.session).pipe(
    Stream.runForEach((session) => {
      if (Option.isSome(session) && producer === session.value) return Effect.void;
      producer = Option.getOrUndefined(session);
      return update({
        support: "unknown",
        observation: {
          ...current.observation,
          status: Option.isNone(session) ? "DISCONNECTED" : "RECONNECTING",
          stale: true,
        },
      });
    }),
    Effect.forkScoped,
  );
  yield* subscribeDynamicWithSession(
    WS_METHODS.weavraObserve,
    (session) =>
      Effect.gen(function* () {
        const config = yield* session.initialConfig.pipe(Effect.orElseSucceed(() => null));
        const active = yield* SubscriptionRef.get(supervisor.session);
        if (Option.isNone(active) || active.value !== session || cache.owner !== owner)
          return yield* Effect.never;
        producer = session;
        const supported =
          config?.environment.capabilities.weavraReadOnly === true &&
          (task === undefined || config.environment.capabilities.weavraTaskObservation === true);
        yield* update({
          support: supported ? "supported" : "unsupported",
          observation: { ...current.observation, status: "RECONNECTING", stale: true },
        });
        // No unknown feature RPC is ever sent to an older environment.
        if (!supported) return yield* Effect.never;
        return task === undefined ? { projectId } : { projectId, task };
      }),
    { onExpectedFailure: unavailable, onDefect: unavailable },
  ).pipe(
    Stream.runForEach(([session, observation]) =>
      Effect.gen(function* () {
        const active = yield* SubscriptionRef.get(supervisor.session);
        if (Option.isNone(active) || active.value !== session || cache.owner !== owner) return;
        producer = session;
        const previous = current.observation;
        const oldSnapshot = previous.snapshot;
        const nextSnapshot = observation.snapshot;
        if (
          oldSnapshot &&
          nextSnapshot &&
          ((oldSnapshot.projectRevision !== null &&
            (nextSnapshot.projectRevision === null ||
              nextSnapshot.projectRevision < oldSnapshot.projectRevision)) ||
            (oldSnapshot.runId === nextSnapshot.runId &&
              oldSnapshot.stateRevision !== null &&
              (nextSnapshot.stateRevision === null ||
                nextSnapshot.stateRevision < oldSnapshot.stateRevision)))
        ) {
          yield* update({
            support: "supported",
            observation: {
              ...previous,
              status: "ERROR",
              stale: true,
              errorCode: "REVISION_REGRESSION",
            },
          });
          return;
        }
        // Initial bridge connection messages have no canonical data; keep the old view visibly stale.
        const retained =
          observation.snapshot === null &&
          observation.stale &&
          previous.snapshot !== null &&
          observation.errorCode !== "PROJECT_CHANGED" &&
          observation.errorCode !== "PROJECT_UNAVAILABLE"
            ? { ...observation, snapshot: previous.snapshot, observedAt: previous.observedAt }
            : observation;
        yield* update({ support: "supported", observation: retained });
      }),
    ),
    Effect.catchCause(() => unavailable()),
    Effect.forkScoped,
  );
  yield* Effect.addFinalizer(() =>
    Effect.sync(() => {
      if (cache.owner === owner) {
        cache.observation = { ...current.observation, stale: true };
        delete cache.owner;
      }
    }),
  );
  return state;
});

export function createEnvironmentWeavraStateAtoms<R, E>(
  runtime: Atom.AtomRuntime<EnvironmentRegistry | R, E>,
) {
  const cacheFamily = Atom.family((key: string) =>
    Atom.make((): WeavraCache => ({})).pipe(
      Atom.setIdleTTL(5 * 60_000),
      Atom.withLabel(`weavra-cache:${key}`),
    ),
  );
  const family = Atom.family((key: string) => {
    const [environmentId, projectId, , task] = JSON.parse(key) as [
      string,
      string,
      string,
      WeavraTaskReadInput | null,
    ];
    const cacheAtom = cacheFamily(key);
    return runtime
      .atom(
        (get) => {
          get.mount(cacheAtom);
          const cache = get.once(cacheAtom);
          return followStreamInEnvironment(
            EnvironmentId.make(environmentId),
            Stream.unwrap(
              makeEnvironmentWeavraState(ProjectId.make(projectId), cache, task ?? undefined).pipe(
                Effect.map(SubscriptionRef.changes),
              ),
            ),
          );
        },
        { initialValue: initial },
      )
      .pipe(Atom.setIdleTTL(0), Atom.withLabel(`weavra-observation:${key}`));
  });
  return {
    stateAtom: (
      environmentId: EnvironmentId,
      projectId: ProjectId,
      workspaceRoot: string,
      task?: WeavraTaskReadInput,
    ) => family(JSON.stringify([environmentId, projectId, workspaceRoot, task ?? null])),
  };
}

function capabilityInventoryStream(projectId: ProjectId) {
  return Stream.unwrap(
    Effect.gen(function* () {
      const supervisor = yield* EnvironmentSupervisor;
      const tracker = makeCapabilityInventoryTracker();
      const state = yield* SubscriptionRef.make(tracker.view(0));
      let producer: RpcSession | undefined;
      const reset = Effect.sync(tracker.restart).pipe(
        Effect.andThen(Effect.suspend(() => SubscriptionRef.set(state, tracker.view(0)))),
      );
      yield* SubscriptionRef.changes(supervisor.session).pipe(
        Stream.runForEach((session) => {
          if (producer === Option.getOrUndefined(session)) return Effect.void;
          producer = Option.getOrUndefined(session);
          return reset;
        }),
        Effect.forkScoped,
      );
      yield* subscribeDynamicWithSession(WS_METHODS.weavraControlObserve, (session) =>
        Effect.gen(function* () {
          const config = yield* session.initialConfig.pipe(Effect.orElseSucceed(() => null));
          const active = yield* SubscriptionRef.get(supervisor.session);
          if (
            Option.getOrUndefined(active) !== session ||
            config?.environment.capabilities.weavraProjectSetup !== true
          )
            return yield* Effect.never;
          producer = session;
          yield* reset;
          return { projectId };
        }),
      ).pipe(
        Stream.runForEach(([session, observation]) =>
          Effect.gen(function* () {
            if (Option.getOrUndefined(yield* SubscriptionRef.get(supervisor.session)) !== session)
              return;
            const now = yield* Clock.currentTimeMillis;
            const view = tracker.receive(observation, now);
            yield* SubscriptionRef.set(state, view);
          }),
        ),
        Effect.catchCause(() => reset),
        Effect.forkScoped,
      );
      yield* Stream.tick(Duration.seconds(1)).pipe(
        Stream.runForEach(() =>
          Effect.gen(function* () {
            const current = yield* SubscriptionRef.get(state);
            const next = tracker.view(yield* Clock.currentTimeMillis);
            if (current.status !== next.status) yield* SubscriptionRef.set(state, next);
          }),
        ),
        Effect.forkScoped,
      );
      return SubscriptionRef.changes(state);
    }),
  );
}

export function createEnvironmentWeavraCapabilityAtoms<R, E>(
  runtime: Atom.AtomRuntime<EnvironmentRegistry | R, E>,
) {
  const family = Atom.family((key: string) => {
    const [environmentId, projectId] = JSON.parse(key) as [string, string];
    const initialValue: CapabilityInventoryView = { status: "NOT_EXPOSED", inventory: null };
    return runtime
      .atom(
        () =>
          followStreamInEnvironment(
            EnvironmentId.make(environmentId),
            capabilityInventoryStream(ProjectId.make(projectId)),
          ),
        { initialValue },
      )
      .pipe(Atom.setIdleTTL(0), Atom.withLabel(`weavra-capabilities:${key}`));
  });
  return {
    stateAtom: (environmentId: EnvironmentId, projectId: ProjectId) =>
      family(JSON.stringify([environmentId, projectId])),
  };
}

type TaskLifecycleTag =
  | typeof WS_METHODS.weavraTaskCreate
  | typeof WS_METHODS.weavraTaskAbort
  | typeof WS_METHODS.weavraTaskFollowup;

const requestWeavraTask = Effect.fn("WeavraTask.request")(function* <
  Tag extends
    | typeof WS_METHODS.weavraTaskList
    | TaskLifecycleTag
    | typeof WS_METHODS.weavraTaskAnalyze
    | typeof WS_METHODS.weavraTaskPrepare
    | typeof WS_METHODS.weavraTaskReprepare
    | typeof WS_METHODS.weavraTaskCommitDirtyBaseline
    | typeof WS_METHODS.weavraTaskConfirm
    | typeof WS_METHODS.weavraTaskEvidence
    | typeof WS_METHODS.weavraTaskCancel
    | typeof WS_METHODS.weavraTaskReadApproval
    | typeof WS_METHODS.weavraTaskResolveApproval
    | typeof WS_METHODS.weavraTaskReconcile
    | typeof WS_METHODS.weavraTaskRecover,
>(tag: Tag, input: EnvironmentRpcInput<Tag>, environmentId: EnvironmentId, scopeId: EnvironmentId) {
  if (scopeId !== environmentId) return yield* new WeavraTaskRpcError({ code: "TARGET_CHANGED" });
  const supervisor = yield* EnvironmentSupervisor;
  const session = yield* SubscriptionRef.get(supervisor.session);
  if (Option.isNone(session)) return yield* new WeavraTaskRpcError({ code: "RUNTIME_UNAVAILABLE" });
  const config = yield* session.value.initialConfig.pipe(Effect.orElseSucceed(() => null));
  const active = yield* SubscriptionRef.get(supervisor.session);
  const capability =
    tag === WS_METHODS.weavraTaskList
      ? "weavraTaskDiscovery"
      : tag === WS_METHODS.weavraTaskAnalyze
        ? "weavraTaskAnalysis"
        : tag === WS_METHODS.weavraTaskPrepare ||
            tag === WS_METHODS.weavraTaskReprepare ||
            tag === WS_METHODS.weavraTaskCommitDirtyBaseline
          ? "weavraTaskPreparation"
          : tag === WS_METHODS.weavraTaskConfirm ||
              tag === WS_METHODS.weavraTaskEvidence ||
              tag === WS_METHODS.weavraTaskCancel ||
              tag === WS_METHODS.weavraTaskReadApproval ||
              tag === WS_METHODS.weavraTaskResolveApproval ||
              tag === WS_METHODS.weavraTaskReconcile ||
              tag === WS_METHODS.weavraTaskRecover
            ? "weavraTaskConfirmation"
            : "weavraTaskLifecycle";
  if (
    Option.isNone(active) ||
    active.value !== session.value ||
    config?.environment.capabilities[capability] !== true
  )
    return yield* new WeavraTaskRpcError({ code: "RUNTIME_UNAVAILABLE" });
  const result = yield* requestInSession(session.value, tag, input);
  const current = yield* SubscriptionRef.get(supervisor.session);
  if (Option.isNone(current) || current.value !== session.value)
    return yield* new WeavraTaskRpcError({ code: "TARGET_CHANGED" });
  return result;
});

export function createEnvironmentWeavraTaskListCommand<R, E>(
  runtime: Atom.AtomRuntime<EnvironmentRegistry | R, E>,
) {
  return createEnvironmentRpcCommand(runtime, {
    label: "environment-command:weavra:task-list",
    tag: WS_METHODS.weavraTaskList,
    execute: (input, _registry, environmentId) =>
      requestWeavraTask(WS_METHODS.weavraTaskList, input, environmentId, input.environmentId),
  });
}

/** Lifecycle commands do not start a provider run. */
export function createEnvironmentWeavraTaskLifecycleCommands<R, E>(
  runtime: Atom.AtomRuntime<EnvironmentRegistry | R, E>,
) {
  return {
    create: createEnvironmentRpcCommand(runtime, {
      label: "environment-command:weavra:task-create",
      tag: WS_METHODS.weavraTaskCreate,
      execute: (input, _registry, environmentId) =>
        requestWeavraTask(WS_METHODS.weavraTaskCreate, input, environmentId, input.environmentId),
    }),
    abort: createEnvironmentRpcCommand(runtime, {
      label: "environment-command:weavra:task-abort",
      tag: WS_METHODS.weavraTaskAbort,
      execute: (input, _registry, environmentId) =>
        requestWeavraTask(
          WS_METHODS.weavraTaskAbort,
          input,
          environmentId,
          input.task.environmentId,
        ),
    }),
    followup: createEnvironmentRpcCommand(runtime, {
      label: "environment-command:weavra:task-followup",
      tag: WS_METHODS.weavraTaskFollowup,
      execute: (input, _registry, environmentId) =>
        requestWeavraTask(
          WS_METHODS.weavraTaskFollowup,
          input,
          environmentId,
          input.task.environmentId,
        ),
    }),
  };
}

export function createEnvironmentWeavraTaskAnalyzeCommand<R, E>(
  runtime: Atom.AtomRuntime<EnvironmentRegistry | R, E>,
) {
  return createEnvironmentRpcCommand(runtime, {
    label: "environment-command:weavra:task-analyze",
    tag: WS_METHODS.weavraTaskAnalyze,
    execute: (input, _registry, environmentId) =>
      requestWeavraTask(
        WS_METHODS.weavraTaskAnalyze,
        input,
        environmentId,
        input.task.environmentId,
      ),
  });
}

export function createEnvironmentWeavraTaskPrepareCommand<R, E>(
  runtime: Atom.AtomRuntime<EnvironmentRegistry | R, E>,
) {
  return createEnvironmentRpcCommand(runtime, {
    label: "environment-command:weavra:task-prepare",
    tag: WS_METHODS.weavraTaskPrepare,
    execute: (input, _registry, environmentId) =>
      requestWeavraTask(
        WS_METHODS.weavraTaskPrepare,
        input,
        environmentId,
        input.task.environmentId,
      ),
  });
}

export function createEnvironmentWeavraTaskConfirmCommand<R, E>(
  runtime: Atom.AtomRuntime<EnvironmentRegistry | R, E>,
) {
  return createEnvironmentRpcCommand(runtime, {
    label: "environment-command:weavra:task-confirm",
    tag: WS_METHODS.weavraTaskConfirm,
    execute: (input, _registry, environmentId) =>
      requestWeavraTask(
        WS_METHODS.weavraTaskConfirm,
        input,
        environmentId,
        input.task.environmentId,
      ),
  });
}

export function createEnvironmentWeavraTaskReconcileCommand<R, E>(
  runtime: Atom.AtomRuntime<EnvironmentRegistry | R, E>,
) {
  return createEnvironmentRpcCommand(runtime, {
    label: "environment-command:weavra:task-reconcile",
    tag: WS_METHODS.weavraTaskReconcile,
    execute: (input, _registry, environmentId) =>
      requestWeavraTask(WS_METHODS.weavraTaskReconcile, input, environmentId, input.environmentId),
  });
}

export function createEnvironmentWeavraTaskRecoverCommand<R, E>(
  runtime: Atom.AtomRuntime<EnvironmentRegistry | R, E>,
) {
  return createEnvironmentRpcCommand(runtime, {
    label: "environment-command:weavra:task-recover",
    tag: WS_METHODS.weavraTaskRecover,
    execute: (input, _registry, environmentId) =>
      requestWeavraTask(
        WS_METHODS.weavraTaskRecover,
        input,
        environmentId,
        input.task.environmentId,
      ),
  });
}

export function createEnvironmentWeavraTaskEvidenceCommand<R, E>(
  runtime: Atom.AtomRuntime<EnvironmentRegistry | R, E>,
) {
  return createEnvironmentRpcCommand(runtime, {
    label: "environment-command:weavra:task-evidence",
    tag: WS_METHODS.weavraTaskEvidence,
    execute: (input, _registry, environmentId) =>
      requestWeavraTask(
        WS_METHODS.weavraTaskEvidence,
        input,
        environmentId,
        input.task.environmentId,
      ),
  });
}

export function createEnvironmentWeavraTaskBaselineCommand<R, E>(
  runtime: Atom.AtomRuntime<EnvironmentRegistry | R, E>,
) {
  return createEnvironmentRpcCommand(runtime, {
    label: "environment-command:weavra:task-baseline",
    tag: WS_METHODS.weavraTaskCommitDirtyBaseline,
    execute: (input, _registry, environmentId) =>
      requestWeavraTask(
        WS_METHODS.weavraTaskCommitDirtyBaseline,
        input,
        environmentId,
        input.task.environmentId,
      ),
  });
}

export function createEnvironmentWeavraTaskReprepareCommand<R, E>(
  runtime: Atom.AtomRuntime<EnvironmentRegistry | R, E>,
) {
  return createEnvironmentRpcCommand(runtime, {
    label: "environment-command:weavra:task-reprepare",
    tag: WS_METHODS.weavraTaskReprepare,
    execute: (input, _registry, environmentId) =>
      requestWeavraTask(
        WS_METHODS.weavraTaskReprepare,
        input,
        environmentId,
        input.task.environmentId,
      ),
  });
}

export function createEnvironmentWeavraTaskCancelCommand<R, E>(
  runtime: Atom.AtomRuntime<EnvironmentRegistry | R, E>,
) {
  return createEnvironmentRpcCommand(runtime, {
    label: "environment-command:weavra:task-cancel",
    tag: WS_METHODS.weavraTaskCancel,
    execute: (input, _registry, environmentId) =>
      requestWeavraTask(
        WS_METHODS.weavraTaskCancel,
        input,
        environmentId,
        input.task.environmentId,
      ),
  });
}

export function createEnvironmentWeavraTaskApprovalCommands<R, E>(
  runtime: Atom.AtomRuntime<EnvironmentRegistry | R, E>,
) {
  return {
    read: createEnvironmentRpcCommand(runtime, {
      label: "environment-command:weavra:task-approval-read",
      tag: WS_METHODS.weavraTaskReadApproval,
      execute: (input, _registry, environmentId) =>
        requestWeavraTask(
          WS_METHODS.weavraTaskReadApproval,
          input,
          environmentId,
          input.environmentId,
        ),
    }),
    decide: createEnvironmentRpcCommand(runtime, {
      label: "environment-command:weavra:task-approval-decide",
      tag: WS_METHODS.weavraTaskResolveApproval,
      execute: (input, _registry, environmentId) =>
        requestWeavraTask(
          WS_METHODS.weavraTaskResolveApproval,
          input,
          environmentId,
          input.task.environmentId,
        ),
    }),
  };
}

export function createEnvironmentWeavraProjectSetupCommand<R, E>(
  runtime: Atom.AtomRuntime<EnvironmentRegistry | R, E>,
) {
  return createEnvironmentRpcCommand(runtime, {
    label: "environment-command:weavra:project-setup",
    tag: WS_METHODS.weavraProjectSetup,
    execute: Effect.fn("WeavraProjectSetup.execute")(function* (input, _registry, environmentId) {
      if (input.scope.environmentId !== environmentId)
        return yield* new WeavraProjectSetupError({ code: "TARGET_CHANGED" });
      const supervisor = yield* EnvironmentSupervisor;
      const session = yield* SubscriptionRef.get(supervisor.session);
      if (Option.isNone(session))
        return yield* new WeavraProjectSetupError({ code: "UNAVAILABLE" });
      const config = yield* session.value.initialConfig.pipe(Effect.orElseSucceed(() => null));
      const active = yield* SubscriptionRef.get(supervisor.session);
      if (
        Option.isNone(active) ||
        active.value !== session.value ||
        config?.environment.capabilities.weavraProjectSetup !== true
      )
        return yield* new WeavraProjectSetupError({ code: "UNAVAILABLE" });
      const result = yield* requestInSession(session.value, WS_METHODS.weavraProjectSetup, input);
      const current = yield* SubscriptionRef.get(supervisor.session);
      if (Option.isNone(current) || current.value !== session.value)
        return yield* new WeavraProjectSetupError({ code: "TARGET_CHANGED" });
      return result;
    }),
  });
}
