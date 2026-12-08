import {
  WeavraProjectSetupError,
  WeavraControlTransportError,
  type WeavraControlInput,
  type WeavraControlResponse,
  type WeavraControlObservation,
  type WeavraControlObserveInput,
  type WeavraProjectSetupInput,
  type WeavraProjectSetupResult,
  type WeavraTask,
  type WeavraTaskCreateInput,
  type WeavraTaskAbortInput,
  type WeavraTaskAnalyzeInput,
  type WeavraTaskPrepareInput,
  type WeavraTaskReadInput,
  type WeavraTaskId,
  type WeavraTaskConfirmInput,
  type WeavraTaskRecoverInput,
  type WeavraTaskReprepareInput,
  type WeavraTaskCommitDirtyBaselineInput,
  type WeavraTaskRunInput,
  type WeavraTaskResolveApprovalInput,
  type WeavraControlApproval,
  type WeavraTaskEvidenceInput,
  type WeavraTaskEvidenceResult,
  type WeavraTaskFollowupInput,
  WeavraTaskRpcError,
} from "@t3tools/contracts";
import * as Context from "effect/Context";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import * as Stream from "effect/Stream";
import * as Scope from "effect/Scope";
import { WorkspaceExecutionOwnership } from "../workspace/WorkspaceExecutionOwnership.ts";
import { setupProject } from "./ProjectSetup.ts";
import { RuntimeController } from "./RuntimeController.ts";
import { appendTaskFollowup } from "./TaskFollowup.ts";
import { createTask } from "./TaskCreate.ts";
import { abortUnconfirmedTask } from "./TaskAbort.ts";
import { analyzeTask } from "./TaskAnalyze.ts";
import { prepareTask } from "./TaskPrepare.ts";
import { reconcileTask, recoverTask } from "./TaskReconcile.ts";
import { confirmTask } from "./TaskConfirm.ts";
import { reprepareTask } from "./TaskReprepare.ts";
import { commitTaskDirtyBaseline } from "./TaskDirtyBaseline.ts";
import { controlTaskRun, readTaskApproval, readTaskEvidence } from "./TaskRunControl.ts";

export const projectCommand = Effect.fn("ControlRpc.projectCommand")(function* (
  input: WeavraControlInput,
) {
  const { request } = input;
  if (
    request.type === "workflow.recover" ||
    (request.type === "workflow.prepare" && request.task !== undefined)
  )
    return yield* new WeavraControlTransportError({ code: "STATE_UNAVAILABLE" });
  const controller = yield* RuntimeController;
  return yield* controller.command(input);
});

export class ControlRpc extends Context.Service<
  ControlRpc,
  {
    readonly observe: (input: WeavraControlObserveInput) => Stream.Stream<WeavraControlObservation>;
    readonly command: (
      input: WeavraControlInput,
    ) => Effect.Effect<WeavraControlResponse, WeavraControlTransportError>;
    readonly subscribeTaskChanges: Effect.Effect<Stream.Stream<WeavraTaskId>, never, Scope.Scope>;
    readonly setup: (
      input: WeavraProjectSetupInput,
    ) => Effect.Effect<WeavraProjectSetupResult, WeavraProjectSetupError>;
    readonly followup: (
      input: WeavraTaskFollowupInput,
    ) => Effect.Effect<WeavraTask, WeavraTaskRpcError>;
    readonly createTask: (
      input: WeavraTaskCreateInput,
    ) => Effect.Effect<WeavraTask, WeavraTaskRpcError>;
    readonly abortTask: (
      input: WeavraTaskAbortInput,
    ) => Effect.Effect<WeavraTask, WeavraTaskRpcError>;
    readonly analyzeTask: (
      input: WeavraTaskAnalyzeInput,
    ) => Effect.Effect<WeavraTask, WeavraTaskRpcError>;
    readonly prepareTask: (
      input: WeavraTaskPrepareInput,
    ) => Effect.Effect<WeavraTask, WeavraTaskRpcError>;
    readonly reconcileTask: (
      input: WeavraTaskReadInput,
    ) => Effect.Effect<WeavraTask, WeavraTaskRpcError>;
    readonly confirmTask: (
      input: WeavraTaskConfirmInput,
    ) => Effect.Effect<WeavraTask, WeavraTaskRpcError>;
    readonly recoverTask: (
      input: WeavraTaskRecoverInput,
    ) => Effect.Effect<WeavraTask, WeavraTaskRpcError>;
    readonly reprepareTask: (
      input: WeavraTaskReprepareInput,
    ) => Effect.Effect<WeavraTask, WeavraTaskRpcError>;
    readonly commitTaskDirtyBaseline: (
      input: WeavraTaskCommitDirtyBaselineInput,
    ) => Effect.Effect<WeavraTask, WeavraTaskRpcError>;
    readonly controlTaskRun: (
      input: WeavraTaskRunInput | WeavraTaskResolveApprovalInput,
    ) => Effect.Effect<WeavraTask, WeavraTaskRpcError>;
    readonly readTaskApproval: (
      input: WeavraTaskReadInput,
    ) => Effect.Effect<WeavraControlApproval | null, WeavraTaskRpcError>;
    readonly readTaskEvidence: (
      input: WeavraTaskEvidenceInput,
    ) => Effect.Effect<WeavraTaskEvidenceResult, WeavraTaskRpcError>;
  }
