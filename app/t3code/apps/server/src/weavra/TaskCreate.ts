import {
  WeavraTaskId,
  WeavraTaskRpcError,
  type WeavraTask,
  type WeavraTaskCreateInput,
} from "@t3tools/contracts";
import * as SecureRandom from "effect/crypto/SecureRandom";
import * as HostProcess from "@t3tools/shared/HostProcess";
import * as DateTime from "effect/DateTime";
import * as Effect from "effect/Effect";
import * as FileSystem from "effect/FileSystem";
import * as Option from "effect/Option";
import * as Path from "effect/Path";
import * as Stream from "effect/Stream";
import * as CommandReceipts from "../orchestration-v2/CommandReceiptStore.ts";
import * as ThreadCommandExecutor from "../orchestration-v2/ThreadCommandExecutor.ts";
import { WorkspaceExecutionOwnership } from "../workspace/WorkspaceExecutionOwnership.ts";
import { prepareTaskProject } from "./ProjectTaskPreparation.ts";
import { RuntimeController } from "./RuntimeController.ts";
import { listWeavraOwnership, listWeavraTasks } from "./TaskPersistence.ts";

export const createTask = Effect.fn("weavra.createTask")(function* (
  input: WeavraTaskCreateInput,
  previousAttempt?: Pick<WeavraTask, "checkout" | "target">,
) {
  const ownership = yield* WorkspaceExecutionOwnership;
  const controller = yield* RuntimeController;
  const receipts = yield* CommandReceipts.CommandReceiptStoreV2;
  const executor = yield* ThreadCommandExecutor.ThreadCommandExecutor;
  const random = yield* SecureRandom.SecureRandom;
  const absent = () => new WeavraTaskRpcError({ code: "TARGET_CHANGED" });
  const internal = () => new WeavraTaskRpcError({ code: "INTERNAL_ERROR" });
  const unavailable = () => new WeavraTaskRpcError({ code: "RUNTIME_UNAVAILABLE" });
  if (input.environmentId !== ownership.environmentId) return yield* absent();
  const replay = Effect.fn("weavra.createTask.replay")(function* () {
    const receipt = yield* receipts.getByCommandId(input.commandId).pipe(Effect.mapError(internal));
    if (Option.isNone(receipt)) return;
    const task = (yield* listWeavraTasks(input).pipe(Effect.mapError(internal))).find(
      (candidate) => candidate.createCommandId === input.commandId,
    );
    if (
      receipt.value.commandType !== "thread.weavra-task.set" ||
      receipt.value.threadId !== input.threadId ||
      receipt.value.status !== "accepted" ||
      task === undefined
    )
      return yield* new WeavraTaskRpcError({ code: "COMMAND_CONFLICT" });
    const selected = yield* ownership.resolveTarget(input.threadId).pipe(Effect.mapError(absent));
    if (
      selected.projectId !== input.projectId ||
      selected.canonicalCwd !== task.checkout.canonicalCwd ||
      selected.repositoryRoot !== task.checkout.repositoryRoot ||
      selected.target.workspaceRoot !== task.target.workspaceRoot ||
      selected.target.worktreePath !== task.target.worktreePath
    )
      return yield* absent();
    return task;
  });
  return yield* executor.withLock(
    input.threadId,
    Effect.gen(function* () {
      if (previousAttempt !== undefined) {
        const target = yield* ownership.resolveTarget(input.threadId).pipe(Effect.mapError(absent));
        if (
          target.projectId !== input.projectId ||
          target.canonicalCwd !== previousAttempt.checkout.canonicalCwd ||
          target.repositoryRoot !== previousAttempt.checkout.repositoryRoot ||
          target.target.workspaceRoot !== previousAttempt.target.workspaceRoot ||
          target.target.worktreePath !== previousAttempt.target.worktreePath
        )
          return yield* absent();
      }
      const previous = yield* replay();
      if (previous !== undefined) return previous;
      // Preparing a new project can write Git and setup files. Check the configured
      // Runtime first so a disabled or missing executable cannot trigger those writes.
      const environment = yield* HostProcess.Environment;
      const path = yield* Path.Path;
      const fs = yield* FileSystem.FileSystem;
      const executable = environment.T3_WEAVRA_EXECUTABLE;
      if (
        environment.T3_WEAVRA_CONTROL !== "1" ||
        !executable ||
        !path.isAbsolute(executable) ||
        /[\r\n\0]/.test(executable)
      )
        return yield* unavailable();
      const binary = yield* fs.stat(executable).pipe(Effect.mapError(unavailable));
      if (binary.type !== "File" || (binary.mode & 0o111) === 0) return yield* unavailable();
      const prepared = yield* prepareTaskProject(input).pipe(
        Effect.catchTags({
          TaskCoordinatorError: (error) =>
            Effect.fail(new WeavraTaskRpcError({ code: error.code })),
        }),
        Effect.mapError((error) => (error._tag === "WeavraTaskRpcError" ? error : internal())),
      );
      const selected = yield* ownership.resolveTarget(input.threadId).pipe(Effect.mapError(absent));
      if (
        selected.projectId !== input.projectId ||
        selected.canonicalCwd !== prepared.cwd ||
        selected.target.workspaceRoot !== prepared.workspaceRoot ||
        selected.target.worktreePath !== prepared.worktreePath ||
        (previousAttempt !== undefined &&
          (selected.canonicalCwd !== previousAttempt.checkout.canonicalCwd ||
            selected.repositoryRoot !== previousAttempt.checkout.repositoryRoot ||
            selected.target.workspaceRoot !== previousAttempt.target.workspaceRoot ||
            selected.target.worktreePath !== previousAttempt.target.worktreePath))
      )
        return yield* absent();
      // The checkout evidence must not acquire a newer ownership generation if
      // another task takes and releases the checkout while Runtime is responding.
      const owner = (yield* listWeavraOwnership().pipe(Effect.mapError(internal))).find(
        (entry) =>
          entry.environmentId === input.environmentId && entry.canonicalCwd === prepared.cwd,
      );
      if (owner !== undefined && owner.state !== "released") {
        const winner = yield* replay();
        if (winner !== undefined) return winner;
        return yield* new WeavraTaskRpcError({ code: "PROJECT_PREPARATION_BUSY" });
      }
      const generation = owner?.generation ?? 0;
      const observation = yield* controller.observe(input.projectId, input.threadId).pipe(
        Stream.filter(
          (value) =>
            (!value.stale && value.state !== null) ||
            ["ERROR", "PROTOCOL_MISMATCH", "NOT_INSTALLED", "NOT_SETUP", "CONFIG_INVALID"].includes(
              value.status,
            ),
        ),
        Stream.runHead,
        Effect.timeout("10 seconds"),
        Effect.mapError(unavailable),
      );
      if (Option.isNone(observation) || observation.value.stale || observation.value.state === null)
        return yield* unavailable();
      const response = yield* controller
        .checkout(
          {
            projectId: input.projectId,
            request: {
              protocolVersion: 1,
              id: `checkout:${yield* random.uuidV4()}`,
              type: "workflow.checkout",
            },
          },
          input.threadId,
        )
        .pipe(Effect.mapError(unavailable));
      if (!response.success) {
        switch (response.error.code) {
          case "PROJECT_NOT_CONFIGURED":
          case "WORKSPACE_EVIDENCE_CAPACITY":
          case "WORKSPACE_EVIDENCE_UNSUPPORTED":
          case "WORKSPACE_EVIDENCE_UNAVAILABLE":
            return yield* new WeavraTaskRpcError({ code: response.error.code });
          default:
            return yield* absent();
        }
      }
      if (response.data.kind !== "checkout-identity") return yield* absent();
      const checkout = response.data.checkout;
      if (
        checkout.canonicalCwd !== selected.canonicalCwd ||
        checkout.repositoryRoot !== selected.repositoryRoot
      )
        return yield* absent();
      const now = DateTime.formatIso(yield* DateTime.now);
      const task = {
        id: WeavraTaskId.make(yield* random.uuidV4()),
        createCommandId: input.commandId,
        environmentId: input.environmentId,
        projectId: input.projectId,
        threadId: input.threadId,
        target: selected.target,
        checkout,
        phase: "analysis",
        revision: 1,
        context: null,
        execution: null,
        ownership: { generation: generation + 1, state: "analysis" },
        createdAt: now,
        updatedAt: now,
      } as const;
      return yield* ownership
        .updateTask({
          type: "thread.weavra-task.set",
          commandId: input.commandId,
          threadId: input.threadId,
          expectedRevision: null,
          expectedOwnershipGeneration: generation,
          task,
        })
        .pipe(
          Effect.as(task),
          Effect.catch((error) =>
            Effect.gen(function* () {
              const winner = yield* replay();
              if (winner !== undefined) return winner;
              if (error.reason === "target-changed") return yield* absent();
              return yield* new WeavraTaskRpcError({ code: "PROJECT_PREPARATION_BUSY" });
            }),
          ),
        );
    }),
  );
});
