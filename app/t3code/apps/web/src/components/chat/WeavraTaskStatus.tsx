import {
  createEnvironmentWeavraTaskAnalyzeCommand,
  createEnvironmentWeavraTaskBaselineCommand,
  createEnvironmentWeavraTaskCancelCommand,
  createEnvironmentWeavraTaskConfirmCommand,
  createEnvironmentWeavraTaskLifecycleCommands,
  createEnvironmentWeavraTaskListCommand,
  createEnvironmentWeavraTaskPrepareCommand,
  createEnvironmentWeavraTaskReconcileCommand,
  createEnvironmentWeavraTaskRecoverCommand,
  createEnvironmentWeavraTaskReprepareCommand,
} from "@t3tools/client-runtime/state/weavra";
import {
  AuthOrchestrationOperateScope,
  AuthOrchestrationReadScope,
  CommandId,
  MessageId,
  type WeavraTask,
  type WeavraTaskAnalyzeInput,
  type WeavraTaskConfirmInput,
  type WeavraTaskCommitDirtyBaselineInput,
  type WeavraTaskFollowupInput,
  type WeavraTaskPrepareInput,
  type WeavraTaskReprepareInput,
  type WeavraTaskScopeInput,
  type WeavraTaskRunInput,
} from "@t3tools/contracts";
import { AsyncResult } from "effect/reactivity";
import * as Cause from "effect/Cause";
import * as Option from "effect/Option";
import { T, useGT } from "gt-react";
import { useEffect, useState, type Dispatch, type SetStateAction } from "react";

import { connectionAtomRuntime } from "../../connection/runtime";
import { randomUUID } from "../../lib/utils";
import { useEnvironment } from "../../state/environments";
import { useEnvironmentScope } from "../../state/session";
import { useAtomCommand } from "../../state/use-atom-command";
import { Button } from "../ui/button";
import { WeavraTaskEvidence } from "./WeavraTaskEvidence";
import { WeavraTaskApproval } from "./WeavraTaskApproval";
import { WeavraTaskGraph } from "./WeavraTaskGraph";

const listTasks = createEnvironmentWeavraTaskListCommand(connectionAtomRuntime);
const lifecycle = createEnvironmentWeavraTaskLifecycleCommands(connectionAtomRuntime);
const preparation = createEnvironmentWeavraTaskPrepareCommand(connectionAtomRuntime);
const replacement = createEnvironmentWeavraTaskReprepareCommand(connectionAtomRuntime);
const baseline = createEnvironmentWeavraTaskBaselineCommand(connectionAtomRuntime);
const confirmation = createEnvironmentWeavraTaskConfirmCommand(connectionAtomRuntime);
const reconciliation = createEnvironmentWeavraTaskReconcileCommand(connectionAtomRuntime);
const recovery = createEnvironmentWeavraTaskRecoverCommand(connectionAtomRuntime);
const cancellation = createEnvironmentWeavraTaskCancelCommand(connectionAtomRuntime);
const analysis = createEnvironmentWeavraTaskAnalyzeCommand(connectionAtomRuntime);
const taskObservations = createEnvironmentWeavraTaskStateAtoms(connectionAtomRuntime);

export function WeavraTaskStatus(scope: WeavraTaskScopeInput) {
  const environment = useEnvironment(scope.environmentId);
  const canRead = useEnvironmentScope(scope.environmentId, AuthOrchestrationReadScope);
  const canOperate = useEnvironmentScope(scope.environmentId, AuthOrchestrationOperateScope);
  if (!canRead || environment?.serverConfig?.environment.capabilities.weavraTaskDiscovery !== true)
    return null;

  const phase = environment.connection.phase;
  return (
    <TaskStatusCard
      key={JSON.stringify([scope.environmentId, scope.projectId, scope.threadId, phase])}
      scope={scope}
      connected={phase === "connected"}
      canObserve={environment.serverConfig.environment.capabilities.weavraTaskObservation === true}
      canReadEvidence={
        environment.serverConfig.environment.capabilities.weavraTaskConfirmation === true
      }
      canAnalyze={
        canOperate && environment.serverConfig.environment.capabilities.weavraTaskAnalysis === true
      }
      canConfirm={
        canOperate &&
        environment.serverConfig.environment.capabilities.weavraTaskConfirmation === true
      }
      canPrepare={
        canOperate &&
        environment.serverConfig.environment.capabilities.weavraTaskPreparation === true
      }
      canManage={
        canOperate && environment.serverConfig.environment.capabilities.weavraTaskLifecycle === true
      }
    />
  );
}

