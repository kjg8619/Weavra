import { WeavraTaskRpcError, type WeavraTaskCommitDirtyBaselineInput } from "@t3tools/contracts";
import * as HostProcess from "@t3tools/shared/HostProcess";
import * as SecureRandom from "effect/crypto/SecureRandom";
import * as Effect from "effect/Effect";
import * as FileSystem from "effect/FileSystem";
import * as Option from "effect/Option";
import * as Path from "effect/Path";
import * as Stream from "effect/Stream";
import { ServerConfig } from "../config.ts";
import { ThreadCommandExecutor } from "../orchestration-v2/ThreadCommandExecutor.ts";
import { WorkspaceExecutionOwnership } from "../workspace/WorkspaceExecutionOwnership.ts";
import { commitDirtyBaseline } from "./ProjectDirtyBaseline.ts";
import { RuntimeController } from "./RuntimeController.ts";
import { listWeavraTasks } from "./TaskPersistence.ts";

export const commitTaskDirtyBaseline = Effect.fn("weavra.commitTaskDirtyBaseline")(function* (
  input: WeavraTaskCommitDirtyBaselineInput,
) {
  const { task: scope, expectedRevision, files, consent } = input;
  const environment = yield* HostProcess.Environment;
  const ownership = yield* WorkspaceExecutionOwnership;
  const runtime = yield* RuntimeController;
  const locks = yield* ThreadCommandExecutor;
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const config = yield* ServerConfig;
  const random = yield* SecureRandom.SecureRandom;
  const targetChanged = () => new WeavraTaskRpcError({ code: "TARGET_CHANGED" });
  const refused = () => new WeavraTaskRpcError({ code: "DIRTY_BASELINE_REFUSED" });
  const unavailable = () => new WeavraTaskRpcError({ code: "RUNTIME_UNAVAILABLE" });
  if (scope.environmentId !== ownership.environmentId) return yield* targetChanged();
  if (environment.T3_WEAVRA_CONTROL !== "1") return yield* unavailable();
  if (consent !== true) return yield* refused();

  return yield* locks.withLock(
    scope.threadId,
    Effect.gen(function* () {
      const [stored] = yield* listWeavraTasks(scope, scope.taskId).pipe(
        Effect.mapError(unavailable),
      );
      if (!stored) return yield* targetChanged();
      return yield* ownership
        .rebindAnalysisCheckout(stored.id, expectedRevision, (task) =>
          Effect.gen(function* () {
            const cwd = task.checkout.canonicalCwd;
            const observation = yield* runtime.observe(task.projectId, task.threadId).pipe(
              Stream.filter((value) => !value.stale && value.state !== null),
              Stream.runHead,
              Effect.timeout("10 seconds"),
              Effect.mapError(unavailable),
            );
            const state = Option.getOrUndefined(observation)?.state;
            if (
              !state ||
              state.busy ||
              state.cancelling ||
              state.snapshot.status.writerPresent !== false ||
              (state.snapshot.status.run?.activeAgentCount ?? 0) !== 0 ||
              (yield* fs
                .exists(path.join(cwd, ".ai", "writer.lock"))
                .pipe(Effect.mapError(refused)))
            )
              return yield* refused();
            const { headCommit } = yield* commitDirtyBaseline({
              cwd,
              files,
              consent,
              expectedHead: task.checkout.headCommit,
              protectedRoots: [
                config.baseDir,
                ...(environment.WEAVRA_HOME ? [environment.WEAVRA_HOME] : []),
              ],
            }).pipe(
              Effect.mapError(
                (error) =>
                  new WeavraTaskRpcError({
                    code:
                      error.code === "DIRTY_SET_CHANGED"
                        ? "DIRTY_SET_CHANGED"
                        : error.code === "HEAD_CHANGED"
                          ? "TARGET_CHANGED"
                          : error.code === "UNAVAILABLE"
                            ? "PROJECT_PREPARATION_FAILED"
                            : "DIRTY_BASELINE_REFUSED",
                  }),
              ),
            );
            const result = yield* runtime
              .checkout(
                {
                  projectId: task.projectId,
                  request: {
                    protocolVersion: 1,
                    id: `checkout:${yield* random.uuidV4()}`,
                    type: "workflow.checkout",
                  },
                },
                task.threadId,
              )
              .pipe(Effect.mapError(unavailable));
            if (
              !result.success ||
              result.data.kind !== "checkout-identity" ||
              result.data.checkout.headCommit !== headCommit
            )
              return yield* targetChanged();
            return result.data.checkout;
          }),
        )
        .pipe(
          Effect.catchTags({
            WorkspaceOwnershipError: (error) =>
              Effect.fail(
                error.reason === "target-changed"
                  ? targetChanged()
                  : error.reason === "stale"
                    ? new WeavraTaskRpcError({ code: "STALE_REVISION" })
                    : refused(),
              ),
          }),
        );
    }),
  );
});
