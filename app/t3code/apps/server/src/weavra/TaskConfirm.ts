import {
  WeavraCheckoutIdentity,
  WeavraTaskPreview,
  WeavraTaskRpcError,
  type WeavraTaskConfirmInput,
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
import { reconcileTask } from "./TaskReconcile.ts";

const sameCheckout = Schema.toEquivalence(WeavraCheckoutIdentity);
const samePreview = Schema.toEquivalence(WeavraTaskPreview);
const decodePreview = Schema.decodeUnknownOption(WeavraTaskPreview);

export const confirmTask = Effect.fn("weavra.confirmTask")(function* ({
  task: scope,
  commandId,
  expectedRevision,
}: WeavraTaskConfirmInput) {
  const ownership = yield* WorkspaceExecutionOwnership;
  const runtime = yield* RuntimeController;
  const locks = yield* ThreadCommandExecutor;
  const environment = yield* HostProcess.Environment;
  const random = yield* SecureRandom.SecureRandom;
  const unavailable = () => new WeavraTaskRpcError({ code: "RUNTIME_UNAVAILABLE" });
  const stale = () => new WeavraTaskRpcError({ code: "STALE_REVISION" });
  const targetChanged = () => new WeavraTaskRpcError({ code: "TARGET_CHANGED" });
  if (scope.environmentId !== ownership.environmentId) return yield* targetChanged();
  if (environment.T3_WEAVRA_CONTROL !== "1") return yield* unavailable();

  const refusal = yield* locks.withLock(
    scope.threadId,
    Effect.gen(function* () {
      const [task] = yield* listWeavraTasks(scope, scope.taskId).pipe(Effect.mapError(unavailable));
      if (task === undefined) return yield* targetChanged();
      const execution = task.execution;
      if (execution?.confirmCommandId != null) {
        if (execution.confirmCommandId !== commandId)
          return yield* new WeavraTaskRpcError({ code: "ALREADY_CONFIRMED" });
        return undefined;
      }
      if (task.revision !== expectedRevision) return yield* stale();
      if (
        execution?.preview === undefined ||
        !(
          (task.phase === "awaiting-confirmation" && task.ownership.state === "analysis") ||
          (task.phase === "handoff" && task.ownership.state === "draining")
        )
      )
        return yield* new WeavraTaskRpcError({ code: "NOT_PREPARED" });
      const saved = execution.preview;
      const observePreview = Effect.gen(function* () {
        const observed = yield* runtime.observe(task.projectId, task.threadId).pipe(
          Stream.filter((value) => !value.stale && value.state !== null),
          Stream.runHead,
          Effect.timeout("10 seconds"),
          Effect.mapError(unavailable),
        );
        const state = Option.getOrUndefined(observed)?.state;
        if (state == null) return yield* unavailable();
        const live = decodePreview(state.preview);
        if (
          state.busy ||
          state.cancelling ||
          Option.isNone(live) ||
          !samePreview(saved, live.value) ||
          state.ownerId !== saved.ownerId ||
          state.projectRevision !== saved.projectRevision ||
          saved.expiresAt <= DateTime.toEpochMillis(yield* DateTime.now)
        )
          return yield* new WeavraTaskRpcError({ code: "REPREPARE_REQUIRED" });
        return state;
      });
      const drain = ownership.drain(task.id).pipe(
        Effect.timeout("10 seconds"),
        Effect.mapError(
          (error) =>
            new WeavraTaskRpcError({
              code:
                error._tag === "WorkspaceOwnershipError" && error.reason === "terminal-active"
                  ? "TERMINAL_ACTIVE"
                  : "CLEANUP_UNPROVEN",
            }),
        ),
      );
      yield* observePreview;
      const draining = yield* ownership
        .closeAdmission(task.id, task.revision)
        .pipe(
          Effect.mapError((error) =>
            error.reason === "target-changed" ? targetChanged() : stale(),
          ),
        );
      yield* drain;
      const identity = yield* runtime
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
        !identity.success ||
        identity.data.kind !== "checkout-identity" ||
        !sameCheckout(identity.data.checkout, task.checkout)
      )
        return yield* targetChanged();
      yield* observePreview;
      yield* ownership
        .updateTask({
          type: "thread.weavra-task.set",
          commandId,
          threadId: task.threadId,
          expectedRevision: draining.revision,
          expectedOwnershipGeneration: draining.ownership.generation,
          task: {
            ...draining,
            execution: { ...execution, confirmCommandId: commandId },
            revision: draining.revision + 1,
            ownership: { state: "draining", generation: draining.ownership.generation + 1 },
            updatedAt: DateTime.formatIso(yield* DateTime.now),
          },
        })
        .pipe(Effect.mapError(stale));
      yield* drain;
      const handedOff = yield* ownership
        .markRuntime(task.id)
        .pipe(Effect.mapError(() => new WeavraTaskRpcError({ code: "CLEANUP_UNPROVEN" })));
      const state = yield* observePreview;
      // After the intent is durable, subsequent calls only reconcile receipts.
      const response = yield* ownership
        .withTaskControl(
          task.id,
          handedOff.revision,
          runtime.command(
            {
              projectId: task.projectId,
              request: {
                protocolVersion: 1,
                id: state.nextRequestId,
                ownerId: state.ownerId,
                expectedProjectRevision: saved.projectRevision,
                type: "workflow.confirm",
                previewId: saved.previewId,
                previewDigest: saved.previewDigest,
              },
            },
            task.threadId,
          ),
        )
        .pipe(Effect.result);
      if (response._tag === "Success" && !response.success.success) return response.success.error;
      return undefined;
    }),
  );
  const reconciled = yield* reconcileTask(scope);
  if (refusal !== undefined)
    return yield* new WeavraTaskRpcError({
      code: "PREPARE_REJECTED",
      prepareReason: {
        kind: "runtime",
        code: refusal.code,
        ...(refusal.details === undefined ? {} : { details: refusal.details }),
      },
    });
  return reconciled;
});
