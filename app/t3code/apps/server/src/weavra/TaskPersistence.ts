import {
  WeavraAnalysisContext,
  WeavraAdmissionOutcome,
  WeavraCheckoutIdentity,
  WeavraCheckoutOwnership,
  WeavraTask,
  WeavraTaskExecution,
  type WeavraTaskReceipt,
  WeavraTaskRunMetadata,
  type WeavraTaskScopeInput,
  type WeavraTaskId,
  WeavraTaskSetCommand,
} from "@t3tools/contracts";
import { stableStringify } from "@t3tools/shared/relaySigning";
import { sha256Hex } from "@t3tools/shared/sha256";
import * as Effect from "effect/Effect";
import * as Option from "effect/Option";
import * as Schema from "effect/Schema";
import * as SqlClient from "effect/sql/SqlClient";

import * as ServerEnvironment from "../environment/ServerEnvironment.ts";
import * as EventStore from "../orchestration-v2/EventStore.ts";
import * as OrchestrationCommandReceipts from "../persistence/OrchestrationCommandReceipts.ts";
import {
  PersistenceSqlError,
  toPersistenceDecodeError,
  toPersistenceSqlError,
} from "../persistence/Errors.ts";

const encodeTask = Schema.encodeSync(Schema.fromJsonString(WeavraTask));
const decodeTasks = Schema.decodeUnknownEffect(
  Schema.Array(Schema.Struct({ task: Schema.fromJsonString(WeavraTask) })),
);
const decodeOwnership = Schema.decodeUnknownEffect(Schema.Array(WeavraCheckoutOwnership));
const decodeCommand = Schema.decodeUnknownEffect(WeavraTaskSetCommand);
const sameCheckout = Schema.toEquivalence(WeavraCheckoutIdentity);
const sameContext = Schema.toEquivalence(Schema.NullOr(WeavraAnalysisContext));
const sameExecution = Schema.toEquivalence(WeavraTaskExecution);
const sameMetadata = Schema.toEquivalence(WeavraTaskRunMetadata);
const sameOutcome = Schema.toEquivalence(WeavraAdmissionOutcome);

const preservesReceiptHistory = (
  previous: WeavraTaskReceipt | null,
  next: WeavraTaskReceipt | null,
) => {
  if (previous === null) return true;
  if (next === null) return false;
  if (previous.status === "UNKNOWN") return true;
  if (next.status !== "FOUND") return false;
  const before = previous.admission;
  const after = next.admission;
  if (
    !sameMetadata(before.metadata, after.metadata) ||
    before.acceptedAt !== after.acceptedAt ||
    after.updatedAt < before.updatedAt ||
    (before.cleanup !== undefined && after.cleanup === undefined) ||
    (before.cleanup === "UNCONFIRMED" && after.cleanup === "NOT_STARTED") ||
    (before.cleanup === "CONFIRMED" && after.cleanup !== "CONFIRMED") ||
    (before.outcome.status !== "ACCEPTED" && !sameOutcome(before.outcome, after.outcome))
  ) {
    return false;
  }
  if (previous.run === null) return true;
  if (
    next.run === null ||
    next.run.runId !== previous.run.runId ||
    next.run.revision < previous.run.revision
  ) {
    return false;
  }
  if (previous.run.status === next.run.status) return true;
  return (
    next.run.status !== "CREATED" &&
    next.run.revision > previous.run.revision &&
    (previous.run.status === "CREATED" ||
      previous.run.status === "RUNNING" ||
      previous.run.status === "WAITING_APPROVAL")
  );
};

const canRebindBaseline = (previous: WeavraTask, task: WeavraTask) =>
  previous.phase === "analysis" &&
  task.phase === "analysis" &&
  previous.ownership.state === "analysis" &&
  task.ownership.state === "analysis" &&
  previous.execution === null &&
  task.execution === null &&
  previous.checkout.canonicalCwd === task.checkout.canonicalCwd &&
  previous.checkout.repositoryRoot === task.checkout.repositoryRoot;

const preservesTaskHistory = (previous: WeavraTask | undefined, task: WeavraTask) => {
  if (previous === undefined) {
    return (
      task.phase === "analysis" && task.ownership.state === "analysis" && task.execution === null
    );
  }
  if (
    previous.createdAt !== task.createdAt ||
    previous.createCommandId !== task.createCommandId ||
    previous.target.workspaceRoot !== task.target.workspaceRoot ||
    previous.target.worktreePath !== task.target.worktreePath ||
    (!sameCheckout(previous.checkout, task.checkout) && !canRebindBaseline(previous, task))
  ) {
    return false;
  }
  const contextUnchanged = sameContext(previous.context, task.context);
  if (
    previous.context !== null &&
    !contextUnchanged &&
    (task.context === null || task.context.packetVersion !== previous.context.packetVersion + 1)
  ) {
    return false;
  }
  if (previous.execution?.confirmCommandId != null) {
    return (
      contextUnchanged &&
      task.execution !== null &&
      preservesReceiptHistory(previous.execution.receipt, task.execution.receipt) &&
      sameExecution({ ...previous.execution, receipt: null }, { ...task.execution, receipt: null })
    );
  }
  return true;
};

