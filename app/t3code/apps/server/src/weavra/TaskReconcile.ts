import {
  CommandId,
  WeavraTaskExecution,
  WeavraTaskRpcError,
  type WeavraTask,
  type WeavraTaskRecoverInput,
  type WeavraTaskReadInput,
} from "@t3tools/contracts";
import * as HostProcess from "@t3tools/shared/HostProcess";
import * as SecureRandom from "effect/crypto/SecureRandom";
import * as DateTime from "effect/DateTime";
import * as Effect from "effect/Effect";
import * as Option from "effect/Option";
import * as Schema from "effect/Schema";
import * as Stream from "effect/Stream";
import { ThreadCommandExecutor } from "../orchestration-v2/ThreadCommandExecutor.ts";
import { WorkspaceExecutionOwnership } from "../workspace/WorkspaceExecutionOwnership.ts";
import { RuntimeController } from "./RuntimeController.ts";
import { listWeavraTasks } from "./TaskPersistence.ts";

const decodeExecution = Schema.decodeUnknownOption(WeavraTaskExecution);

const settleTask = Effect.fn("weavra.settleTask")(function* (
  scope: WeavraTaskReadInput,
  recoveryRevision?: number,
) {
  const ownership = yield* WorkspaceExecutionOwnership;
  const runtime = yield* RuntimeController;
  const locks = yield* ThreadCommandExecutor;
  const random = yield* SecureRandom.SecureRandom;
  const environment = yield* HostProcess.Environment;
  const unavailable = () => new WeavraTaskRpcError({ code: "RUNTIME_UNAVAILABLE" });
  const targetChanged = () => new WeavraTaskRpcError({ code: "TARGET_CHANGED" });
  if (scope.environmentId !== ownership.environmentId) return yield* targetChanged();
  if (environment.T3_WEAVRA_CONTROL !== "1") return yield* unavailable();

  return yield* locks.withLock(
    scope.threadId,
    Effect.gen(function* () {
      const [stored] = yield* listWeavraTasks(scope, scope.taskId).pipe(
        Effect.mapError(unavailable),
      );
      if (stored === undefined) return yield* targetChanged();
      if (recoveryRevision !== undefined && stored.revision !== recoveryRevision)
        return yield* new WeavraTaskRpcError({ code: "STALE_REVISION" });
      const execution = stored.execution;
      if (stored.ownership.state === "released") return stored;
      if (execution?.confirmCommandId == null) {
        if (recoveryRevision !== undefined)
          return yield* new WeavraTaskRpcError({ code: "NOT_PREPARED" });
        return stored;
      }
      if (recoveryRevision !== undefined && execution.receipt?.status !== "FOUND")
        return yield* new WeavraTaskRpcError({ code: "RECOVERY_UNKNOWN" });
      const selected = yield* ownership
        .resolveTarget(stored.threadId)
        .pipe(Effect.mapError(targetChanged));
      if (
        selected.projectId !== stored.projectId ||
        selected.canonicalCwd !== stored.checkout.canonicalCwd ||
        selected.repositoryRoot !== stored.checkout.repositoryRoot ||
        selected.target.workspaceRoot !== stored.target.workspaceRoot ||
        selected.target.worktreePath !== stored.target.worktreePath
      )
        return yield* targetChanged();

      const task =
        stored.ownership.state === "reconciling"
          ? stored
          : yield* ownership.reconcile(stored.id).pipe(Effect.mapError(unavailable));
      const observe = runtime.observe(task.projectId, task.threadId).pipe(
        Stream.filter((value) => !value.stale && value.state !== null),
        Stream.runHead,
        Effect.timeout("10 seconds"),
        Effect.mapError(unavailable),
      );
      const observed = yield* observe;
      const state = Option.getOrUndefined(observed)?.state;
      if (state == null) return yield* unavailable();
      const readReceipt = Effect.gen(function* () {
        const previous = execution.receipt;
        if (recoveryRevision !== undefined && previous?.status === "FOUND") {
          const response = yield* ownership
            .withTaskControl(
              task.id,
              task.revision,
              runtime.command(
                {
                  projectId: task.projectId,
                  request: {
                    protocolVersion: 1,
                    id: state.nextRequestId,
                    ownerId: state.ownerId,
                    expectedProjectRevision: state.projectRevision,
                    type: "workflow.recover",
                    metadata: previous.admission.metadata,
                  },
                },
                task.threadId,
              ),
            )
            .pipe(
              Effect.mapError(
                (error) =>
                  new WeavraTaskRpcError({
                    code:
                      error._tag !== "WeavraControlTransportError"
                        ? "RECOVERY_STALE"
                        : error.code === "INCOMPATIBLE_CAPABILITIES"
                          ? "RECOVERY_UNAVAILABLE"
                          : error.code === "INVALID_PAYLOAD"
                            ? "INVALID_RECEIPT"
                            : "RUNTIME_UNAVAILABLE",
                  }),
              ),
            );
          if (!response.success)
            return yield* new WeavraTaskRpcError({
              code:
                response.error.code === "BUSY"
                  ? "RECOVERY_BUSY"
                  : response.error.code === "STALE_PROJECT" ||
                      response.error.code === "OWNER_CHANGED"
                    ? "RECOVERY_STALE"
                    : "RUNTIME_UNAVAILABLE",
            });
          if (response.data.kind !== "task-recovery")
            return yield* new WeavraTaskRpcError({ code: "INVALID_RECEIPT" });
          const data = response.data;
          if (data.receipt.status === "UNKNOWN")
            return yield* new WeavraTaskRpcError({ code: "RECOVERY_UNKNOWN" });
          const reason = data.disposition === "NOT_RECOVERED" ? data.reason : undefined;
          const code =
            reason === undefined || reason === "CLEANUP_UNCONFIRMED"
              ? undefined
              : reason === "OWNER_UNPROVEN"
                ? "RECOVERY_OWNER_UNPROVEN"
                : reason === "STALE_PROJECT"
                  ? "RECOVERY_STALE"
                  : reason === "UNKNOWN_ADMISSION"
                    ? "RECOVERY_UNKNOWN"
                    : reason === "METADATA_MISMATCH"
                      ? "INVALID_RECEIPT"
                      : "RECOVERY_CONFLICT";
          return {
            receipt: data.receipt,
            failureSummary: undefined,
            protect: data.disposition === "NOT_RECOVERED" || data.cleanup === "UNCONFIRMED",
            code,
          } as const;
        }
        const response = yield* runtime
          .receipt(task.projectId, task.threadId, {
            protocolVersion: 1,
            id: `receipt:${yield* random.uuidV4()}`,
            type: "workflow.receipt",
            executionId: execution.binding.executionId,
          })
          .pipe(Effect.mapError(unavailable));
        if (!response.success || response.data.kind !== "task-receipt") return yield* unavailable();
        return { ...response.data, protect: false, code: undefined } as const;
      });
      const { receipt, failureSummary, protect, code } = yield* readReceipt;
      const nextExecution = decodeExecution({ ...execution, receipt });
      if (Option.isNone(nextExecution))
        return yield* new WeavraTaskRpcError({ code: "INVALID_RECEIPT" });
      const terminal =
        receipt.status === "FOUND" &&
        (receipt.run === null
          ? receipt.admission.outcome.status === "START_FAILED" ||
            receipt.admission.outcome.status === "INTERRUPTED_BEFORE_START"
          : ["BLOCKED", "FAILED", "CANCELLED", "INTERRUPTED", "COMPLETED"].includes(
              receipt.run.status,
            ));
      const cleaned =
        !protect &&
        terminal &&
        receipt.status === "FOUND" &&
        (receipt.admission.cleanup === "CONFIRMED" ||
          (receipt.run === null && receipt.admission.cleanup === "NOT_STARTED"));
      const next: WeavraTask = {
        ...task,
        execution: nextExecution.value,
        ...(failureSummary !== undefined &&
        cleaned &&
        receipt.status === "FOUND" &&
        receipt.run !== null &&
        receipt.run.status !== "COMPLETED" &&
        receipt.admission.cleanup === "CONFIRMED"
          ? { failureSummary }
          : {}),
        phase:
          protect || terminal || receipt.status === "UNKNOWN"
            ? "attention-required"
            : receipt.run === null
              ? "handoff"
              : "running",
        revision: task.revision + 1,
        ownership: { ...task.ownership, generation: task.ownership.generation + 1 },
        updatedAt: DateTime.formatIso(yield* DateTime.now),
      };
      yield* ownership
        .updateTask({
          type: "thread.weavra-task.set",
          commandId: CommandId.make(`reconcile:${yield* random.uuidV4()}`),
          threadId: task.threadId,
          expectedRevision: task.revision,
          expectedOwnershipGeneration: task.ownership.generation,
          task: next,
        })
        .pipe(Effect.mapError(() => new WeavraTaskRpcError({ code: "INVALID_RECEIPT" })));
      if (code !== undefined) return yield* new WeavraTaskRpcError({ code });
      if (!cleaned) return next;
      return yield* ownership
        .releaseAfterCleanup(
          task.id,
          observe.pipe(
            Effect.flatMap((fresh) => {
              const state = Option.getOrUndefined(fresh)?.state;
              if (state == null) return Effect.fail(unavailable());
              return Effect.succeed({
                executionId: execution.binding.executionId,
                runtimeIdle: !state.busy && !state.cancelling,
                activeAgentCount: state.snapshot.status.run?.activeAgentCount ?? 0,
                writerPresent: state.snapshot.status.writerPresent !== false,
              });
            }),
          ),
        )
        .pipe(Effect.mapError(() => new WeavraTaskRpcError({ code: "CLEANUP_UNPROVEN" })));
    }),
  );
});

export const reconcileTask = (scope: WeavraTaskReadInput) => settleTask(scope);
export const recoverTask = ({ task, expectedRevision }: WeavraTaskRecoverInput) =>
  settleTask(task, expectedRevision);
