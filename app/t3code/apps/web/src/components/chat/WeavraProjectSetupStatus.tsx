import { createEnvironmentWeavraProjectSetupCommand } from "@t3tools/client-runtime/state/weavra";
import {
  AuthOrchestrationOperateScope,
  type WeavraProjectCheckPolicy,
  type WeavraProjectSetupInput,
  type WeavraTaskScopeInput,
} from "@t3tools/contracts";
import { AsyncResult } from "effect/reactivity";
import { T, useGT } from "gt-react";
import { useState } from "react";

import { connectionAtomRuntime } from "../../connection/runtime";
import { useEnvironment } from "../../state/environments";
import { useEnvironmentScope } from "../../state/session";
import { useAtomCommand } from "../../state/use-atom-command";
import { Button } from "../ui/button";

const setup = createEnvironmentWeavraProjectSetupCommand(connectionAtomRuntime);

export function WeavraProjectSetupStatus(scope: WeavraTaskScopeInput) {
  const environment = useEnvironment(scope.environmentId);
  const canOperate = useEnvironmentScope(scope.environmentId, AuthOrchestrationOperateScope);
  if (
    !canOperate ||
    environment?.serverConfig?.environment.capabilities.weavraProjectSetup !== true
  )
    return null;

  const phase = environment.connection.phase;
  return (
    <SetupStatus
      key={JSON.stringify([scope.environmentId, scope.projectId, scope.threadId, phase])}
      scope={scope}
      connected={phase === "connected"}
    />
  );
}