const applyTaskTransition = Effect.fn("weavra.TaskPersistence.applyTransition")(
  function* ({
    task,
    threadId,
    expectedRevision,
    expectedOwnershipGeneration,
  }: WeavraTaskSetCommand) {
    const sql = yield* SqlClient.SqlClient;
    if (
      threadId !== task.threadId ||
      task.revision !== (expectedRevision ?? 0) + 1 ||
      task.ownership.generation !== expectedOwnershipGeneration + 1
    ) {
      return yield* new PersistenceSqlError({
        operation: "applyTaskTransition",
        detail: "Task revision or ownership generation is not the next value.",
      });
    }
    if (
      task.execution !== null &&
      task.context !== null &&
      task.execution.binding.advisoryDigest !==
        `sha256:${sha256Hex(stableStringify({ domain: "weavra.analysis-context.v1", packet: task.context }))}`
    ) {
      return yield* new PersistenceSqlError({
        operation: "applyTaskTransition",
        detail: "Execution does not bind the reviewed advisory packet.",
      });
    }
    yield* sql.withTransaction(
      Effect.gen(function* () {
        const previousRows = yield* sql`
          SELECT task_json AS task FROM projection_weavra_tasks WHERE task_id = ${task.id}
        `;
        const [previous] = yield* decodeTasks(previousRows).pipe(
          Effect.mapError(toPersistenceDecodeError("applyTaskTransition")),
        );
        if (!preservesTaskHistory(previous?.task, task)) {
          return yield* new PersistenceSqlError({
            operation: "applyTaskTransition",
            detail: "Task identity and confirmed execution are immutable.",
          });
        }
        const taskJson = encodeTask(task);
        const rows =
          expectedRevision === null
            ? yield* sql`
                INSERT INTO projection_weavra_tasks
                  (task_id, environment_id, project_id, thread_id, canonical_cwd, phase,
                   ownership_state, revision, generation, task_json)
                VALUES (${task.id}, ${task.environmentId}, ${task.projectId}, ${task.threadId},
                  ${task.checkout.canonicalCwd}, ${task.phase}, ${task.ownership.state},
                  ${task.revision}, ${task.ownership.generation}, ${taskJson})
                RETURNING task_id
              `
            : yield* sql`
                UPDATE projection_weavra_tasks
                SET phase = ${task.phase}, ownership_state = ${task.ownership.state},
                    revision = ${task.revision}, generation = ${task.ownership.generation},
                    task_json = ${taskJson}
                WHERE task_id = ${task.id} AND revision = ${expectedRevision}
                  AND environment_id = ${task.environmentId} AND project_id = ${task.projectId}
                  AND thread_id = ${task.threadId} AND canonical_cwd = ${task.checkout.canonicalCwd}
                  AND ownership_state <> 'released'
                RETURNING task_id
              `;
        if (rows.length !== 1) {
          return yield* new PersistenceSqlError({
            operation: "applyTaskTransition",
            detail: "Stale task revision.",
          });
        }
        const ownerTaskId = task.ownership.state === "released" ? null : task.id;
        const pendingExecutionId =
          ownerTaskId === null ? null : (task.execution?.binding.executionId ?? null);
        const owners =
          expectedOwnershipGeneration === 0
            ? yield* sql`
                INSERT INTO workspace_execution_ownership
                  (environment_id, canonical_cwd, generation, task_id, state, pending_execution_id)
                VALUES (${task.environmentId}, ${task.checkout.canonicalCwd},
                  ${task.ownership.generation}, ${ownerTaskId}, ${task.ownership.state},
                  ${pendingExecutionId})
                RETURNING generation
              `
            : yield* sql`
                UPDATE workspace_execution_ownership
                SET generation = ${task.ownership.generation}, task_id = ${ownerTaskId},
                    state = ${task.ownership.state}, pending_execution_id = ${pendingExecutionId}
                WHERE environment_id = ${task.environmentId}
                  AND canonical_cwd = ${task.checkout.canonicalCwd}
                  AND generation = ${expectedOwnershipGeneration}
                  AND (task_id = ${task.id} OR task_id IS NULL)
                RETURNING generation
              `;
        if (owners.length !== 1) {
          return yield* new PersistenceSqlError({
            operation: "applyTaskTransition",
            detail: "Stale checkout ownership generation.",
          });
        }
        yield* sql`
          INSERT INTO weavra_ownership_changes (environment_id, canonical_cwd, thread_id)
          VALUES (${task.environmentId}, ${task.checkout.canonicalCwd}, ${task.threadId})
        `;
      }),
    );
  },
  Effect.catchTags({
    SqlError: (error) => Effect.fail(toPersistenceSqlError("applyTaskTransition")(error)),
  }),
);

