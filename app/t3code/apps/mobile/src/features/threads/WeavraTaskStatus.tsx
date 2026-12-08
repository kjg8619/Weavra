import type { EnvironmentConnectionPhase } from "@t3tools/client-runtime/connection";
import {
  createEnvironmentWeavraTaskAnalyzeCommand,
  createEnvironmentWeavraTaskConfirmCommand,
  createEnvironmentWeavraTaskLifecycleCommands,
  createEnvironmentWeavraTaskListCommand,
  createEnvironmentWeavraTaskPrepareCommand,
  createEnvironmentWeavraTaskReconcileCommand,
} from "@t3tools/client-runtime/state/weavra";
import {
  AuthOrchestrationOperateScope,
  AuthOrchestrationReadScope,
  CommandId,
  MessageId,
  type WeavraTask,
  type WeavraTaskConfirmInput,
  type WeavraTaskFollowupInput,
  type WeavraTaskScopeInput,
} from "@t3tools/contracts";
import { AsyncResult } from "effect/reactivity";
import { T, useGT } from "gt-react-native";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";

import { AppText as Text, AppTextInput as TextInput } from "../../components/ui/AppText";
import { connectionAtomRuntime } from "../../connection/runtime";
import { uuidv4 } from "../../lib/uuid";
import { useEnvironmentServerConfig } from "../../state/entities";
import { useEnvironmentScope } from "../../state/session";
import { useAtomCommand } from "../../state/use-atom-command";

const listTasks = createEnvironmentWeavraTaskListCommand(connectionAtomRuntime);
const lifecycle = createEnvironmentWeavraTaskLifecycleCommands(connectionAtomRuntime);
const prepareTask = createEnvironmentWeavraTaskPrepareCommand(connectionAtomRuntime);
const analyzeTask = createEnvironmentWeavraTaskAnalyzeCommand(connectionAtomRuntime);
const confirmTask = createEnvironmentWeavraTaskConfirmCommand(connectionAtomRuntime);
const reconcileTask = createEnvironmentWeavraTaskReconcileCommand(connectionAtomRuntime);

export function WeavraTaskStatus({
  scope,
  phase,
}: {
  readonly scope: WeavraTaskScopeInput;
  readonly phase: EnvironmentConnectionPhase;
}) {
  const config = useEnvironmentServerConfig(scope.environmentId);
  const canRead = useEnvironmentScope(scope.environmentId, AuthOrchestrationReadScope);
  const canOperate = useEnvironmentScope(scope.environmentId, AuthOrchestrationOperateScope);
  if (!canRead || config?.environment.capabilities.weavraTaskDiscovery !== true) return null;
  return (
    <TaskStatusCard
      key={JSON.stringify([scope.environmentId, scope.projectId, scope.threadId, phase])}
      scope={scope}
      connected={phase === "connected"}
      canManage={canOperate && config.environment.capabilities.weavraTaskLifecycle === true}
      canPrepare={canOperate && config.environment.capabilities.weavraTaskPreparation === true}
      canAnalyze={canOperate && config.environment.capabilities.weavraTaskAnalysis === true}
      canConfirm={canOperate && config.environment.capabilities.weavraTaskConfirmation === true}
    />
  );
}

type TaskList =
  | { readonly status: "idle" | "loading" | "unavailable" }
  | { readonly status: "loaded"; readonly tasks: readonly WeavraTask[] };

