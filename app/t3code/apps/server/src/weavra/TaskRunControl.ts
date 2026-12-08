import {
  WeavraTaskRpcError,
  type WeavraTaskEvidenceInput,
  type WeavraTaskReadInput,
  type WeavraTaskResolveApprovalInput,
  type WeavraTaskRunInput,
} from "@t3tools/contracts";
import * as Effect from "effect/Effect";
import * as SecureRandom from "effect/crypto/SecureRandom";
import * as HostProcess from "@t3tools/shared/HostProcess";
import * as Option from "effect/Option";
import * as Stream from "effect/Stream";
import { ThreadCommandExecutor } from "../orchestration-v2/ThreadCommandExecutor.ts";
import { WorkspaceExecutionOwnership } from "../workspace/WorkspaceExecutionOwnership.ts";
import { RuntimeController } from "./RuntimeController.ts";
import { listWeavraTasks } from "./TaskPersistence.ts";
import { reconcileTask } from "./TaskReconcile.ts";

const unavailable = () => new WeavraTaskRpcError({ code: "RUNTIME_UNAVAILABLE" });
const mismatch = () => new WeavraTaskRpcError({ code: "RUN_MISMATCH" });

const readBoundRun = Effect.fn("weavra.readBoundRun")(function* (scope: WeavraTaskReadInput) {
  const ownership = yield* WorkspaceExecutionOwnership;
  const environment = yield* HostProcess.Environment;
  if (environment.T3_WEAVRA_CONTROL !== "1") return yield* unavailable();
  if (scope.environmentId !== ownership.environmentId) return yield* mismatch();
  const [task] = yield* listWeavraTasks(scope, scope.taskId).pipe(Effect.mapError(unavailable));
  const receipt = task?.execution?.receipt;
  if (!task || receipt?.status !== "FOUND" || receipt.run === null) return yield* mismatch();
  const selected = yield* ownership.resolveTarget(task.threadId).pipe(Effect.mapError(mismatch));
  if (
    selected.projectId !== task.projectId ||
    selected.canonicalCwd !== task.checkout.canonicalCwd ||
    selected.repositoryRoot !== task.checkout.repositoryRoot ||
    selected.target.workspaceRoot !== task.target.workspaceRoot ||
    selected.target.worktreePath !== task.target.worktreePath
  )
    return yield* mismatch();
  return { task, receipt, run: receipt.run };
});

export const readTaskApproval = Effect.fn("weavra.readTaskApproval")(function* (
  scope: WeavraTaskReadInput,
) {
  const runtime = yield* RuntimeController;
  const locks = yield* ThreadCommandExecutor;
  return yield* locks.withLock(
    scope.threadId,
    Effect.gen(function* () {
      const { task, run } = yield* readBoundRun(scope);
      const observation = yield* runtime.observe(task.projectId, task.threadId).pipe(
        Stream.filter((value) => !value.stale && value.state !== null),
        Stream.runHead,
        Effect.timeout("10 seconds"),
        Effect.mapError(unavailable),
      );
      const state = Option.getOrUndefined(observation)?.state;
      if (state == null) return yield* unavailable();
      if (state.pendingApproval !== null && state.pendingApproval.runId !== run.runId)
        return yield* mismatch();
      return state.pendingApproval;
    }),
  );
});

