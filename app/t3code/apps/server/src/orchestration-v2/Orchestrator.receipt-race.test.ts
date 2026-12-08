import { vi } from "vite-plus/test";
import { assert, it } from "@effect/vitest";
import {
  CommandId,
  EnvironmentId,
  MessageId,
  ProjectId,
  ProviderDriverKind,
  ProviderInstanceId,
  RunId,
  ThreadId,
  WeavraTaskId,
  type OrchestrationV2ServerCommand,
} from "@t3tools/contracts";
import { stableStringify } from "@t3tools/shared/relaySigning";
import { sha256Hex } from "@t3tools/shared/sha256";
import * as HostProcess from "@t3tools/shared/HostProcess";
import * as Cause from "effect/Cause";
import * as DateTime from "effect/DateTime";
import * as Deferred from "effect/Deferred";
import * as Effect from "effect/Effect";
import * as Exit from "effect/Exit";
import * as NodeCrypto from "@effect/platform-node/NodeCrypto";
import * as Layer from "effect/Layer";
import * as Option from "effect/Option";
import * as Ref from "effect/Ref";
import * as SqlClient from "effect/sql/SqlClient";
import * as SqlitePersistence from "../persistence/Sqlite.ts";
import {
  currentTaskAnalysis,
  WorkspaceExecutionOwnership,
} from "../workspace/WorkspaceExecutionOwnership.ts";
import { analyzeTask } from "../weavra/TaskAnalyze.ts";
import { CodexProviderCapabilitiesV2 } from "./Adapters/CodexAdapterV2.ts";
import * as Orchestrator from "./Orchestrator.ts";
import * as CommandReceiptStore from "./CommandReceiptStore.ts";
import * as EffectOutbox from "./EffectOutbox.ts";
import * as ProjectionStore from "./ProjectionStore.ts";
import * as ProviderAdapterRegistry from "./ProviderAdapterRegistry.ts";
import * as ProviderReplayHarness from "./testkit/ProviderReplayHarness.ts";
import type * as ProviderAdapter from "@t3tools/provider-core/server/ProviderAdapter";

const instanceId = ProviderInstanceId.make("codex");
const modelSelection = { instanceId, model: "gpt-5.1-codex" };
// Holds model-selection planning until both racing commands have read no receipt.
let capabilityGate: Effect.Effect<void> | undefined;
const adapter = {
  instanceId,
  driver: ProviderDriverKind.make("codex"),
  getCapabilities: () =>
    (capabilityGate ?? Effect.void).pipe(Effect.as(CodexProviderCapabilitiesV2)),
  planSelectionTransition: () => Effect.succeed({ type: "apply_on_next_turn" as const }),
  openSession: () => Effect.die("No provider process needed for metadata controls"),
} as ProviderAdapter.ProviderAdapterV2["Service"];
const layerDatabase = SqlitePersistence.layerMemory;
const layerTest = Layer.mergeAll(
  layerDatabase,
  CommandReceiptStore.layer.pipe(Layer.provide(layerDatabase)),
  ProjectionStore.layer.pipe(Layer.provide(NodeCrypto.layerDigest), Layer.provide(layerDatabase)),
  ProviderAdapterRegistry.layerFromAdapters([adapter]),
  ProviderReplayHarness.layerWithRegistry(
    { name: "receipt-race" },
    ProviderAdapterRegistry.layerFromAdapters([adapter]),
    { databaseLayer: layerDatabase, runEffectWorker: false },
  ),
);

