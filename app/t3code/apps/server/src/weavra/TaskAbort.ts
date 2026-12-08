import { WeavraTaskRpcError, type WeavraTaskAbortInput } from "@t3tools/contracts";
import * as Effect from "effect/Effect";
import * as FileSystem from "effect/FileSystem";
import * as Option from "effect/Option";
import * as Path from "effect/Path";
import * as Stream from "effect/Stream";
import * as ThreadCommandExecutor from "../orchestration-v2/ThreadCommandExecutor.ts";
import { WorkspaceExecutionOwnership } from "../workspace/WorkspaceExecutionOwnership.ts";
import { RuntimeController } from "./RuntimeController.ts";
import { listWeavraTasks } from "./TaskPersistence.ts";

export const abortUnconfirmedTask = Effect.fn("weavra.abortUnconfirmedTask")(function* (
  input: WeavraTaskAbortInput,
) {
  const { task: scope, expectedRevision } = input;
  const ownership = yield* WorkspaceExecutionOwnership;
  const executor = yield* ThreadCommandExecutor.ThreadCommandExecutor;
  const runtime = yield* RuntimeController;
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const targetChanged = () => new WeavraTaskRpcError({ code: "TARGET_CHANGED" });
  const cleanupUnproven = () => new WeavraTaskRpcError({ code: "CLEANUP_UNPROVEN" });
  if (scope.environmentId !== ownership.environmentId) return yield* targetChanged();
  return yield* executor.withLock(
    scope.threadId,
    Effect.gen(function* () {
      const [task] = yield* listWeavraTasks(scope, scope.taskId).pipe(
        Effect.mapError(() => new WeavraTaskRpcError({ code: "INTERNAL_ERROR" })),
      );
      if (task === undefined) return yield* targetChanged();
      if (task.execution?.confirmCommandId != null)
        return yield* new WeavraTaskRpcError({ code: "ALREADY_CONFIRMED" });
      if (task.revision !== expectedRevision)
        return yield* new WeavraTaskRpcError({ code: "STALE_REVISION" });
      if (task.ownership.state === "released") return task;
      const selected = yield* ownership
        .resolveTarget(task.threadId)
        .pipe(Effect.mapError(targetChanged));
      if (
        selected.projectId !== task.projectId ||
        selected.canonicalCwd !== task.checkout.canonicalCwd ||
        selected.repositoryRoot !== task.checkout.repositoryRoot ||
        selected.target.workspaceRoot !== task.target.workspaceRoot ||
        selected.target.worktreePath !== task.target.worktreePath
      )
        return yield* targetChanged();
      const assertRuntimeIdle = Effect.fn("weavra.abortUnconfirmedTask.assertRuntimeIdle")(
        function* () {
          const observation = yield* runtime.observe(task.projectId, task.threadId).pipe(
            Stream.filter((value) => !value.stale && value.state !== null),
            Stream.runHead,
            Effect.timeout("10 seconds"),
            Effect.mapError(cleanupUnproven),
          );
          const state = Option.isSome(observation) ? observation.value.state : null;
          if (
            state === null ||
            state.busy ||
            state.cancelling ||
            state.snapshot.status.writerPresent !== false ||
            (state.snapshot.status.run?.activeAgentCount ?? 0) !== 0 ||
            (yield* fs
              .exists(path.join(task.checkout.canonicalCwd, ".ai", "writer.lock"))
              .pipe(Effect.mapError(cleanupUnproven)))
          )
            return yield* cleanupUnproven();
        },
      );
      if (task.ownership.state !== "analysis" && task.ownership.state !== "draining")
        return yield* cleanupUnproven();
      yield* assertRuntimeIdle();
      const draining =
        task.ownership.state === "analysis"
          ? yield* ownership
              .closeAdmission(task.id, task.revision)
              .pipe(
                Effect.mapError((error) =>
                  error.reason === "stale"
                    ? new WeavraTaskRpcError({ code: "STALE_REVISION" })
                    : cleanupUnproven(),
                ),
              )
          : task;
      yield* ownership.drain(task.id).pipe(
        Effect.timeout("10 seconds"),
        Effect.mapError((error) =>
          error._tag === "WorkspaceOwnershipError" && error.reason === "terminal-active"
            ? new WeavraTaskRpcError({ code: "TERMINAL_ACTIVE" })
            : cleanupUnproven(),
        ),
      );
      yield* assertRuntimeIdle();
      return yield* ownership
        .releaseAnalysis(task.id, draining.revision)
        .pipe(Effect.mapError(cleanupUnproven));
    }),
  );
});