>()("t3/weavra/ControlRpc") {}

export const unavailable = ControlRpc.of({
  command: Effect.fn("ControlRpc.unavailableCommand")(() =>
    Effect.fail(new WeavraControlTransportError({ code: "INCOMPATIBLE_CAPABILITIES" })),
  ),
  subscribeTaskChanges: Effect.succeed(Stream.empty),
  observe: () =>
    Stream.make({
      status: "ERROR",
      state: null,
      capabilities: null,
      stale: true,
      observedAt: null,
      errorCode: "INCOMPATIBLE_CAPABILITIES",
    }),
  setup: Effect.fn("ControlRpc.unavailableSetup")(() =>
    Effect.fail(new WeavraProjectSetupError({ code: "UNAVAILABLE" })),
  ),
  followup: Effect.fn("ControlRpc.unavailableFollowup")(() =>
    Effect.fail(new WeavraTaskRpcError({ code: "RUNTIME_UNAVAILABLE" })),
  ),
  createTask: Effect.fn("ControlRpc.unavailableCreate")(() =>
    Effect.fail(new WeavraTaskRpcError({ code: "RUNTIME_UNAVAILABLE" })),
  ),
  abortTask: Effect.fn("ControlRpc.unavailableAbort")(() =>
    Effect.fail(new WeavraTaskRpcError({ code: "RUNTIME_UNAVAILABLE" })),
  ),
  analyzeTask: Effect.fn("ControlRpc.unavailableAnalysis")(() =>
    Effect.fail(new WeavraTaskRpcError({ code: "RUNTIME_UNAVAILABLE" })),
  ),
  prepareTask: Effect.fn("ControlRpc.unavailablePrepare")(() =>
    Effect.fail(new WeavraTaskRpcError({ code: "RUNTIME_UNAVAILABLE" })),
  ),
  reconcileTask: Effect.fn("ControlRpc.unavailableReconcile")(() =>
    Effect.fail(new WeavraTaskRpcError({ code: "RUNTIME_UNAVAILABLE" })),
  ),
  confirmTask: Effect.fn("ControlRpc.unavailableConfirm")(() =>
    Effect.fail(new WeavraTaskRpcError({ code: "RUNTIME_UNAVAILABLE" })),
  ),
  recoverTask: Effect.fn("ControlRpc.unavailableRecover")(() =>
    Effect.fail(new WeavraTaskRpcError({ code: "RUNTIME_UNAVAILABLE" })),
  ),
  reprepareTask: Effect.fn("ControlRpc.unavailableReprepare")(() =>
    Effect.fail(new WeavraTaskRpcError({ code: "RUNTIME_UNAVAILABLE" })),
  ),
  commitTaskDirtyBaseline: Effect.fn("ControlRpc.unavailableDirtyBaseline")(() =>
    Effect.fail(new WeavraTaskRpcError({ code: "RUNTIME_UNAVAILABLE" })),
  ),
  controlTaskRun: Effect.fn("ControlRpc.unavailableRunControl")(() =>
    Effect.fail(new WeavraTaskRpcError({ code: "RUNTIME_UNAVAILABLE" })),
  ),
  readTaskApproval: Effect.fn("ControlRpc.unavailableTaskApproval")(() =>
    Effect.fail(new WeavraTaskRpcError({ code: "RUNTIME_UNAVAILABLE" })),
  ),
  readTaskEvidence: Effect.fn("ControlRpc.unavailableTaskEvidence")(() =>
    Effect.fail(new WeavraTaskRpcError({ code: "RUNTIME_UNAVAILABLE" })),
  ),
});