it.effect("does not treat a task follow-up receipt as a generic command replay", () =>
  Effect.gen(function* () {
    const orchestrator = yield* Orchestrator.OrchestratorV2;
    const receipts = yield* CommandReceiptStore.CommandReceiptStoreV2;
    const commandId = CommandId.make("command:task-followup");
    const threadId = ThreadId.make("thread:task-followup");
    assert.isTrue(
      yield* receipts.insertIfAbsent({
        commandId,
        threadId,
        commandType: "weavra.taskFollowup",
        taskFingerprint: "sha256:followup-fingerprint",
        acceptedAt: yield* DateTime.now,
        resultSequence: 0,
        status: "accepted",
        error: null,
      }),
    );
    const error = yield* orchestrator
      .dispatch({ type: "thread.guest-share.close", commandId, threadId })
      .pipe(Effect.flip);
    assert.equal(error._tag, "OrchestratorCommandIdConflictError");
  }).pipe(Effect.provide(layerTest)),
);

it.effect("persists controlled analysis and requires exact replay authority", () =>
  Effect.gen(function* () {
    const orchestrator = yield* Orchestrator.OrchestratorV2;
    const receipts = yield* CommandReceiptStore.CommandReceiptStoreV2;
    const sql = yield* SqlClient.SqlClient;
    const outbox = yield* EffectOutbox.EffectOutboxV2;
    const projectId = ProjectId.make("project:analysis-replay");
    const now = DateTime.formatIso(yield* DateTime.now);
    const command = {
      type: "message.dispatch",
      commandId: CommandId.make("command:analysis-replay"),
      threadId: ThreadId.make("thread:analysis-replay"),
      messageId: MessageId.make("message:analysis-replay"),
      text: "Review this checkout",
      attachments: [],
      dispatchMode: { type: "start_immediately" },
      createdBy: "user",
      creationSource: "server",
      modelSelection,
    } satisfies OrchestrationV2ServerCommand;
    const analysis = {
      taskId: WeavraTaskId.make("11111111-1111-4111-8111-111111111111"),
      generation: 1,
      expectedRevision: 2,
    };
    yield* orchestrator.dispatch({
      type: "thread.create",
      commandId: CommandId.make("command:create-analysis-replay-thread"),
      threadId: command.threadId,
      projectId,
      title: "Analysis replay",
      modelSelection,
      runtimeMode: "full-access",
      interactionMode: "default",
      branch: null,
      worktreePath: null,
      createdBy: "user",
      creationSource: "web",
    });
    const taskFingerprint = `sha256:${sha256Hex(
      stableStringify({ domain: "weavra.analysis-dispatch.v1", analysis, command }),
    )}`;
    yield* sql`
      INSERT INTO projection_projects
        (project_id, title, workspace_root, scripts_json, created_at, updated_at)
      VALUES (${projectId}, 'Analysis', '/analysis-fixture', '[]', ${now}, ${now})
    `;
    const taskJson = JSON.stringify({
      id: analysis.taskId,
      environmentId: "analysis-fixture",
      projectId,
      threadId: command.threadId,
      target: { workspaceRoot: "/analysis-fixture", worktreePath: null },
      checkout: {
        canonicalCwd: "/analysis-fixture",
        repositoryRoot: "/analysis-fixture",
        headCommit: "a".repeat(40),
        workspaceDigest: `sha256:${"b".repeat(64)}`,
      },
      phase: "analysis",
      revision: analysis.expectedRevision,
      ownership: { state: "analysis", generation: analysis.generation },
      context: null,
      execution: null,
      createdAt: now,
      updatedAt: now,
    });
    yield* sql`
      INSERT INTO projection_weavra_tasks
        (task_id, environment_id, project_id, thread_id, canonical_cwd, phase,
         ownership_state, revision, generation, task_json)
      VALUES (${analysis.taskId}, 'analysis-fixture', ${projectId}, ${command.threadId},
              '/analysis-fixture', 'analysis', 'analysis',
              ${analysis.expectedRevision}, ${analysis.generation}, ${taskJson})
    `;
    yield* sql`
      INSERT INTO workspace_execution_ownership
        (environment_id, canonical_cwd, generation, task_id, state)
      VALUES ('analysis-fixture', '/analysis-fixture', ${analysis.generation},
              ${analysis.taskId}, 'analysis')
    `;
    const environmentId = EnvironmentId.make("analysis-fixture");
    const requestAnalysis = analyzeTask({
      task: { environmentId, projectId, threadId: command.threadId, taskId: analysis.taskId },
      expectedRevision: analysis.expectedRevision,
      commandId: command.commandId,
      messageId: command.messageId,
      text: command.text,
    }).pipe(
      Effect.provide(
        Layer.mock(WorkspaceExecutionOwnership)({
          environmentId,
          withTaskAnalysis: (taskId, expectedRevision, effect) =>
            effect.pipe(
              Effect.provideService(currentTaskAnalysis, {
                taskId,
                expectedRevision,
                generation: analysis.generation,
              }),
            ),
        }),
      ),
      Effect.provideService(HostProcess.Environment, { T3_WEAVRA_CONTROL: "1" }),
    );
    const admitted = yield* requestAnalysis;
    assert.equal(admitted.id, analysis.taskId);
    const [{ runId } = { runId: undefined }] = yield* sql<{ runId: RunId }>`
      SELECT run_id AS "runId" FROM weavra_analysis_admission WHERE task_id = ${analysis.taskId}
    `;
    assert.isDefined(runId);
    assert.deepEqual(
      yield* sql`
        SELECT task_id AS "taskId", generation, expected_revision AS "expectedRevision"
        FROM weavra_analysis_admission WHERE run_id = ${runId ?? null}
      `,
      [analysis],
    );
    const receipt = Option.getOrThrow(yield* receipts.getByCommandId(command.commandId));
    assert.equal(receipt.taskFingerprint, taskFingerprint);
    const effects = yield* outbox.listByCommandId(command.commandId);
    const starts = effects.filter((effect) => effect.request.type === "provider-turn.start");
    assert.lengthOf(starts, 1);
    assert.include(starts[0]?.request, { runId });
    assert.deepEqual(yield* requestAnalysis, admitted);
    assert.deepEqual(yield* outbox.listByCommandId(command.commandId), effects);
    for (const request of [
      orchestrator.dispatch(command),
      orchestrator
        .dispatch({ ...command, text: "Changed prompt" })
        .pipe(Effect.provideService(currentTaskAnalysis, analysis)),
      orchestrator
        .dispatch(command)
        .pipe(Effect.provideService(currentTaskAnalysis, { ...analysis, generation: 2 })),
    ]) {
      assert.equal((yield* request.pipe(Effect.flip))._tag, "OrchestratorCommandIdConflictError");
    }
  }).pipe(Effect.provide(layerTest)),
);