function SetupStatus({
  scope,
  connected,
}: {
  readonly scope: WeavraTaskScopeInput;
  readonly connected: boolean;
}) {
  const gt = useGT();
  const read = useAtomCommand(setup, { reportFailure: false });
  const [status, setStatus] = useState<"idle" | "loading" | "configured" | "missing" | "failed">(
    "idle",
  );
  const [editor, setEditor] = useState<{
    yaml: string;
    targetDigest: string;
    configDigest?: string;
    checkPolicies?: readonly WeavraProjectCheckPolicy[];
  } | null>(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const refresh = async () => {
    if (!connected || busy || status === "loading") return;
    setEditor(null);
    setNotice("");
    setStatus("loading");
    const response = await read({
      environmentId: scope.environmentId,
      input: { scope, action: "read" },
    });
    const result = AsyncResult.isSuccess(response) ? response.value.result : null;
    if (AsyncResult.isSuccess(response) && result?.kind === "read") {
      setEditor({
        yaml: result.yaml,
        targetDigest: response.value.targetDigest,
        configDigest: result.configDigest,
        checkPolicies: result.checkPolicies ?? [],
      });
    }
    setStatus(
      result?.kind === "read"
        ? "configured"
        : result?.kind === "error" && result.code === "CONFIG_MISSING"
          ? "missing"
          : "failed",
    );
  };
  const generateDraft = async () => {
    if (!connected || busy || status !== "missing") return;
    setBusy(true);
    setNotice("");
    const response = await read({
      environmentId: scope.environmentId,
      input: { scope, action: "draft" },
    });
    setBusy(false);
    if (AsyncResult.isSuccess(response) && response.value.result.kind === "draft") {
      setEditor({
        yaml: response.value.result.yaml,
        targetDigest: response.value.targetDigest,
      });
      return;
    }
    setNotice(gt`Could not draft configuration for this checkout.`);
  };
  const save = async () => {
    if (!connected || busy || editor === null || !editor.yaml.trim()) return;
    const { yaml, targetDigest, configDigest } = editor;
    if (new TextEncoder().encode(yaml).length > 65_536) {
      setNotice(gt`Configuration exceeds the 64 KiB limit.`);
      return;
    }
    const input: WeavraProjectSetupInput =
      configDigest === undefined
        ? { scope, action: "save", targetDigest, yaml }
        : { scope, action: "update", targetDigest, expectedConfigDigest: configDigest, yaml };
    setBusy(true);
    setNotice("");
    const response = await read({ environmentId: scope.environmentId, input });
    setBusy(false);
    if (AsyncResult.isSuccess(response) && response.value.result.kind === "saved") {
      const { result } = response.value;
      setEditor({ yaml: result.yaml, targetDigest, configDigest: result.configDigest });
      setStatus("configured");
      setNotice(gt`Configuration saved.`);
      return;
    }
    setNotice(gt`Save was not confirmed. Check setup status before retrying if it changed.`);
  };
  const trial = async (checkId: string) => {
    if (
      !connected ||
      busy ||
      !editor?.checkPolicies?.some((check) => check.id === checkId && check.policy === "allowed")
    )
      return;
    setBusy(true);
    setNotice("");
    const response = await read({
      environmentId: scope.environmentId,
      input: {
        scope,
        action: "trial-check",
        targetDigest: editor.targetDigest,
        checkId,
        consent: true,
      },
    });
    setBusy(false);
    const result = AsyncResult.isSuccess(response) ? response.value.result : null;
    setNotice(
      result?.kind !== "trial-check" || result.checkId !== checkId
        ? gt`The check trial could not be confirmed.`
        : result.timedOut
          ? gt`The check trial timed out.`
          : result.exitCode === 0
            ? gt`The check trial passed. This is not verification evidence.`
            : gt`The check trial did not pass. This is not verification evidence.`,
    );
  };
  const runSetupAction = async (action: "initialize" | "doctor") => {
    if (!connected || busy || status !== "configured") return;
    setBusy(true);
    setNotice("");
    const response = await read({ environmentId: scope.environmentId, input: { scope, action } });
    setBusy(false);
    const result = AsyncResult.isSuccess(response) ? response.value.result : null;
    if (action === "initialize") {
      setNotice(
        result?.kind === "initialized"
          ? gt`Runtime initialized for this checkout.`
          : gt`Runtime initialization could not be confirmed.`,
      );
    } else {
      setNotice(
        result?.kind !== "doctor"
          ? gt`Runtime diagnostics could not be read.`
          : result.ready
            ? gt`Runtime diagnostics report that this checkout is ready.`
            : gt`Runtime diagnostics report that this checkout is not ready.`,
      );
    }
  };
  const message = !connected
    ? gt`Disconnected. Current setup status is unavailable.`
    : status === "loading"
      ? gt`Checking saved configuration…`
      : status === "configured"
        ? gt`Weavra configuration exists. This check does not run project checks.`
        : status === "missing"
          ? gt`No Weavra configuration was found for this checkout.`
          : status === "failed"
            ? gt`Could not read the Weavra configuration.`
            : null;
  return (
    <div className="mb-2 rounded-lg border border-border px-3 py-2 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-medium">
          <T>Weavra project setup</T>
        </span>
        <Button
          variant="outline"
          size="sm"
          disabled={!connected || busy || status === "loading"}
          onClick={() => void refresh()}
        >
          <T>Check setup status</T>
        </Button>
      </div>
      <p role="status" className="text-xs text-muted-foreground">
        {notice || message}
      </p>
      {status === "missing" && editor === null ? (
        <Button variant="outline" size="sm" disabled={busy} onClick={() => void generateDraft()}>
          <T>Draft configuration</T>
        </Button>
      ) : null}
      {status === "configured" ? (
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={!connected || busy}
            onClick={() => void runSetupAction("initialize")}
          >
            <T>Initialize Runtime</T>
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={!connected || busy}
            onClick={() => void runSetupAction("doctor")}
          >
            <T>Run Runtime diagnostics</T>
          </Button>
        </div>
      ) : null}
      {editor !== null ? (
        <div className="mt-2 space-y-2">
          <textarea
            aria-label={gt`Weavra configuration YAML`}
            className="block w-full rounded-md border border-border bg-background px-2 py-1 font-mono"
            rows={8}
            value={editor.yaml}
            readOnly={!connected || busy}
            onChange={(event) => setEditor({ ...editor, yaml: event.currentTarget.value })}
          />
          <Button
            variant="outline"
            size="sm"
            disabled={!connected || busy || !editor.yaml.trim()}
            onClick={() => void save()}
          >
            <T>Save reviewed configuration</T>
          </Button>
          {editor.checkPolicies?.some((check) => check.policy === "allowed") ? (
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground">
                <T>Trial runs use the saved configuration, not unsaved edits.</T>
              </p>
              {editor.checkPolicies
                .filter((check) => check.policy === "allowed")
                .map((check) => (
                  <Button
                    key={check.id}
                    variant="outline"
                    size="sm"
                    disabled={!connected || busy}
                    onClick={() => void trial(check.id)}
                  >
                    {gt`Run saved check once: ${{ checkId: check.id }}`}
                  </Button>
                ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
