import { CommandId, WeavraTaskRpcError, type WeavraTaskReprepareInput } from "@t3tools/contracts";
import * as HostProcess from "@t3tools/shared/HostProcess";
import { stableStringify } from "@t3tools/shared/relaySigning";
import { sha256Hex } from "@t3tools/shared/sha256";
import * as DateTime from "effect/DateTime";
import * as Effect from "effect/Effect";
import * as Option from "effect/Option";
import { CommandReceiptStoreV2 } from "../orchestration-v2/CommandReceiptStore.ts";
import { WorkspaceExecutionOwnership } from "../workspace/WorkspaceExecutionOwnership.ts";
import { abortUnconfirmedTask } from "./TaskAbort.ts";
import { createTask } from "./TaskCreate.ts";
import { listWeavraTasks } from "./TaskPersistence.ts";
import { prepareTask } from "./TaskPrepare.ts";

const commandType = "weavra.taskReprepare";

export const reprepareTask = Effect.fn("weavra.reprepareTask")(function* (
  input: WeavraTaskReprepareInput,
) {
  const { task: scope, commandId, draft, expectedRevision } = input;
  const ownership = yield* WorkspaceExecutionOwnership;
  const environment = yield* HostProcess.Environment;
  const receipts = yield* CommandReceiptStoreV2;
  const internal = () => new WeavraTaskRpcError({ code: "INTERNAL_ERROR" });
  const conflict = () => new WeavraTaskRpcError({ code: "COMMAND_CONFLICT" });
  if (scope.environmentId !== ownership.environmentId)
    return yield* new WeavraTaskRpcError({ code: "TARGET_CHANGED" });
  if (environment.T3_WEAVRA_CONTROL !== "1")
    return yield* new WeavraTaskRpcError({ code: "RUNTIME_UNAVAILABLE" });
  const fingerprint = sha256Hex(stableStringify({ commandType, input }));
  const createId = CommandId.make(`reprepare-create:${fingerprint}`);
  const [old] = yield* listWeavraTasks(scope, scope.taskId).pipe(Effect.mapError(internal));
  if (!old) return yield* new WeavraTaskRpcError({ code: "TARGET_CHANGED" });
  if (old.execution?.confirmCommandId != null)
    return yield* new WeavraTaskRpcError({ code: "ALREADY_CONFIRMED" });
  const prior = yield* receipts.getByCommandId(commandId).pipe(Effect.mapError(internal));
  if (Option.isSome(prior)) {
    if (
      prior.value.commandType !== commandType ||
      prior.value.threadId !== scope.threadId ||
      prior.value.taskFingerprint !== fingerprint ||
      prior.value.status !== "accepted"
    )
      return yield* conflict();
  } else {
    if (old.revision !== expectedRevision || old.ownership.state === "released")
      return yield* new WeavraTaskRpcError({ code: "STALE_REVISION" });
    const reserved = yield* receipts
      .insertIfAbsent({
        commandId,
        threadId: scope.threadId,
        commandType,
        taskFingerprint: fingerprint,
        acceptedAt: yield* DateTime.now,
        resultSequence: 0,
        status: "accepted",
        error: null,
      })
      .pipe(Effect.mapError(internal));
    if (!reserved) return yield* conflict();
  }
  if (old.ownership.state === "released") {
    if (old.revision !== expectedRevision + 1 && old.revision !== expectedRevision + 2)
      return yield* new WeavraTaskRpcError({ code: "STALE_REVISION" });
  } else {
    if (
      old.revision !== expectedRevision &&
      !(old.ownership.state === "draining" && old.revision === expectedRevision + 1)
    )
      return yield* new WeavraTaskRpcError({ code: "STALE_REVISION" });
    yield* abortUnconfirmedTask({ task: scope, expectedRevision: old.revision });
  }
  const next = yield* createTask(
    {
      environmentId: scope.environmentId,
      projectId: scope.projectId,
      threadId: scope.threadId,
      commandId: createId,
    },
    old,
  );
  if (next.execution !== null) {
    const digest = `sha256:${sha256Hex(stableStringify({ domain: "weavra.analysis-context.v1", packet: draft.context }))}`;
    if (
      next.execution.binding.advisoryDigest !== digest ||
      next.execution.preview?.goal !== draft.goal ||
      stableStringify(next.execution.preview.acceptanceCriteria.map((entry) => entry.statement)) !==
        stableStringify(draft.acceptanceStatements)
    )
      return yield* conflict();
    return next;
  }
  return yield* prepareTask({
    task: { ...scope, taskId: next.id },
    expectedRevision: next.revision,
    draft,
  });
});