it.effect("a command id reused concurrently for two threads succeeds for only one", () =>
  Effect.gen(function* () {
    const orchestrator = yield* Orchestrator.OrchestratorV2;
    const projections = yield* ProjectionStore.ProjectionStoreV2;
    const threadIds = [ThreadId.make("thread:race-a"), ThreadId.make("thread:race-b")];
    for (const threadId of threadIds) {
      yield* orchestrator.dispatch({
        type: "thread.create",
        commandId: CommandId.make(`create:${threadId}`),
        threadId,
        projectId: ProjectId.make("project:receipt-race"),
        title: threadId,
        modelSelection,
        runtimeMode: "full-access",
        interactionMode: "default",
        branch: null,
        worktreePath: null,
        createdBy: "user",
        creationSource: "web",
      });
    }

    const arrived = yield* Ref.make(0);
    const bothArrived = yield* Deferred.make<void>();
    capabilityGate = Effect.gen(function* () {
      if ((yield* Ref.updateAndGet(arrived, (count) => count + 1)) === 2) {
        yield* Deferred.succeed(bothArrived, undefined);
      }
      yield* Deferred.await(bothArrived);
    });
    const setModel = (threadId: ThreadId) =>
      orchestrator.dispatch({
        type: "thread.model-selection.set",
        commandId: CommandId.make("command:shared"),
        threadId,
        modelSelection: { ...modelSelection, model: "gpt-6" },
      });
    const exits = yield* Effect.forEach(threadIds, (threadId) => Effect.exit(setModel(threadId)), {
      concurrency: "unbounded",
    }).pipe(Effect.ensuring(Effect.sync(() => (capabilityGate = undefined))));

    const winner = exits.findIndex(Exit.isSuccess);
    const loser = exits.findIndex(Exit.isFailure);
    assert.isAtLeast(winner, 0);
    assert.isAtLeast(loser, 0);
    const winnerExit = exits[winner]!;
    const loserExit = exits[loser]!;
    assert.isTrue(Exit.isSuccess(winnerExit) && Exit.isFailure(loserExit));
    if (Exit.isFailure(loserExit)) {
      const error = Cause.findErrorOption(loserExit.cause);
      assert.isTrue(error._tag === "Some");
      if (error._tag === "Some") {
        assert.equal(error.value._tag, "OrchestratorCommandIdConflictError");
        if (error.value._tag === "OrchestratorCommandIdConflictError") {
          assert.equal(error.value.receiptThreadId, threadIds[winner]);
          assert.equal(error.value.commandThreadId, threadIds[loser]);
        }
      }
    }

    const models = yield* Effect.forEach(threadIds, (threadId) =>
      projections.getThreadShell(threadId).pipe(Effect.map((shell) => shell?.modelSelection.model)),
    );
    assert.equal(models[winner], "gpt-6");
    assert.equal(models[loser], "gpt-5.1-codex");

    const noOpArrived = yield* Ref.make(0);
    const bothNoOpsArrived = yield* Deferred.make<void>();
    const getThreadRecords = projections.getThreadRecords;
    using _records = vi.spyOn(projections, "getThreadRecords").mockImplementation((...args) =>
      Effect.gen(function* () {
        if ((yield* Ref.updateAndGet(noOpArrived, (count) => count + 1)) === 2) {
          yield* Deferred.succeed(bothNoOpsArrived, undefined);
        }
        yield* Deferred.await(bothNoOpsArrived);
        return yield* getThreadRecords(...args);
      }),
    );
    const closeShare = (threadId: ThreadId) =>
      orchestrator.dispatch({
        type: "thread.guest-share.close",
        commandId: CommandId.make("command:shared-noop"),
        threadId,
      });
    const noOpExits = yield* Effect.forEach(
      threadIds,
      (threadId) => Effect.exit(closeShare(threadId)),
      {
        concurrency: "unbounded",
      },
    );
    const noOpWinner = noOpExits.findIndex(Exit.isSuccess);
    const noOpLoser = noOpExits.findIndex(Exit.isFailure);
    assert.isAtLeast(noOpWinner, 0);
    assert.isAtLeast(noOpLoser, 0);
    const noOpFailure = noOpExits[noOpLoser]!;
    if (Exit.isFailure(noOpFailure)) {
      const error = Cause.findErrorOption(noOpFailure.cause);
      assert.isTrue(error._tag === "Some");
      if (error._tag === "Some") {
        assert.equal(error.value._tag, "OrchestratorCommandIdConflictError");
      }
    }
    const noOpReplay = yield* closeShare(threadIds[noOpWinner]!);
    const noOpSuccess = noOpExits[noOpWinner]!;
    if (Exit.isSuccess(noOpSuccess)) {
      assert.equal(noOpReplay.sequence, noOpSuccess.value.sequence);
      assert.deepEqual(noOpReplay.storedEvents, []);
    }

    // The winner's own thread still replays its receipt.
    const replay = yield* setModel(threadIds[winner]!);
    if (Exit.isSuccess(winnerExit)) {
      assert.equal(replay.sequence, winnerExit.value.sequence);
      assert.isAbove(replay.storedEvents.length, 0);
      assert.deepEqual(
        replay.storedEvents.map((stored) => stored.sequence),
        winnerExit.value.storedEvents.map((stored) => stored.sequence),
      );
    }
  }).pipe(Effect.provide(layerTest)),
);