type TaskList =
  | { readonly status: "idle" | "loading" | "unavailable" }
  | { readonly status: "loaded"; readonly tasks: readonly WeavraTask[] };

function FollowStoredTask({
  task,
  setState,
}: {
  readonly task: WeavraTask;
  readonly setState: Dispatch<SetStateAction<TaskList>>;
}) {
  const result = useAtomValue(
    taskObservations.stateAtom(task.environmentId, task.projectId, task.threadId, task.id),
  );
  const view = Option.getOrUndefined(AsyncResult.value(result));
  const next = view && isFreshWeavraTaskObservation(view) ? view.task : null;
  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- Merge committed revisions from the external RPC stream into the manually discovered task list.
  useEffect(() => {
    if (!next) return;
    setState((current) =>
      current.status === "loaded" &&
      current.tasks.some((entry) => entry.id === next.id && entry.revision < next.revision)
        ? {
            status: "loaded",
            tasks: current.tasks.map((entry) => (entry.id === next.id ? next : entry)),
          }
        : current,
    );
  }, [next, setState]);
  return null;
}

function TaskStatusCard({
  scope,
  connected,
  canObserve,
  canReadEvidence,
  canManage,
  canPrepare,
  canConfirm,
  canAnalyze,
}: {
  readonly scope: WeavraTaskScopeInput;
  readonly connected: boolean;
  readonly canObserve: boolean;
  readonly canReadEvidence: boolean;
  readonly canManage: boolean;
  readonly canPrepare: boolean;
  readonly canConfirm: boolean;
  readonly canAnalyze: boolean;
}) {
  const gt = useGT();
  const list = useAtomCommand(listTasks, { reportFailure: false });
  const create = useAtomCommand(lifecycle.create, { reportFailure: false });
  const abort = useAtomCommand(lifecycle.abort, { reportFailure: false });
  const followup = useAtomCommand(lifecycle.followup, { reportFailure: false });
  const prepare = useAtomCommand(preparation, { reportFailure: false });
  const reprepare = useAtomCommand(replacement, { reportFailure: false });
  const commitBaseline = useAtomCommand(baseline, { reportFailure: false });
  const confirm = useAtomCommand(confirmation, { reportFailure: false });
  const reconcile = useAtomCommand(reconciliation, { reportFailure: false });
  const recover = useAtomCommand(recovery, { reportFailure: false });
  const cancel = useAtomCommand(cancellation, { reportFailure: false });
  const analyze = useAtomCommand(analysis, { reportFailure: false });
  const [state, setState] = useState<TaskList>({ status: "idle" });
  const [creationId, setCreationId] = useState<CommandId | null>(null);
  const [pending, setPending] = useState(false);
  const [cancelReview, setCancelReview] = useState<WeavraTaskRunInput | null>(null);
  const [notice, setNotice] = useState("");
  const [draft, setDraft] = useState("");
  const [unconfirmed, setUnconfirmed] = useState<WeavraTaskFollowupInput | null>(null);
  const [review, setReview] = useState({ symptom: "", goal: "", acceptance: "" });
  const [replacementRetry, setReplacementRetry] = useState<WeavraTaskReprepareInput | null>(null);
  const [reviewedBaseline, setReviewedBaseline] =
    useState<WeavraTaskCommitDirtyBaselineInput | null>(null);
  const [baselineConsent, setBaselineConsent] = useState(false);
  const [confirmationRetry, setConfirmationRetry] = useState<WeavraTaskConfirmInput | null>(null);
  const [analysisDraft, setAnalysisDraft] = useState("");
  const [analysisRetry, setAnalysisRetry] = useState<WeavraTaskAnalyzeInput | null>(null);
  const analysisTask =
    state.status === "loaded"
      ? state.tasks.find(
          (task) => task.ownership.state === "analysis" && task.execution?.confirmCommandId == null,
        )
      : undefined;
  const busy = pending || state.status === "loading";
  const preparationTask = analysisTask?.phase === "analysis" ? analysisTask : undefined;
  const previewTask = analysisTask?.phase === "awaiting-confirmation" ? analysisTask : undefined;
  const baselineInput =
    reviewedBaseline?.task.taskId === preparationTask?.id &&
    reviewedBaseline?.expectedRevision === preparationTask?.revision
      ? reviewedBaseline
      : null;
  const reviewComplete = Object.values(review).every((value) => value.trim() !== "");

  const submitAnalysis = async () => {
    const text = analysisDraft.trim();
    if (!connected || !canAnalyze || busy || (!analysisRetry && (!preparationTask || !text)))
      return;
    const input =
      analysisRetry ??
      (preparationTask && {
        task: { ...scope, taskId: preparationTask.id },
        expectedRevision: preparationTask.revision,
        commandId: CommandId.make(randomUUID()),
        messageId: MessageId.make(randomUUID()),
        text,
      });
    if (!input) return;
    setPending(true);
    setNotice("");
    const result = await analyze({ environmentId: scope.environmentId, input });
    setPending(false);
    if (!AsyncResult.isSuccess(result)) {
      setAnalysisRetry(input);
      setNotice(
        gt`Analysis admission is unconfirmed. Retry the same request or discard the draft.`,
      );
      return;
    }
    setAnalysisRetry(null);
    setAnalysisDraft("");
    const admitted = result.value;
    setState((current) =>
      current.status === "loaded"
        ? {
            status: "loaded",
            tasks: current.tasks.map((task) =>
              task.id === admitted.id && task.revision <= admitted.revision ? admitted : task,
            ),
          }
        : current,
    );
    setNotice(gt`Read-only analysis was admitted. Execution was not confirmed.`);
  };

  const refreshReceipt = async (
    task: WeavraTask,
    action: "refresh" | "recover" | "cancel" = "refresh",
  ) => {
    if (!connected || !canConfirm || busy || task.execution?.confirmCommandId == null) return;
    if (
      action === "recover" &&
      (task.ownership.state !== "reconciling" ||
        task.phase !== "attention-required" ||
        task.execution.receipt?.status !== "FOUND")
    )
      return;
    const receipt = task.execution.receipt;
    const run = receipt?.status === "FOUND" ? receipt.run : null;
    if (
      action === "cancel" &&
      (!cancelReview ||
        cancelReview.task.taskId !== task.id ||
        cancelReview.expectedRunId !== run?.runId ||
        cancelReview.expectedStateRevision !== run.revision)
    )
      return;
    setCancelReview(null);
    setPending(true);
    setNotice("");
    const taskScope = { ...scope, taskId: task.id };
    const result = await (action === "recover"
      ? recover({
          environmentId: scope.environmentId,
          input: { task: taskScope, expectedRevision: task.revision },
        })
      : action === "cancel" && cancelReview
        ? cancel({ environmentId: scope.environmentId, input: cancelReview })
        : reconcile({ environmentId: scope.environmentId, input: taskScope }));
    setPending(false);
    if (!AsyncResult.isSuccess(result)) {
      setNotice(
        action === "recover"
          ? gt`Recovery was not confirmed. Refresh the Runtime receipt before retrying.`
          : action === "cancel"
            ? gt`Cancellation was not confirmed. Refresh the Runtime receipt before trying again.`
            : gt`Could not refresh the Runtime receipt. Showing the last stored status.`,
      );
      return;
    }
    const updated = result.value;
    if (action === "cancel") {
      setNotice(gt`Cancellation requested. Check the Runtime receipt for the outcome.`);
    }
    setState((current) =>
      current.status === "loaded"
        ? {
            status: "loaded",
            tasks: current.tasks.map((item) =>
              item.id === updated.id && item.revision <= updated.revision ? updated : item,
            ),
          }
        : current,
    );
  };

  const confirmPreview = async (task: WeavraTask) => {
    if (!connected || !canConfirm || busy || task.phase !== "awaiting-confirmation") return;
    const input = confirmationRetry ?? {
      task: { ...scope, taskId: task.id },
      expectedRevision: task.revision,
      commandId: CommandId.make(randomUUID()),
    };
    if (input.task.taskId !== task.id || input.expectedRevision !== task.revision) return;
    setPending(true);
    setNotice("");
    const result = await confirm({ environmentId: scope.environmentId, input });
    setPending(false);
    if (!AsyncResult.isSuccess(result)) {
      setConfirmationRetry(input);
      setNotice(gt`Confirmation outcome is unknown. Refresh status or retry the same request.`);
      return;
    }
    setConfirmationRetry(null);
    const updated = result.value;
    setState((current) =>
      current.status === "loaded"
        ? {
            status: "loaded",
            tasks: current.tasks.map((item) =>
              item.id === updated.id && item.revision <= updated.revision ? updated : item,
            ),
          }
        : current,
    );
    setNotice(gt`Confirmation request settled. Check the task status for the execution outcome.`);
  };

  const preparePreview = async () => {
    const selected = preparationTask ?? previewTask;
    if (!connected || !canPrepare || busy || (!replacementRetry && (!selected || !reviewComplete)))
      return;
    const input: WeavraTaskPrepareInput | undefined = selected && {
      task: { ...scope, taskId: selected.id },
      expectedRevision: selected.revision,
      draft: {
        context: {
          version: 1,
          packetVersion: previewTask ? 1 : (selected.context?.packetVersion ?? 0) + 1,
          authority: "ADVISORY_ONLY",
          reviewedAt: Date.now(),
          symptom: review.symptom.trim(),
          observations: [],
          candidateCause: null,
          uncertainties: [],
          sourceReferences: [],
          constraints: [],
        },
        goal: review.goal.trim(),
        acceptanceStatements: [review.acceptance.trim()],
      },
    };
    setPending(true);
    setNotice("");
    setReviewedBaseline(null);
    setBaselineConsent(false);
    const retry =
      replacementRetry ??
      (previewTask && input ? { ...input, commandId: CommandId.make(randomUUID()) } : null);
    if (retry) {
      const result = await reprepare({ environmentId: scope.environmentId, input: retry });
      if (!AsyncResult.isSuccess(result)) {
        setPending(false);
        setReplacementRetry(retry);
        setState({ status: "unavailable" });
        setNotice(gt`Replacement was not confirmed. Retry the same request or discard the draft.`);
        return;
      }
      const refreshed = await list({ environmentId: scope.environmentId, input: scope });
      setPending(false);
      setReplacementRetry(null);
      setReview({ symptom: "", goal: "", acceptance: "" });
      setState(
        AsyncResult.isSuccess(refreshed)
          ? { status: "loaded", tasks: refreshed.value }
          : { status: "unavailable" },
      );
      setNotice(gt`Replacement preview prepared. No execution was started.`);
      return;
    }
    if (!input) {
      setPending(false);
      return;
    }
    const result = await prepare({ environmentId: scope.environmentId, input });
    setPending(false);
    if (!AsyncResult.isSuccess(result)) {
      const error =
        result._tag === "Failure"
          ? Option.getOrUndefined(Cause.findErrorOption(result.cause))
          : undefined;
      const reason = error?._tag === "WeavraTaskRpcError" ? error.prepareReason : undefined;
      if (reason?.kind === "runtime" && reason.details?.reason === "DIRTY_WORKSPACE") {
        const { files, truncated } = reason.details;
        if (!truncated && files.length > 0 && new Set(files).size === files.length) {
          setReviewedBaseline({
            task: input.task,
            expectedRevision: input.expectedRevision,
            files,
            consent: true,
          });
          setNotice(gt`Review the changed paths before committing a baseline.`);
        } else {
          setNotice(
            gt`The complete set of changed paths could not be verified. No baseline can be committed here.`,
          );
        }
        return;
      }
      setState({ status: "unavailable" });
      setNotice(gt`Preparation was not confirmed. Refresh status before trying again.`);
      return;
    }
    const prepared = result.value;
    setState((current) =>
      current.status === "loaded"
        ? {
            status: "loaded",
            tasks: current.tasks.map((task) =>
              task.id === prepared.id && task.revision <= prepared.revision ? prepared : task,
            ),
          }
        : current,
    );
    setReview({ symptom: "", goal: "", acceptance: "" });
    setNotice(gt`Preview prepared. No execution was started.`);
  };

  const commitReviewedBaseline = async () => {
    if (!connected || !canPrepare || busy || !baselineConsent || !baselineInput) return;
    setPending(true);
    setReviewedBaseline(null);
    setBaselineConsent(false);
    setNotice("");
    const result = await commitBaseline({
      environmentId: scope.environmentId,
      input: baselineInput,
    });
    setPending(false);
    if (!AsyncResult.isSuccess(result)) {
      setState({ status: "unavailable" });
      setNotice(
        gt`The baseline outcome is unknown. Refresh task status and inspect the checkout before retrying.`,
      );
      return;
    }
    const updated = result.value;
    setState((current) =>
      current.status === "loaded"
        ? {
            status: "loaded",
            tasks: current.tasks.map((task) =>
              task.id === updated.id && task.revision <= updated.revision ? updated : task,
            ),
          }
        : current,
    );
    setNotice(gt`Baseline committed. Prepare the preview again when ready.`);
  };

  const refresh = async () => {
    if (!connected || busy) return;
    setReviewedBaseline(null);
    setCancelReview(null);
    setBaselineConsent(false);
    setNotice("");
    setState({ status: "loading" });
    const result = await list({ environmentId: scope.environmentId, input: scope });
    if (
      creationId !== null &&
      AsyncResult.isSuccess(result) &&
      result.value.some((task) => task.createCommandId === creationId)
    )
      setCreationId(null);
    if (
      confirmationRetry !== null &&
      AsyncResult.isSuccess(result) &&
      !result.value.some(
        (task) =>
          task.id === confirmationRetry.task.taskId &&
          task.revision === confirmationRetry.expectedRevision &&
          task.phase === "awaiting-confirmation",
      )
    )
      setConfirmationRetry(null);
    setState(
      AsyncResult.isSuccess(result)
        ? { status: "loaded", tasks: result.value }
        : { status: "unavailable" },
    );
  };

  const mutate = async (task?: WeavraTask) => {
    if (!connected || !canManage || busy || state.status !== "loaded") return;
    setPending(true);
    setNotice("");
    const commandId = creationId ?? CommandId.make(randomUUID());
    if (task === undefined) setCreationId(commandId);
    const result = await (task === undefined
      ? create({ environmentId: scope.environmentId, input: { ...scope, commandId } })
      : abort({
          environmentId: scope.environmentId,
          input: { task: { ...scope, taskId: task.id }, expectedRevision: task.revision },
        }));
    setPending(false);
    if (!AsyncResult.isSuccess(result)) {
      setState({ status: "unavailable" });
      setNotice(gt`Could not confirm the change. Refresh status before trying again.`);
      return;
    }
    if (task === undefined) setCreationId(null);
    const updated = result.value;
    setState({
      status: "loaded",
      tasks: [...state.tasks.filter((entry) => entry.id !== updated.id), updated],
    });
  };

  const hint = !connected
    ? gt`Disconnected. Current task status is unavailable.`
    : state.status === "loading"
      ? gt`Loading stored task status…`
      : state.status === "unavailable"
        ? gt`Task status is unavailable.`
        : state.status === "loaded"
          ? state.tasks.length === 0
            ? gt`No Weavra task was returned for this thread.`
            : gt`Stored task status. Refresh to check for changes.`
          : null;

  const append = async () => {
    const text = draft.trim();
    if (!connected || !canManage || busy || (!unconfirmed && (!analysisTask || !text))) return;
    const input =
      unconfirmed ??
      (analysisTask && {
        task: { ...scope, taskId: analysisTask.id },
        expectedRevision: analysisTask.revision,
        commandId: CommandId.make(randomUUID()),
        messageId: MessageId.make(randomUUID()),
        text,
      });
    if (!input) return;
    setPending(true);
    setNotice("");
    const result = await followup({ environmentId: scope.environmentId, input });
    setPending(false);
    if (!AsyncResult.isSuccess(result)) {
      setUnconfirmed(input);
      setNotice(gt`Follow-up was not confirmed. Retry the same request or return to editing.`);
      return;
    }
    setUnconfirmed(null);
    setDraft("");
    const confirmed = result.value;
    setState((current) =>
      current.status === "loaded"
        ? {
            status: "loaded",
            tasks: current.tasks.map((task) =>
              task.id === confirmed.id && task.revision <= confirmed.revision ? confirmed : task,
            ),
          }
        : current,
    );
    setNotice(gt`Follow-up added to the transcript. No run was started.`);
  };

  return (
    <div className="mb-2 rounded-lg border border-border px-3 py-2 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-medium">
          <T>Weavra task status</T>
        </span>
        <Button
          variant="outline"
          size="sm"
          disabled={!connected || busy}
          onClick={() => void refresh()}
        >
          <T>Refresh status</T>
        </Button>
      </div>
      <p role="status" className="text-xs text-muted-foreground">
        {notice || hint}
      </p>
      {canManage &&
      state.status === "loaded" &&
      state.tasks.every((task) => task.ownership.state === "released") ? (
        <Button
          className="mt-2"
          variant="outline"
          size="sm"
          disabled={!connected || busy}
          onClick={() => void mutate()}
        >
          <T>Create Weavra task</T>
        </Button>
      ) : null}
      {state.status === "loaded" && state.tasks.length > 0 ? (
        <ul className="mt-2 max-h-32 space-y-1 overflow-auto">
          {state.tasks.map((task) => {
            const receipt = task.execution?.receipt;
            const execution =
              receipt?.status === "FOUND"
                ? (receipt.run?.status ?? receipt.admission.outcome.status)
                : receipt?.status === "UNKNOWN"
                  ? gt`Unconfirmed`
                  : gt`No receipt`;
            const cleanup = receipt?.status === "FOUND" ? receipt.admission.cleanup : undefined;
            return (
              <li key={task.id} className="break-all text-xs">
                {connected && canObserve && task.ownership.state !== "released" ? (
                  <FollowStoredTask task={task} setState={setState} />
                ) : null}
                <span className="font-mono">{task.id}</span>
                <p className="text-muted-foreground">
                  {gt`Phase: ${{ phase: task.phase }} · Ownership: ${{ ownership: task.ownership.state }}`}
                </p>
                <p className="text-muted-foreground">
                  {gt`Execution: ${{ execution }} · Cleanup: ${{ cleanup: cleanup ?? gt`Not reported` }}`}
                </p>
                {connected && canObserve && receipt?.status === "FOUND" && receipt.run ? (
                  <details>
                    <summary>
                      <T>Run graph</T>
                    </summary>
                    <WeavraTaskGraph task={task} />
                  </details>
                ) : null}
                {canConfirm &&
                task.ownership.state !== "released" &&
                receipt?.status === "FOUND" &&
                receipt.run &&
                ["CREATED", "RUNNING", "WAITING_APPROVAL"].includes(receipt.run.status) ? (
                  cancelReview?.task.taskId === task.id &&
                  cancelReview.expectedRunId === receipt.run.runId &&
                  cancelReview.expectedStateRevision === receipt.run.revision ? (
                    <div>
                      <p>{gt`Cancel Runtime run ${{ runId: cancelReview.expectedRunId }}? Changes already made may remain.`}</p>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busy}
                        onClick={() => setCancelReview(null)}
                      >
                        <T>Keep running</T>
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        disabled={!connected || busy}
                        onClick={() => void refreshReceipt(task, "cancel")}
                      >
                        <T>Confirm run cancellation</T>
                      </Button>
                    </div>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={!connected || busy}
                      onClick={() => {
                        if (!receipt.run) return;
                        setCancelReview({
                          task: { ...scope, taskId: task.id },
                          expectedRunId: receipt.run.runId,
                          expectedStateRevision: receipt.run.revision,
                        });
                      }}
                    >
                      <T>Review run cancellation</T>
                    </Button>
                  )
                ) : null}
                {canReadEvidence &&
                receipt?.status === "FOUND" &&
                receipt.run?.status === "WAITING_APPROVAL" &&
                task.ownership.state !== "released" ? (
                  <WeavraTaskApproval
                    key={JSON.stringify([task.id, receipt.run.runId, receipt.run.revision])}
                    task={{ ...scope, taskId: task.id }}
                    runId={receipt.run.runId}
                    disabled={!connected || busy}
                    canDecide={canConfirm}
                    onUpdate={(updated) =>
                      setState((current) =>
                        current.status === "loaded"
                          ? {
                              status: "loaded",
                              tasks: current.tasks.map((item) =>
                                item.id === updated.id && item.revision <= updated.revision
                                  ? updated
                                  : item,
                              ),
                            }
                          : current,
                      )
                    }
                  />
                ) : null}
                {canReadEvidence &&
                receipt?.status === "FOUND" &&
                receipt.run !== null &&
                ["BLOCKED", "FAILED", "CANCELLED", "INTERRUPTED", "COMPLETED"].includes(
                  receipt.run.status,
                ) ? (
                  <WeavraTaskEvidence
                    key={JSON.stringify([
                      task.id,
                      receipt.executionId,
                      receipt.run.runId,
                      receipt.run.revision,
                    ])}
                    task={{ ...scope, taskId: task.id }}
                    revision={receipt.run.revision}
                    runId={receipt.run.runId}
                    executionId={receipt.executionId}
                    completed={receipt.run.status === "COMPLETED"}
                    goal={task.execution?.preview?.goal}
                    disabled={!connected || busy}
                  />
                ) : null}
                {canConfirm &&
                task.execution?.confirmCommandId != null &&
                task.ownership.state !== "released" ? (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!connected || busy}
                    onClick={() => void refreshReceipt(task)}
                  >
                    <T>Refresh Runtime receipt</T>
                  </Button>
                ) : null}
                {canConfirm &&
                task.ownership.state === "reconciling" &&
                task.phase === "attention-required" &&
                receipt?.status === "FOUND" ? (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!connected || busy}
                    onClick={() => void refreshReceipt(task, "recover")}
                  >
                    <T>Request Runtime recovery</T>
                  </Button>
                ) : null}
                {task.execution?.preview && task.execution.confirmCommandId === null ? (
                  <div>
                    <p>{task.execution.preview.goal}</p>
                    <ul className="list-disc pl-4">
                      {task.execution.preview.acceptanceCriteria.map((criterion) => (
                        <li key={criterion.id}>{criterion.statement}</li>
                      ))}
                    </ul>
                    <p>{gt`Allowed paths: ${{ paths: task.execution.preview.allowedPaths.join(", ") }}`}</p>
                    <p>{gt`Risk: ${{ risk: task.execution.preview.risk }} · Mode: ${{ mode: task.execution.preview.executionMode }}`}</p>
                    {canConfirm && task.phase === "awaiting-confirmation" ? (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={!connected || busy}
                        onClick={() => void confirmPreview(task)}
                      >
                        {confirmationRetry?.task.taskId === task.id
                          ? gt`Retry confirmation`
                          : gt`Confirm and start execution`}
                      </Button>
                    ) : null}
                  </div>
                ) : null}
                {canManage &&
                task.execution?.confirmCommandId == null &&
                (task.ownership.state === "analysis" || task.ownership.state === "draining") ? (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!connected || busy}
                    onClick={() => void mutate(task)}
                  >
                    <T>Abort unconfirmed task</T>
                  </Button>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}
      {canPrepare &&
      (preparationTask !== undefined || previewTask !== undefined || replacementRetry !== null) ? (
        <div className="mt-2 space-y-2 border-t border-border pt-2">
          {(
            [
              ["symptom", gt`Symptom`, 1000],
              ["goal", gt`Goal`, 2048],
              ["acceptance", gt`Acceptance criterion`, 500],
            ] as const
          ).map(([field, label, maxLength]) => (
            <label key={field} className="block">
              {label}
              <input
                className="block w-full rounded-md border border-border bg-background px-2 py-1"
                value={review[field]}
                maxLength={maxLength}
                readOnly={!connected || busy || replacementRetry !== null}
                onChange={(event) => setReview({ ...review, [field]: event.currentTarget.value })}
              />
            </label>
          ))}
          <Button
            variant="outline"
            size="sm"
            disabled={!connected || busy || (!replacementRetry && !reviewComplete)}
            onClick={() => void preparePreview()}
          >
            {replacementRetry
              ? gt`Retry replacement`
              : previewTask
                ? gt`Replace preview`
                : gt`Prepare preview`}
          </Button>
          {replacementRetry ? (
            <Button
              variant="ghost"
              size="sm"
              disabled={busy}
              onClick={() => {
                setReplacementRetry(null);
                setReview({ symptom: "", goal: "", acceptance: "" });
                setState({ status: "idle" });
                setNotice(gt`Refresh task status before preparing another preview.`);
              }}
            >
              <T>Discard replacement draft</T>
            </Button>
          ) : null}
          {baselineInput ? (
            <div className="space-y-2">
              <p>
                <T>
                  Commit these exact paths in this checkout. This does not push or start execution.
                </T>
              </p>
              <ul className="list-disc pl-4">
                {baselineInput.files.map((file) => (
                  <li key={file}>{file}</li>
                ))}
              </ul>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={baselineConsent}
                  disabled={!connected || busy}
                  onChange={(event) => setBaselineConsent(event.currentTarget.checked)}
                />
                <T>I reviewed these paths and consent to a local commit.</T>
              </label>
              <Button
                variant="outline"
                size="sm"
                disabled={!connected || busy || !baselineConsent}
                onClick={() => void commitReviewedBaseline()}
              >
                <T>Commit reviewed baseline</T>
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}
      {canAnalyze && (preparationTask !== undefined || analysisRetry !== null) ? (
        <div className="mt-2 space-y-2 border-t border-border pt-2">
          <label className="block">
            <T>Read-only analysis prompt</T>
            <textarea
              className="block w-full rounded-md border border-border bg-background px-2 py-1 text-sm"
              rows={2}
              value={analysisDraft}
              onChange={(event) => setAnalysisDraft(event.currentTarget.value)}
              readOnly={!connected || busy || analysisRetry !== null}
            />
          </label>
          <Button
            variant="outline"
            size="sm"
            disabled={!connected || busy || (!analysisRetry && !analysisDraft.trim())}
            onClick={() => void submitAnalysis()}
          >
            {analysisRetry ? gt`Retry analysis` : gt`Start read-only analysis`}
          </Button>
          {analysisRetry !== null ? (
            <Button
              variant="ghost"
              size="sm"
              disabled={busy}
              onClick={() => {
                setAnalysisRetry(null);
                setAnalysisDraft("");
                setState({ status: "idle" });
                setNotice(gt`Refresh task status before starting another analysis.`);
              }}
            >
              <T>Discard analysis draft</T>
            </Button>
          ) : null}
        </div>
      ) : null}
      {canManage && (analysisTask !== undefined || unconfirmed !== null) ? (
        <div className="mt-2 space-y-2 border-t border-border pt-2">
          <textarea
            aria-label={gt`Weavra follow-up`}
            className="block w-full rounded-md border border-border bg-background px-2 py-1 text-sm"
            placeholder={gt`Write a transcript follow-up`}
            rows={2}
            value={draft}
            onChange={(event) => setDraft(event.currentTarget.value)}
            readOnly={!connected || busy || unconfirmed !== null}
          />
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={!connected || busy || draft.trim() === ""}
              onClick={() => void append()}
            >
              {unconfirmed === null ? gt`Add follow-up` : gt`Retry follow-up`}
            </Button>
            {unconfirmed !== null ? (
              <Button
                variant="ghost"
                size="sm"
                disabled={busy}
                onClick={() => {
                  setUnconfirmed(null);
                  setState({ status: "idle" });
                  setNotice(gt`Refresh task status before sending an edited follow-up.`);
                }}
              >
                <T>Return to editing</T>
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
import { useAtomValue } from "@effect/atom-react";
import {
  createEnvironmentWeavraTaskStateAtoms,
  isFreshWeavraTaskObservation,
} from "@t3tools/client-runtime/state/weavraTask";
