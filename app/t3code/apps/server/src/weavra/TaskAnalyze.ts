import { type WeavraTaskAnalyzeInput, WeavraTaskRpcError } from "@t3tools/contracts";
import * as HostProcess from "@t3tools/shared/HostProcess";
import * as Effect from "effect/Effect";
import { OrchestratorV2 } from "../orchestration-v2/Orchestrator.ts";
import { ProjectionStoreV2 } from "../orchestration-v2/ProjectionStore.ts";
import { ProviderAdapterRegistryV2 } from "../orchestration-v2/ProviderAdapterRegistry.ts";
import { WorkspaceExecutionOwnership } from "../workspace/WorkspaceExecutionOwnership.ts";
import { listWeavraTasks } from "./TaskPersistence.ts";

export const analyzeTask = Effect.fn("weavra.analyzeTask")(function* ({
  task: scope,
  expectedRevision,
  commandId,
  messageId,
  text,
}: WeavraTaskAnalyzeInput) {
  const ownership = yield* WorkspaceExecutionOwnership;
  if (scope.environmentId !== ownership.environmentId)
    return yield* new WeavraTaskRpcError({ code: "TARGET_CHANGED" });
  const environment = yield* HostProcess.Environment;
  if (environment.T3_WEAVRA_CONTROL !== "1")
    return yield* new WeavraTaskRpcError({ code: "RUNTIME_UNAVAILABLE" });
  const projections = yield* ProjectionStoreV2;
  const providers = yield* ProviderAdapterRegistryV2;
  const orchestrator = yield* OrchestratorV2;
  const unavailable = () => new WeavraTaskRpcError({ code: "ANALYSIS_UNAVAILABLE" });
  const unsupported = () => new WeavraTaskRpcError({ code: "UNSUPPORTED_PROVIDER" });
  const [task] = yield* listWeavraTasks(scope, scope.taskId).pipe(Effect.mapError(unavailable));
  const thread = yield* projections
    .getThreadShell(scope.threadId)
    .pipe(Effect.mapError(unavailable));
  if (task === undefined || thread?.projectId !== scope.projectId)
    return yield* new WeavraTaskRpcError({ code: "TARGET_CHANGED" });
  if (task.revision !== expectedRevision)
    return yield* new WeavraTaskRpcError({ code: "STALE_REVISION" });
  if (text.trimStart().startsWith("/")) return yield* unavailable();
  const provider = yield* providers
    .get(thread.modelSelection.instanceId)
    .pipe(Effect.mapError(unsupported));
  if (provider.driver !== "codex") return yield* unsupported();
  yield* ownership
    .withTaskAnalysis(
      task.id,
      expectedRevision,
      orchestrator.dispatch({
        type: "message.dispatch",
        commandId,
        threadId: task.threadId,
        messageId,
        text,
        attachments: [],
        modelSelection: thread.modelSelection,
        dispatchMode: { type: "start_immediately" },
        createdBy: "user",
        creationSource: "server",
      }),
    )
    .pipe(
      Effect.mapError((error) =>
        error._tag === "OrchestratorCommandIdConflictError"
          ? new WeavraTaskRpcError({ code: "COMMAND_CONFLICT" })
          : unavailable(),
      ),
    );
  return task;
});
