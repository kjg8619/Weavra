import {
  CommandId,
  WeavraCheckoutIdentity,
  WeavraTaskPreview,
  WeavraTaskRpcError,
  type WeavraControlErrorCode,
  type WeavraDirtyWorkspaceDetails,
  type WeavraTask,
  type WeavraTaskPrepareInput,
} from "@t3tools/contracts";
import * as HostProcess from "@t3tools/shared/HostProcess";
import { stableStringify } from "@t3tools/shared/relaySigning";
import { sha256Hex } from "@t3tools/shared/sha256";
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

const sameCheckout = Schema.toEquivalence(WeavraCheckoutIdentity);
const samePreview = Schema.toEquivalence(WeavraTaskPreview);
const decodePreview = Schema.decodeUnknownOption(WeavraTaskPreview);

export const prepareTask = Effect.fn("weavra.prepareTask")(function* ({
  task: scope,
  expectedRevision,
  draft,
}: WeavraTaskPrepareInput) {
  const ownership = yield* WorkspaceExecutionOwnership;
  const environment = yield* HostProcess.Environment;
  const runtime = yield* RuntimeController;
  const locks = yield* ThreadCommandExecutor;
  const random = yield* SecureRandom.SecureRandom;
  const unavailable = () => new WeavraTaskRpcError({ code: "RUNTIME_UNAVAILABLE" });
  const targetChanged = () => new WeavraTaskRpcError({ code: "TARGET_CHANGED" });
  const invalid = (code: "INVALID_PREVIEW" | "STANDARD_REQUIRED" | "BINDING_MISMATCH") =>
    new WeavraTaskRpcError({ code: "PREPARE_REJECTED", prepareReason: { kind: "preview", code } });
  if (scope.environmentId !== ownership.environmentId) return yield* targetChanged();
  if (environment.T3_WEAVRA_CONTROL !== "1") return yield* unavailable();

  return yield* locks.withLock(
    scope.threadId,
    Effect.gen(function* () {
      const [task] = yield* listWeavraTasks(scope, scope.taskId).pipe(Effect.mapError(unavailable));
      if (task === undefined) return yield* targetChanged();
      if (task.revision !== expectedRevision)
        return yield* new WeavraTaskRpcError({ code: "STALE_REVISION" });
      if (
        task.ownership.state !== "analysis" ||
        !["analysis", "awaiting-confirmation"].includes(task.phase) ||
        task.execution?.confirmCommandId != null
      )
        return yield* new WeavraTaskRpcError({ code: "NOT_PREPARED" });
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
      const { context, goal, acceptanceStatements, symptomVerification } = draft;
      if (
        context.observations.some(
          ({ reference }) => reference.kind === "message" && reference.threadId !== task.threadId,
        ) ||
        (task.context !== null && context.packetVersion !== task.context.packetVersion + 1)
      )
        return yield* invalid("BINDING_MISMATCH");
      const observation = yield* runtime.observe(task.projectId, task.threadId).pipe(
        Stream.filter((value) => !value.stale && value.state !== null),
        Stream.runHead,
        Effect.timeout("10 seconds"),
        Effect.mapError(unavailable),
      );
      const state = Option.isSome(observation) ? observation.value.state : null;
      if (state === null || state.busy || state.cancelling) return yield* unavailable();
      if (task.execution !== null) {
        const current = decodePreview(state.preview);
        if (
          task.execution.preview === undefined ||
          Option.isNone(current) ||
          !samePreview(current.value, task.execution.preview) ||
          current.value.expiresAt <= DateTime.toEpochMillis(yield* DateTime.now)
        )
          return yield* new WeavraTaskRpcError({ code: "REPREPARE_REQUIRED" });
      }
      const refuseRuntime = (error: {
        code: WeavraControlErrorCode;
        details?: WeavraDirtyWorkspaceDetails;
      }) =>
        new WeavraTaskRpcError({
          code: "PREPARE_REJECTED",
          prepareReason: {
            kind: "runtime",
            code: error.code,
            ...(error.details === undefined ? {} : { details: error.details }),
          },
        });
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
      if (!identity.success) return yield* refuseRuntime(identity.error);
      if (
        identity.data.kind !== "checkout-identity" ||
        !sameCheckout(identity.data.checkout, task.checkout)
      )
        return yield* targetChanged();
      const result = yield* ownership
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
                type: "workflow.prepare",
                goal,
                acceptanceStatements,
                task: {
                  ...scope,
                  checkout: task.checkout,
                  analysisContext: context,
                  ...(symptomVerification === undefined ? {} : { symptomVerification }),
                },
              },
            },
            task.threadId,
          ),
        )
        .pipe(Effect.mapError(unavailable));
      if (!result.success) return yield* refuseRuntime(result.error);
      if (result.data.kind !== "prepared") return yield* invalid("INVALID_PREVIEW");
      if (result.data.preview.workflow !== "STANDARD") return yield* invalid("STANDARD_REQUIRED");
      const decoded = decodePreview(result.data.preview);
      if (Option.isNone(decoded)) return yield* invalid("INVALID_PREVIEW");
      const preview = decoded.value;
      const binding = preview.taskBinding;
      const symptom = binding.symptomVerification;
      const criterion =
        symptomVerification && preview.acceptanceCriteria[symptomVerification.criterionIndex - 1];
      if (
        binding.taskId !== task.id ||
        binding.environmentId !== task.environmentId ||
        binding.projectId !== task.projectId ||
        binding.threadId !== task.threadId ||
        !sameCheckout(binding.checkout, task.checkout) ||
        binding.packetVersion !== context.packetVersion ||
        preview.goal !== goal ||
        preview.acceptanceCriteria.length !== acceptanceStatements.length ||
        preview.acceptanceCriteria.some(
          (criterion, index) => criterion.statement !== acceptanceStatements[index],
        ) ||
        binding.advisoryDigest !==
          `sha256:${sha256Hex(stableStringify({ domain: "weavra.analysis-context.v1", packet: context }))}` ||
        preview.ownerId !== state.ownerId ||
        preview.projectRevision !== state.projectRevision ||
        preview.expiresAt <= DateTime.toEpochMillis(yield* DateTime.now) ||
        (symptomVerification === undefined
          ? symptom !== undefined
          : symptom === undefined ||
            symptom.checkId !== symptomVerification.checkId ||
            symptom.criterionId !== criterion?.id ||
            !criterion.checkIds.includes(symptom.checkId) ||
            !preview.checks.some((check) => check.id === symptom.checkId && check.required))
      )
        return yield* invalid("BINDING_MISMATCH");
      const next: WeavraTask = {
        ...task,
        phase: "awaiting-confirmation",
        context,
        execution: {
          binding,
          previewId: preview.previewId,
          previewDigest: preview.previewDigest,
          configDigest: preview.configDigest,
          confirmedProjectRevision: preview.projectRevision,
          confirmCommandId: null,
          receipt: null,
          preview,
        },
        revision: task.revision + 1,
        ownership: { state: "analysis", generation: task.ownership.generation + 1 },
        updatedAt: DateTime.formatIso(yield* DateTime.now),
      };
      yield* ownership
        .updateTask({
          type: "thread.weavra-task.set",
          commandId: CommandId.make(`prepare:${yield* random.uuidV4()}`),
          threadId: task.threadId,
          expectedRevision: task.revision,
          expectedOwnershipGeneration: task.ownership.generation,
          task: next,
        })
        .pipe(Effect.mapError(() => new WeavraTaskRpcError({ code: "STALE_REVISION" })));
      return next;
    }),
  );
});