function TaskStatusCard({
  scope,
  connected,
  canManage,
  canPrepare,
  canAnalyze,
  canConfirm,
}: {
  readonly scope: WeavraTaskScopeInput;
  readonly connected: boolean;
  readonly canManage: boolean;
  readonly canPrepare: boolean;
  readonly canAnalyze: boolean;
  readonly canConfirm: boolean;
}) {
  const gt = useGT();
  const list = useAtomCommand(listTasks, { reportFailure: false });
  const create = useAtomCommand(lifecycle.create, { reportFailure: false });
  const abort = useAtomCommand(lifecycle.abort, { reportFailure: false });
  const followup = useAtomCommand(lifecycle.followup, { reportFailure: false });
  const prepare = useAtomCommand(prepareTask, { reportFailure: false });
  const analyze = useAtomCommand(analyzeTask, { reportFailure: false });
  const confirm = useAtomCommand(confirmTask, { reportFailure: false });
  const reconcile = useAtomCommand(reconcileTask, { reportFailure: false });
  const [state, setState] = useState<TaskList>({ status: "idle" });
  const [pending, setPending] = useState(false);
  const [creationId, setCreationId] = useState<CommandId | null>(null);
  const [notice, setNotice] = useState("");
  const [draft, setDraft] = useState("");
  const [retry, setRetry] = useState<WeavraTaskFollowupInput | null>(null);
  const [preparation, setPreparation] = useState({ symptom: "", goal: "", acceptance: "" });
  const [analysisDraft, setAnalysisDraft] = useState("");
  const [confirmationRetry, setConfirmationRetry] = useState<WeavraTaskConfirmInput | null>(null);
  const [analysisRetry, setAnalysisRetry] = useState<WeavraTaskFollowupInput | null>(null);
  const analysisTask =
    state.status === "loaded"
      ? state.tasks.find(
          (task) => task.ownership.state === "analysis" && task.execution?.confirmCommandId == null,
        )
      : undefined;
  const busy = pending || state.status === "loading";
  const preparationTask = analysisTask?.phase === "analysis" ? analysisTask : undefined;
  const refreshReceipt = async (task: WeavraTask) => {
    if (
      !connected ||
      !canConfirm ||
      busy ||
      task.ownership.state === "released" ||
      task.execution?.confirmCommandId == null
    )
      return;
    setPending(true);
    setNotice("");
    const result = await reconcile({
      environmentId: scope.environmentId,
      input: { ...scope, taskId: task.id },
    });
    setPending(false);
    if (!AsyncResult.isSuccess(result)) {
      setNotice(gt`Could not refresh the Runtime receipt. Showing the last stored status.`);
      return;
    }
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
  };
  const confirmPreview = async (task: WeavraTask) => {
    if (!connected || !canConfirm || busy || task.phase !== "awaiting-confirmation") return;
    const input = confirmationRetry ?? {
      task: { ...scope, taskId: task.id },
      expectedRevision: task.revision,
      commandId: CommandId.make(uuidv4()),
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
  const submitAnalysis = async () => {
    const text = analysisDraft.trim();
    if (!connected || !canAnalyze || busy || (!analysisRetry && (!preparationTask || !text)))
      return;
    const input =
      analysisRetry ??
      (preparationTask && {
        task: { ...scope, taskId: preparationTask.id },
        expectedRevision: preparationTask.revision,
        commandId: CommandId.make(uuidv4()),
        messageId: MessageId.make(uuidv4()),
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
  const submitPreparation = async () => {
    const symptom = preparation.symptom.trim();
    const goal = preparation.goal.trim();
    const acceptance = preparation.acceptance.trim();
    if (!connected || !canPrepare || busy || !preparationTask || !symptom || !goal || !acceptance)
      return;
    setPending(true);
    setNotice("");
    const result = await prepare({
      environmentId: scope.environmentId,
      input: {
        task: { ...scope, taskId: preparationTask.id },
        expectedRevision: preparationTask.revision,
        draft: {
          context: {
            version: 1,
            packetVersion: (preparationTask.context?.packetVersion ?? 0) + 1,
            authority: "ADVISORY_ONLY",
            reviewedAt: Date.now(),
            symptom,
            observations: [],
            candidateCause: null,
            uncertainties: [],
            sourceReferences: [],
            constraints: [],
          },
          goal,
          acceptanceStatements: [acceptance],
        },
      },
    });
    setPending(false);
    if (!AsyncResult.isSuccess(result)) {
      setState({ status: "unavailable" });
      setNotice(gt`Preparation was not confirmed. Refresh status before trying again.`);
      return;
    }
    const prepared = result.value;
    setState((current) =>
      current.status === "loaded"
        ? {
            status: "loaded",
            tasks: current.tasks.map((task) => (task.id === prepared.id ? prepared : task)),
          }
        : current,
    );
    setPreparation({ symptom: "", goal: "", acceptance: "" });
    setNotice(gt`Preview prepared. No execution was started.`);
  };
  const load = async () => {
    if (!connected || busy) return;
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
  const append = async () => {
    const text = draft.trim();
    if (!connected || !canManage || busy || (!retry && (!analysisTask || !text))) return;
    const input =
      retry ??
      (analysisTask && {
        task: { ...scope, taskId: analysisTask.id },
        expectedRevision: analysisTask.revision,
        commandId: CommandId.make(uuidv4()),
        messageId: MessageId.make(uuidv4()),
        text,
      });
    if (!input) return;
    setPending(true);
    setNotice("");
    const result = await followup({ environmentId: scope.environmentId, input });
    setPending(false);
    if (!AsyncResult.isSuccess(result)) {
      setRetry(input);
      setNotice(gt`Follow-up was not confirmed. Retry the same request or return to editing.`);
      return;
    }
    setRetry(null);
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
  const mutate = async (task?: WeavraTask) => {
    if (!connected || !canManage || busy || state.status !== "loaded") return;
    setPending(true);
    setNotice("");
    const startCreate = () => {
      const commandId = creationId ?? CommandId.make(uuidv4());
      setCreationId(commandId);
      return create({ environmentId: scope.environmentId, input: { ...scope, commandId } });
    };
    const result = await (task === undefined
      ? startCreate()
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
          : gt`Read stored task status without starting a run.`;
  return (
    <View className="mx-3 mb-2 gap-1 rounded-xl border border-border bg-screen px-3 py-2">
      <View className="flex-row items-center justify-between gap-2">
        <Text className="text-sm font-t3-medium">
          <T>Weavra task status</T>
        </Text>
        <Pressable
          accessibilityRole="button"
          className="min-h-11 justify-center"
          disabled={!connected || busy}
          onPress={() => void load()}
        >
          <Text className="text-sm font-t3-medium">
            <T>Refresh status</T>
          </Text>
        </Pressable>
      </View>
      <Text accessibilityLiveRegion="polite" className="text-xs text-foreground-secondary">
        {notice || hint}
      </Text>
      {canManage &&
      state.status === "loaded" &&
      state.tasks.every((task) => task.ownership.state === "released") ? (
        <Pressable
          accessibilityRole="button"
          className="min-h-11 justify-center"
          disabled={!connected || busy}
          onPress={() => void mutate()}
        >
          <Text className="text-sm font-t3-medium">
            <T>Create Weavra task</T>
          </Text>
        </Pressable>
      ) : null}
      {state.status === "loaded" && state.tasks.length !== 0 ? (
        <ScrollView className="max-h-36" nestedScrollEnabled>
          {state.tasks.map((task) => {
            const receipt = task.execution?.receipt;
            const execution =
              receipt?.status === "FOUND"
                ? (receipt.run?.status ?? receipt.admission.outcome.status)
                : receipt?.status === "UNKNOWN"
                  ? gt`Unconfirmed`
                  : gt`No receipt`;
            return (
              <View key={task.id} className="gap-1 py-2">
                <Text className="text-xs font-t3-medium">{task.id}</Text>
                <Text className="text-xs text-foreground-secondary">
                  {gt`Phase: ${{ phase: task.phase }} · Ownership: ${{ ownership: task.ownership.state }}`}
                </Text>
                <Text className="text-xs text-foreground-secondary">
                  {gt`Execution: ${{ execution }} · Cleanup: ${{ cleanup: receipt?.status === "FOUND" ? receipt.admission.cleanup : gt`Not reported` }}`}
                </Text>
                {canConfirm &&
                task.execution?.confirmCommandId != null &&
                task.ownership.state !== "released" ? (
                  <Pressable
                    accessibilityRole="button"
                    className="min-h-11 justify-center"
                    disabled={!connected || busy}
                    onPress={() => void refreshReceipt(task)}
                  >
                    <Text>
                      <T>Refresh Runtime receipt</T>
                    </Text>
                  </Pressable>
                ) : null}
                {task.execution?.preview && task.execution.confirmCommandId === null ? (
                  <View className="gap-1">
                    <Text className="text-xs font-t3-medium">{task.execution.preview.goal}</Text>
                    {task.execution.preview.acceptanceCriteria.map((criterion) => (
                      <Text key={criterion.id} className="text-xs text-foreground-secondary">
                        {criterion.statement}
                      </Text>
                    ))}
                    <Text className="text-xs text-foreground-secondary">
                      {gt`Allowed paths: ${{ paths: task.execution.preview.allowedPaths.join(", ") }}`}
                    </Text>
                    <Text className="text-xs text-foreground-secondary">
                      {gt`Risk: ${{ risk: task.execution.preview.risk }} · Mode: ${{ mode: task.execution.preview.executionMode }}`}
                    </Text>
                    {canConfirm && task.phase === "awaiting-confirmation" ? (
                      <Pressable
                        accessibilityRole="button"
                        className="min-h-11 justify-center"
                        disabled={!connected || busy}
                        onPress={() => void confirmPreview(task)}
                      >
                        <Text>
                          {confirmationRetry?.task.taskId === task.id
                            ? gt`Retry confirmation`
                            : gt`Confirm and start execution`}
                        </Text>
                      </Pressable>
                    ) : null}
                  </View>
                ) : null}
                {canManage &&
                task.execution?.confirmCommandId == null &&
                (task.ownership.state === "analysis" || task.ownership.state === "draining") ? (
                  <Pressable
                    accessibilityRole="button"
                    className="min-h-11 justify-center"
                    disabled={!connected || busy}
                    onPress={() => void mutate(task)}
                  >
                    <Text className="text-sm font-t3-medium">
                      <T>Abort unconfirmed task</T>
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            );
          })}
        </ScrollView>
      ) : null}
      {canManage && (analysisTask !== undefined || retry !== null) ? (
        <View className="gap-1 border-t border-border pt-2">
          <TextInput
            accessibilityLabel={gt`Weavra follow-up`}
            placeholder={gt`Write a transcript follow-up`}
            value={draft}
            onChangeText={setDraft}
            editable={connected && !busy && retry === null}
            multiline
          />
          <Pressable
            accessibilityRole="button"
            className="min-h-11 justify-center"
            disabled={!connected || busy || draft.trim() === ""}
            onPress={() => void append()}
          >
            <Text>{retry === null ? gt`Add follow-up` : gt`Retry follow-up`}</Text>
          </Pressable>
          {retry !== null ? (
            <Pressable
              accessibilityRole="button"
              className="min-h-11 justify-center"
              disabled={busy}
              onPress={() => {
                setRetry(null);
                setState({ status: "idle" });
                setNotice(gt`Refresh task status before sending an edited follow-up.`);
              }}
            >
              <Text>
                <T>Return to editing</T>
              </Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
      {canPrepare && preparationTask !== undefined ? (
        <View className="gap-1 border-t border-border pt-2">
          <Text className="text-xs font-t3-medium">
            <T>Symptom</T>
          </Text>
          <TextInput
            accessibilityLabel={gt`Symptom`}
            value={preparation.symptom}
            maxLength={1000}
            editable={connected && !busy}
            onChangeText={(symptom) => setPreparation({ ...preparation, symptom })}
          />
          <Text className="text-xs font-t3-medium">
            <T>Goal</T>
          </Text>
          <TextInput
            accessibilityLabel={gt`Goal`}
            value={preparation.goal}
            maxLength={2048}
            editable={connected && !busy}
            onChangeText={(goal) => setPreparation({ ...preparation, goal })}
          />
          <Text className="text-xs font-t3-medium">
            <T>Acceptance criterion</T>
          </Text>
          <TextInput
            accessibilityLabel={gt`Acceptance criterion`}
            value={preparation.acceptance}
            maxLength={500}
            editable={connected && !busy}
            onChangeText={(acceptance) => setPreparation({ ...preparation, acceptance })}
          />
          <Pressable
            accessibilityRole="button"
            className="min-h-11 justify-center"
            disabled={
              !connected ||
              busy ||
              !preparation.symptom.trim() ||
              !preparation.goal.trim() ||
              !preparation.acceptance.trim()
            }
            onPress={() => void submitPreparation()}
          >
            <Text>
              <T>Prepare preview</T>
            </Text>
          </Pressable>
        </View>
      ) : null}
      {canAnalyze && (preparationTask !== undefined || analysisRetry !== null) ? (
        <View className="gap-1 border-t border-border pt-2">
          <Text className="text-xs font-t3-medium">
            <T>Read-only analysis prompt</T>
          </Text>
          <TextInput
            accessibilityLabel={gt`Read-only analysis prompt`}
            value={analysisDraft}
            onChangeText={setAnalysisDraft}
            editable={connected && !busy && analysisRetry === null}
            multiline
          />
          <Pressable
            accessibilityRole="button"
            className="min-h-11 justify-center"
            disabled={!connected || busy || (!analysisRetry && !analysisDraft.trim())}
            onPress={() => void submitAnalysis()}
          >
            <Text>{analysisRetry ? gt`Retry analysis` : gt`Start read-only analysis`}</Text>
          </Pressable>
          {analysisRetry !== null ? (
            <Pressable
              accessibilityRole="button"
              className="min-h-11 justify-center"
              disabled={busy}
              onPress={() => {
                setAnalysisRetry(null);
                setAnalysisDraft("");
                setState({ status: "idle" });
                setNotice(gt`Refresh task status before starting another analysis.`);
              }}
            >
              <Text>
                <T>Discard analysis draft</T>
              </Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