export const listWeavraTasks = Effect.fn("weavra.TaskPersistence.listTasks")(function* (
  scope?: WeavraTaskScopeInput,
  taskId?: WeavraTaskId,
) {
  const sql = yield* SqlClient.SqlClient;
  const rows = yield* sql`
    SELECT task_json AS task FROM projection_weavra_tasks
    WHERE 1 = 1
    ${
      scope === undefined
        ? sql``
        : sql`
        AND environment_id = ${scope.environmentId}
          AND project_id = ${scope.projectId}
          AND thread_id = ${scope.threadId}
      `
    }
    ${taskId === undefined ? sql`` : sql`AND task_id = ${taskId}`}
    ORDER BY task_id
  `.pipe(Effect.mapError(toPersistenceSqlError("listWeavraTasks")));
  return (yield* decodeTasks(rows).pipe(
    Effect.mapError(toPersistenceDecodeError("listWeavraTasks")),
  )).map((row) => row.task);
});

export const listWeavraOwnership = Effect.fn("weavra.TaskPersistence.listOwnership")(function* () {
  const sql = yield* SqlClient.SqlClient;
  const rows = yield* sql`
    SELECT environment_id AS "environmentId", canonical_cwd AS "canonicalCwd",
      generation, task_id AS "taskId", state, pending_execution_id AS "pendingExecutionId"
    FROM workspace_execution_ownership ORDER BY environment_id, canonical_cwd
  `.pipe(Effect.mapError(toPersistenceSqlError("listWeavraOwnership")));
  return yield* decodeOwnership(rows).pipe(
    Effect.mapError(toPersistenceDecodeError("listWeavraOwnership")),
  );
});

export const dispatchTaskTransition = Effect.fn("weavra.TaskPersistence.dispatch")(
  function* (input: WeavraTaskSetCommand) {
    const command = yield* decodeCommand(input).pipe(
      Effect.mapError(toPersistenceDecodeError("dispatchTaskTransition")),
    );
    const { commandId, task, threadId, type } = command;
    const sql = yield* SqlClient.SqlClient;
    const environment = yield* ServerEnvironment.ServerEnvironmentIdentity;
    const receipts = yield* OrchestrationCommandReceipts.OrchestrationCommandReceiptRepository;
    const events = yield* EventStore.EventStoreV2;
    const taskFingerprint = `sha256:${sha256Hex(stableStringify(command))}`;
    const conflict = new PersistenceSqlError({
      operation: "dispatchTaskTransition",
      detail: "Command id was already used for a different transition.",
    });
    if (task.environmentId !== (yield* environment.getEnvironmentId)) {
      return yield* new PersistenceSqlError({
        operation: "dispatchTaskTransition",
        detail: "Task environment changed.",
      });
    }
    return yield* sql.withTransaction(
      Effect.gen(function* () {
        const prior = yield* receipts.getByCommandId({ commandId });
        if (Option.isSome(prior)) {
          const receipt = prior.value;
          if (
            receipt.aggregateKind !== "thread" ||
            receipt.aggregateId !== threadId ||
            receipt.commandType !== type ||
            receipt.taskFingerprint !== taskFingerprint
          ) {
            return yield* conflict;
          }
          if (receipt.status !== "accepted") {
            return yield* new PersistenceSqlError({
              operation: "dispatchTaskTransition",
              detail: "Task command was rejected.",
            });
          }
          return { sequence: receipt.resultSequence };
        }
        const targets = yield* sql`
          SELECT 1
          FROM orchestration_v2_projection_threads AS thread
          JOIN projection_projects AS project ON project.project_id = thread.project_id
          WHERE thread.thread_id = ${threadId}
            AND project.project_id = ${task.projectId}
            AND thread.deleted_at IS NULL AND project.deleted_at IS NULL
            AND project.workspace_root = ${task.target.workspaceRoot}
            AND json_extract(thread.payload_json, '$.worktreePath') IS ${task.target.worktreePath}
        `;
        if (targets.length !== 1) {
          return yield* new PersistenceSqlError({
            operation: "dispatchTaskTransition",
            detail: "Task thread or checkout target changed.",
          });
        }
        const sequence = yield* events.latestSequence({ threadId });
        const recorded = yield* receipts.insertIfAbsent({
          commandId,
          aggregateKind: "thread",
          aggregateId: threadId,
          commandType: type,
          acceptedAt: task.updatedAt,
          resultSequence: sequence,
          status: "accepted",
          error: null,
          taskFingerprint,
        });
        if (!recorded) return yield* conflict;
        yield* applyTaskTransition(command);
        return { sequence };
      }),
    );
  },
  Effect.catchTags({
    SqlError: (error) => Effect.fail(toPersistenceSqlError("dispatchTaskTransition")(error)),
  }),
);
