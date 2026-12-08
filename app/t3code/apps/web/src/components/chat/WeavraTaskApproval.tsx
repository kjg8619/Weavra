import { createEnvironmentWeavraTaskApprovalCommands } from "@t3tools/client-runtime/state/weavra";
import type { WeavraControlApproval, WeavraTask, WeavraTaskReadInput } from "@t3tools/contracts";
import { AsyncResult } from "effect/reactivity";
import { T, useGT } from "gt-react";
import { useState } from "react";
import { connectionAtomRuntime } from "../../connection/runtime";
import { useAtomCommand } from "../../state/use-atom-command";
import { Button } from "../ui/button";

const commands = createEnvironmentWeavraTaskApprovalCommands(connectionAtomRuntime);

export function WeavraTaskApproval({
  task,
  runId,
  disabled,
  canDecide,
  onUpdate,
}: {
  readonly task: WeavraTaskReadInput;
  readonly runId: string;
  readonly disabled: boolean;
  readonly canDecide: boolean;
  readonly onUpdate: (task: WeavraTask) => void;
}) {
  const gt = useGT();
  const read = useAtomCommand(commands.read, { reportFailure: false });
  const decide = useAtomCommand(commands.decide, { reportFailure: false });
  const [approval, setApproval] = useState<WeavraControlApproval | null>(null);
  const [reviewed, setReviewed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const refresh = async () => {
    if (disabled || busy) return;
    setBusy(true);
    setApproval(null);
    setReviewed(false);
    setNotice("");
    const result = await read({ environmentId: task.environmentId, input: task });
    setBusy(false);
    const pending = AsyncResult.isSuccess(result) ? result.value : null;
    if (!pending || pending.runId !== runId || pending.expiresAt <= Date.now()) {
      setNotice(gt`No current approval could be verified for this run.`);
      return;
    }
    setApproval(pending);
  };

  const submit = async (decision: "approve" | "reject") => {
    if (disabled || busy || !canDecide || !approval || (decision === "approve" && !reviewed))
      return;
    setApproval(null);
    setReviewed(false);
    if (approval.expiresAt <= Date.now()) {
      setNotice(gt`The approval expired. Refresh it before deciding.`);
      return;
    }
    setBusy(true);
    const result = await decide({
      environmentId: task.environmentId,
      input: {
        task,
        expectedRunId: runId,
        expectedStateRevision: approval.stateRevision,
        approvalId: approval.approvalId,
        decision,
      },
    });
    setBusy(false);
    if (AsyncResult.isSuccess(result)) onUpdate(result.value);
    setNotice(
      AsyncResult.isSuccess(result)
        ? gt`Decision submitted. The Runtime determines the outcome.`
        : gt`Decision was not confirmed. Refresh the approval before trying again.`,
    );
  };

  return (
    <div className="space-y-1">
      <Button
        variant="outline"
        size="sm"
        disabled={disabled || busy}
        onClick={() => void refresh()}
      >
        <T>Read pending approval</T>
      </Button>
      {approval !== null ? (
        <div className="space-y-1">
          <p>{gt`Request to delete one file: ${{ path: approval.path }}`}</p>
          <p>{approval.explanation}</p>
          {canDecide ? (
            <>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={reviewed}
                  disabled={disabled || busy}
                  onChange={(event) => setReviewed(event.currentTarget.checked)}
                />
                <T>I reviewed this exact file deletion.</T>
              </label>
              <Button
                variant="outline"
                size="sm"
                disabled={disabled || busy}
                onClick={() => void submit("reject")}
              >
                <T>Reject request</T>
              </Button>
              <Button
                variant="destructive"
                size="sm"
                disabled={disabled || busy || !reviewed}
                onClick={() => void submit("approve")}
              >
                <T>Approve once</T>
              </Button>
            </>
          ) : null}
        </div>
      ) : null}
      {notice ? <p role="status">{notice}</p> : null}
    </div>
  );
}