export const layer = Layer.effect(
  ControlRpc,
  Effect.gen(function* () {
    const controller = yield* RuntimeController;
    const ownership = yield* WorkspaceExecutionOwnership;
    const services =
      yield* Effect.context<
        Effect.Services<
          | ReturnType<typeof setupProject>
          | ReturnType<typeof appendTaskFollowup>
          | ReturnType<typeof createTask>
          | ReturnType<typeof abortUnconfirmedTask>
          | ReturnType<typeof analyzeTask>
          | ReturnType<typeof prepareTask>
          | ReturnType<typeof reconcileTask>
          | ReturnType<typeof confirmTask>
          | ReturnType<typeof recoverTask>
          | ReturnType<typeof reprepareTask>
          | ReturnType<typeof commitTaskDirtyBaseline>
          | ReturnType<typeof controlTaskRun>
          | ReturnType<typeof readTaskApproval>
          | ReturnType<typeof readTaskEvidence>
        >
      >();
    return ControlRpc.of({
      observe: ({ projectId }) => controller.observe(projectId),
      command: Effect.fn("ControlRpc.command")((input: WeavraControlInput) =>
        projectCommand(input).pipe(Effect.provideService(RuntimeController, controller)),
      ),
      subscribeTaskChanges: ownership.subscribeTaskChanges,
      setup: Effect.fn("ControlRpc.setup")((input: WeavraProjectSetupInput) =>
        setupProject(input).pipe(Effect.provide(services)),
      ),
      followup: Effect.fn("ControlRpc.followup")((input: WeavraTaskFollowupInput) =>
        appendTaskFollowup(input).pipe(Effect.provide(services)),
      ),
      createTask: Effect.fn("ControlRpc.createTask")((input: WeavraTaskCreateInput) =>
        createTask(input).pipe(Effect.provide(services)),
      ),
      abortTask: Effect.fn("ControlRpc.abortTask")((input: WeavraTaskAbortInput) =>
        abortUnconfirmedTask(input).pipe(Effect.provide(services)),
      ),
      analyzeTask: Effect.fn("ControlRpc.analyzeTask")((input: WeavraTaskAnalyzeInput) =>
        analyzeTask(input).pipe(Effect.provide(services)),
      ),
      prepareTask: Effect.fn("ControlRpc.prepareTask")((input: WeavraTaskPrepareInput) =>
        prepareTask(input).pipe(Effect.provide(services)),
      ),
      reconcileTask: Effect.fn("ControlRpc.reconcileTask")((input: WeavraTaskReadInput) =>
        reconcileTask(input).pipe(Effect.provide(services)),
      ),
      confirmTask: Effect.fn("ControlRpc.confirmTask")((input: WeavraTaskConfirmInput) =>
        confirmTask(input).pipe(Effect.provide(services)),
      ),
      recoverTask: Effect.fn("ControlRpc.recoverTask")((input: WeavraTaskRecoverInput) =>
        recoverTask(input).pipe(Effect.provide(services)),
      ),
      reprepareTask: Effect.fn("ControlRpc.reprepareTask")((input: WeavraTaskReprepareInput) =>
        reprepareTask(input).pipe(Effect.provide(services)),
      ),
      commitTaskDirtyBaseline: Effect.fn("ControlRpc.commitTaskDirtyBaseline")(
        (input: WeavraTaskCommitDirtyBaselineInput) =>
          commitTaskDirtyBaseline(input).pipe(Effect.provide(services)),
      ),
      controlTaskRun: Effect.fn("ControlRpc.controlTaskRun")(
        (input: WeavraTaskRunInput | WeavraTaskResolveApprovalInput) =>
          controlTaskRun(input).pipe(Effect.provide(services)),
      ),
      readTaskApproval: Effect.fn("ControlRpc.readTaskApproval")((input: WeavraTaskReadInput) =>
        readTaskApproval(input).pipe(Effect.provide(services)),
      ),
      readTaskEvidence: Effect.fn("ControlRpc.readTaskEvidence")((input: WeavraTaskEvidenceInput) =>
        readTaskEvidence(input).pipe(Effect.provide(services)),
      ),
    });
  }),
);
