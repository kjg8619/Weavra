import {
  type OrchestrationV2DomainEvent,
  type WeavraTaskFollowupInput,
  WeavraTaskRpcError,
} from "@t3tools/contracts";
import * as IdAllocator from "@t3tools/provider-core/server/IdAllocator";
import { sha256Hex } from "@t3tools/shared/sha256";
import { stableStringify } from "@t3tools/shared/relaySigning";
import * as DateTime from "effect/DateTime";
import * as Effect from "effect/Effect";
import * as Option from "effect/Option";
import * as CommandReceiptStore from "../orchestration-v2/CommandReceiptStore.ts";
import * as EventSink from "../orchestration-v2/EventSink.ts";
import * as ProjectionStore from "../orchestration-v2/ProjectionStore.ts";
import * as ThreadCommandExecutor from "../orchestration-v2/ThreadCommandExecutor.ts";
import { WorkspaceExecutionOwnership } from "../workspace/WorkspaceExecutionOwnership.ts";
import { listWeavraTasks } from "./TaskPersistence.ts";

const commandType = "weavra.taskFollowup";

export const appendTaskFollowup = Effect.fn("weavra.appendTaskFollowup")(function* (
  input: WeavraTaskFollowupInput,
) {
  const { task: scope, commandId, messageId, text, expectedRevision } = input;
  const ownership = yield* WorkspaceExecutionOwnership;
  if (scope.environmentId !== ownership.environmentId)
    return yield* new WeavraTaskRpcError({ code: "TARGET_CHANGED" });

  const locks = yield* ThreadCommandExecutor.ThreadCommandExecutor;
  const receipts = yield* CommandReceiptStore.CommandReceiptStoreV2;
  const projection = yield* ProjectionStore.ProjectionStoreV2;
  const events = yield* EventSink.EventSinkV2;
  const ids = yield* IdAllocator.IdAllocatorV2;
  const taskFingerprint = sha256Hex(
    stableStringify([
      commandType,
      scope.environmentId,
      scope.projectId,
      scope.threadId,
      scope.taskId,
      expectedRevision,
      messageId,
      text,
    ]),
  );
  const conflict = new WeavraTaskRpcError({ code: "COMMAND_CONFLICT" });
  const unavailable = () => new WeavraTaskRpcError({ code: "INTERNAL_ERROR" });
  const matches = (receipt: CommandReceiptStore.CommandReceiptV2) =>
    receipt.threadId === scope.threadId &&
    receipt.commandType === commandType &&
    receipt.status === "accepted" &&
    receipt.taskFingerprint === taskFingerprint;

  return yield* locks.withLock(
    scope.threadId,
    Effect.gen(function* () {
      const [task] = yield* listWeavraTasks(scope, scope.taskId).pipe(Effect.mapError(unavailable));
      const thread = yield* projection
        .getThreadShell(scope.threadId)
        .pipe(Effect.mapError(unavailable));
      if (task === undefined || thread?.projectId !== scope.projectId)
        return yield* new WeavraTaskRpcError({ code: "TARGET_CHANGED" });
      const receipt = yield* receipts.getByCommandId(commandId).pipe(Effect.mapError(unavailable));
      if (Option.isSome(receipt)) return matches(receipt.value) ? task : yield* conflict;
      if (task.revision !== expectedRevision)
        return yield* new WeavraTaskRpcError({ code: "STALE_REVISION" });
      const priorMessage = yield* projection
        .getMessagesById(scope.threadId, [messageId])
        .pipe(Effect.mapError(unavailable));
      if (priorMessage.has(messageId)) return yield* conflict;

      const now = yield* DateTime.now;
      const ordinal = yield* projection
        .getNextTurnItemOrdinal(scope.threadId)
        .pipe(Effect.mapError(unavailable));
      const eventBase = { threadId: scope.threadId, occurredAt: now };
      const messageBase = {
        threadId: scope.threadId,
        runId: null,
        nodeId: null,
        text,
        attachments: [],
        createdBy: "user",
        creationSource: "server",
        updatedAt: now,
      } as const;
      const message: OrchestrationV2DomainEvent = {
        ...eventBase,
        id: yield* ids.allocate
          .event({ threadId: scope.threadId, commandId })
          .pipe(Effect.mapError(unavailable)),
        type: "message.updated",
        payload: { ...messageBase, id: messageId, role: "user", streaming: false, createdAt: now },
      };
      const turnItem: OrchestrationV2DomainEvent = {
        ...eventBase,
        id: yield* ids.allocate
          .event({ threadId: scope.threadId, commandId })
          .pipe(Effect.mapError(unavailable)),
        type: "turn-item.updated",
        payload: {
          ...messageBase,
          id: ids.derive.userTurnItem({ messageId }),
          type: "user_message",
          inputIntent: "turn_start",
          messageId,
          providerThreadId: null,
          providerTurnId: null,
          nativeItemRef: null,
          parentItemId: null,
          ordinal,
          status: "completed",
          title: null,
          startedAt: now,
          completedAt: now,
        },
      };
      const committed = yield* events
        .commitCommand({
          commandId,
          threadId: scope.threadId,
          commandType,
          taskFingerprint,
          unusedTaskMessageId: messageId,
          expectedTaskRevision: {
            taskId: scope.taskId,
            environmentId: scope.environmentId,
            projectId: scope.projectId,
            revision: expectedRevision,
          },
          acceptedAt: now,
          events: [message, turnItem],
          effects: [],
        })
        .pipe(
          Effect.mapError((cause) => {
            if (cause._tag !== "EventSinkWriteError") return unavailable();
            if (cause.taskConflict === "message-id") return conflict;
            if (cause.taskConflict === "stale-revision")
              return new WeavraTaskRpcError({ code: "STALE_REVISION" });
            return unavailable();
          }),
        );
      return matches(committed.receipt) ? task : yield* conflict;
    }),
  );
});