export const readTaskEvidence = Effect.fn("weavra.readTaskEvidence")(function* (
  input: WeavraTaskEvidenceInput,
) {
  const runtime = yield* RuntimeController;
  const locks = yield* ThreadCommandExecutor;
  const random = yield* SecureRandom.SecureRandom;
  return yield* locks.withLock(
    input.task.threadId,
    Effect.gen(function* () {
      const { task, receipt, run } = yield* readBoundRun(input.task);
      if (run.revision !== input.revision) return yield* mismatch();
      const observation = yield* runtime.observe(task.projectId, task.threadId).pipe(
        Stream.filter((value) => !value.stale && value.state !== null),
        Stream.runHead,
        Effect.timeout("10 seconds"),
        Effect.mapError(unavailable),
      );
      if (Option.isNone(observation)) return yield* unavailable();
      const response = yield* runtime
        .evidence(
          {
            projectId: task.projectId,
            request: {
              protocolVersion: 1,
              id: `evidence:${yield* random.uuidV4()}`,
              type: "workflow.evidence",
              binding: {
                taskId: task.id,
                environmentId: task.environmentId,
                projectId: task.projectId,
                threadId: task.threadId,
                executionId: receipt.executionId,
                runId: run.runId,
                revision: run.revision,
                diffDigest: input.diffDigest,
              },
              cursor: input.cursor,
            },
          },
          task.threadId,
        )
        .pipe(Effect.mapError(unavailable));
      if (
        !response.success ||
        (response.data.kind !== "evidence-details" &&
          response.data.kind !== "evidence-detail-unavailable")
      )
        return yield* unavailable();
      return response.data;
    }),
  );
});

export const controlTaskRun = Effect.fn("weavra.controlTaskRun")(function* (
  input: WeavraTaskRunInput | WeavraTaskResolveApprovalInput,
) {
  const { task: scope, expectedRunId, expectedStateRevision } = input;
  const ownership = yield* WorkspaceExecutionOwnership;
  const runtime = yield* RuntimeController;
  const locks = yield* ThreadCommandExecutor;
  if (scope.environmentId !== ownership.environmentId) return yield* mismatch();
  const [stored] = yield* listWeavraTasks(scope, scope.taskId).pipe(Effect.mapError(unavailable));
  const prior = stored?.execution?.receipt;
  if (prior?.status !== "FOUND" || prior.run?.runId !== expectedRunId) return yield* mismatch();
  const task = yield* reconcileTask(scope);
  yield* locks.withLock(
    scope.threadId,
    Effect.gen(function* () {
      const receipt = task.execution?.receipt;
      if (
        receipt?.status !== "FOUND" ||
        receipt.run?.runId !== expectedRunId ||
        task.ownership.state === "released" ||
        !["CREATED", "RUNNING", "WAITING_APPROVAL"].includes(receipt.run.status)
      )
        return yield* mismatch();
      const runId = receipt.run.runId;
      const observed = yield* runtime.observe(task.projectId, task.threadId).pipe(
        Stream.filter((entry) => !entry.stale && entry.state !== null),
        Stream.runHead,
        Effect.timeout("10 seconds"),
        Effect.mapError(unavailable),
      );
      const state = Option.getOrUndefined(observed)?.state;
      if (
        state == null ||
        !state.busy ||
        state.ownedRunId !== runId ||
        state.snapshot.status.run?.runId !== runId ||
        state.stateRevision !== expectedStateRevision
      )
        return yield* mismatch();
      const request =
        "approvalId" in input
          ? {
              type: "approval.resolve" as const,
              approvalId: input.approvalId,
              decision: input.decision,
            }
          : { type: "workflow.cancel" as const };
      if (
        request.type === "approval.resolve" &&
        (state.pendingApproval?.approvalId !== request.approvalId ||
          state.pendingApproval.runId !== runId)
      )
        return yield* new WeavraTaskRpcError({ code: "APPROVAL_MISMATCH" });
      const response = yield* ownership
        .withTaskControl(
          task.id,
          task.revision,
          runtime.command(
            {
              projectId: task.projectId,
              request: {
                ...request,
                protocolVersion: 1,
                id: state.nextRequestId,
                ownerId: state.ownerId,
                expectedProjectRevision: state.projectRevision,
                runId,
                expectedStateRevision,
              },
            },
            task.threadId,
          ),
        )
        .pipe(Effect.mapError(unavailable));
      if (!response.success || response.data.kind !== "accepted" || response.data.runId !== runId)
        return yield* unavailable();
    }),
  );
  return yield* reconcileTask(scope);
});
