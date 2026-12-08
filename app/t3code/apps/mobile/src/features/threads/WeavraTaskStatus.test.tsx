import { EnvironmentId, ProjectId, ThreadId, WeavraTask } from "@t3tools/contracts";
import * as Cause from "effect/Cause";
import { AsyncResult } from "effect/reactivity";
import { decodeUnknownSync } from "effect/Schema";
import { act, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vite-plus/test";

const fixture = vi.hoisted(() => ({
  list: vi.fn(),
  create: vi.fn(),
  abort: vi.fn(),
  followup: vi.fn(),
  prepare: vi.fn(),
  analyze: vi.fn(),
  confirm: vi.fn(),
  reconcile: vi.fn(),
  allowed: true,
  lifecycle: false,
  preparation: false,
  analysis: false,
  confirmation: false,
}));
vi.mock("@t3tools/client-runtime/state/weavra", () => ({
  createEnvironmentWeavraTaskListCommand: () => "list",
  createEnvironmentWeavraTaskPrepareCommand: () => "prepare",
  createEnvironmentWeavraTaskAnalyzeCommand: () => "analyze",
  createEnvironmentWeavraTaskConfirmCommand: () => "confirm",
  createEnvironmentWeavraTaskReconcileCommand: () => "reconcile",
  createEnvironmentWeavraTaskLifecycleCommands: () => ({
    create: "create",
    abort: "abort",
    followup: "followup",
  }),
}));
vi.mock("../../connection/runtime", () => ({ connectionAtomRuntime: {} }));
vi.mock("../../lib/uuid", () => ({ uuidv4: () => "mobile-create-id" }));
vi.mock("../../state/use-atom-command", () => ({
  useAtomCommand: (
    key: "list" | "create" | "abort" | "followup" | "prepare" | "analyze" | "confirm" | "reconcile",
  ) => fixture[key],
}));
vi.mock("../../state/session", () => ({ useEnvironmentScope: () => fixture.allowed }));
vi.mock("../../state/entities", () => ({
  useEnvironmentServerConfig: () => ({
    environment: {
      capabilities: {
        weavraTaskDiscovery: true,
        weavraTaskLifecycle: fixture.lifecycle,
        weavraTaskPreparation: fixture.preparation,
        weavraTaskAnalysis: fixture.analysis,
        weavraTaskConfirmation: fixture.confirmation,
      },
    },
  }),
}));
vi.mock("react-native", () => ({
  View: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  ScrollView: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  Pressable: ({
    children,
    disabled,
    onPress,
  }: {
    children: ReactNode;
    disabled: boolean;
    onPress: () => void;
  }) => (
    <button type="button" disabled={disabled} onClick={onPress}>
      {children}
    </button>
  ),
}));
vi.mock("../../components/ui/AppText", () => ({
  AppText: ({ children }: { children: ReactNode }) => <span>{children}</span>,
  AppTextInput: ({
    value,
    onChangeText,
    editable,
    accessibilityLabel,
  }: {
    value: string;
    onChangeText: (text: string) => void;
    editable: boolean;
    accessibilityLabel: string;
  }) => (
    <textarea
      aria-label={accessibilityLabel}
      value={value}
      readOnly={!editable}
      onInput={(event) => onChangeText(event.currentTarget.value)}
    />
  ),
}));

import { WeavraTaskStatus } from "./WeavraTaskStatus";

const scope = {
  environmentId: EnvironmentId.make("local"),
  projectId: ProjectId.make("project"),
  threadId: ThreadId.make("thread"),
};
const decodeTask = decodeUnknownSync(WeavraTask);

it("reads only on refresh and discards stored results when the connection changes", async () => {
  fixture.list.mockReset().mockResolvedValue(AsyncResult.success([]));
  const container = document.createElement("div");
  const root = createRoot(container);
  using _root = { [Symbol.dispose]: () => act(() => root.unmount()) };

  act(() => root.render(<WeavraTaskStatus scope={scope} phase="connected" />));
  expect(fixture.list).not.toHaveBeenCalled();
  await act(async () => container.querySelector("button")?.click());
  expect(fixture.list).toHaveBeenCalledExactlyOnceWith({
    environmentId: scope.environmentId,
    input: scope,
  });
  expect(container.textContent).toContain("No Weavra task was returned");

  act(() => root.render(<WeavraTaskStatus scope={scope} phase="connecting" />));
  expect(container.querySelector("button")?.disabled).toBe(true);
  expect(container.textContent).not.toContain("No Weavra task was returned");
  expect(container.textContent).toContain("Current task status is unavailable");
});

it("does not expose the task read control without orchestration read scope", () => {
  fixture.list.mockClear();
  fixture.allowed = false;
  using _scope = {
    [Symbol.dispose]: () => {
      fixture.allowed = true;
    },
  };
  const container = document.createElement("div");
  const root = createRoot(container);
  using _root = { [Symbol.dispose]: () => act(() => root.unmount()) };

  act(() => root.render(<WeavraTaskStatus scope={scope} phase="connected" />));

  expect(container.querySelector("button")).toBeNull();
  expect(fixture.list).not.toHaveBeenCalled();
});

it("requires explicit creation and uses the returned revision to abort", async () => {
  fixture.lifecycle = true;
  fixture.list.mockReset().mockResolvedValue(AsyncResult.success([]));
  const task = decodeTask({
    ...scope,
    id: "11111111-1111-4111-8111-111111111111",
    target: { workspaceRoot: "/project", worktreePath: null },
    checkout: {
      canonicalCwd: "/project",
      repositoryRoot: "/project",
      headCommit: "a".repeat(40),
      workspaceDigest: `sha256:${"a".repeat(64)}`,
    },
    phase: "analysis",
    revision: 1,
    context: null,
    execution: null,
    ownership: { generation: 1, state: "analysis" },
    createdAt: "2026-12-08T00:00:00.000Z",
    updatedAt: "2026-12-08T00:00:00.000Z",
  });
  fixture.create.mockReset().mockResolvedValue(AsyncResult.success(task));
  fixture.followup
    .mockReset()
    .mockResolvedValueOnce(AsyncResult.failure(Cause.fail("Reply lost")))
    .mockResolvedValueOnce(AsyncResult.success({ ...task, revision: 2 }));
  fixture.abort.mockReset().mockResolvedValue(
    AsyncResult.success({
      ...task,
      phase: "finished",
      revision: 3,
      ownership: { generation: 3, state: "released" },
    }),
  );
  const container = document.createElement("div");
  const root = createRoot(container);
  using _root = {
    [Symbol.dispose]: () => {
      act(() => root.unmount());
      fixture.lifecycle = false;
      fixture.abort.mockReset();
      fixture.followup.mockReset();
      fixture.analysis = false;
      fixture.analyze.mockReset();
      fixture.confirmation = false;
      fixture.confirm.mockReset();
      fixture.reconcile.mockReset();
    },
  };

  act(() => root.render(<WeavraTaskStatus scope={scope} phase="connected" />));
  expect(container.textContent).not.toContain("Create Weavra task");
  await act(async () => container.querySelector("button")?.click());
  const create = [...container.querySelectorAll("button")].find(
    (button) => button.textContent === "Create Weavra task",
  );
  expect(create).toBeDefined();
  expect(fixture.create).not.toHaveBeenCalled();
  await act(async () => create?.click());
  expect(fixture.create).toHaveBeenCalledExactlyOnceWith({
    environmentId: scope.environmentId,
    input: { ...scope, commandId: "mobile-create-id" },
  });
  expect(container.textContent).toContain(task.id);
  const draft = container.querySelector("textarea")!;
  await act(async () => {
    draft.value = "  Record this follow-up.  ";
    draft.dispatchEvent(new Event("input", { bubbles: true }));
  });
  const click = async (label: string) => {
    const button = [...container.querySelectorAll("button")].find(
      (element) => element.textContent === label,
    );
    expect(button).toBeDefined();
    await act(async () => button?.click());
  };
  await click("Add follow-up");
  expect(draft.readOnly).toBe(true);
  expect(container.textContent).toContain("Follow-up was not confirmed.");
  const request = {
    environmentId: scope.environmentId,
    input: {
      task: { ...scope, taskId: task.id },
      expectedRevision: task.revision,
      text: "Record this follow-up.",
      commandId: "mobile-create-id",
      messageId: "mobile-create-id",
    },
  };
  await click("Retry follow-up");
  expect(fixture.followup.mock.calls).toEqual([[request], [request]]);
  expect(draft.value).toBe("");
  expect(container.textContent).toContain("No run was started.");
  expect(fixture.analyze).not.toHaveBeenCalled();
  fixture.analysis = true;
  fixture.analyze
    .mockResolvedValueOnce(AsyncResult.failure(Cause.fail("Reply lost")))
    .mockResolvedValueOnce(AsyncResult.success({ ...task, revision: 2 }));
  act(() => root.render(<WeavraTaskStatus scope={scope} phase="connected" />));
  const prompt = container.querySelector<HTMLTextAreaElement>(
    'textarea[aria-label="Read-only analysis prompt"]',
  );
  expect(prompt).not.toBeNull();
  await act(async () => {
    if (!prompt) throw new Error("Analysis prompt is missing");
    prompt.value = "  Explain why the parser rejects this input.  ";
    prompt.dispatchEvent(new Event("input", { bubbles: true }));
  });
  expect(fixture.analyze).not.toHaveBeenCalled();
  await click("Start read-only analysis");
  await click("Retry analysis");
  const analysisRequest = {
    environmentId: scope.environmentId,
    input: {
      ...request.input,
      expectedRevision: 2,
      text: "Explain why the parser rejects this input.",
    },
  };
  expect(fixture.analyze.mock.calls).toEqual([[analysisRequest], [analysisRequest]]);
  expect(fixture.followup.mock.calls).toEqual([[request], [request]]);
  expect(container.textContent).toContain("Read-only analysis was admitted.");
  fixture.preparation = true;
  using _preparation = {
    [Symbol.dispose]() {
      fixture.preparation = false;
      fixture.prepare.mockReset();
    },
  };
  fixture.prepare.mockResolvedValueOnce(
    AsyncResult.success({
      ...task,
      revision: 3,
      phase: "awaiting-confirmation",
      execution: {
        confirmCommandId: null,
        preview: {
          goal: "Correct parsing",
          acceptanceCriteria: [{ id: "AC-001", statement: "Valid input parses" }],
          allowedPaths: ["src/parser"],
        },
      },
    }),
  );
  act(() => root.render(<WeavraTaskStatus scope={scope} phase="connected" />));
  expect(fixture.prepare).not.toHaveBeenCalled();
  for (const [label, value] of [
    ["Symptom", "Parser rejects valid input"],
    ["Goal", "Correct parsing"],
    ["Acceptance criterion", "Valid input parses"],
  ]) {
    const field = container.querySelector<HTMLTextAreaElement>(`textarea[aria-label="${label}"]`)!;
    await act(async () => {
      field.value = value!;
      field.dispatchEvent(new Event("input", { bubbles: true }));
    });
  }
  await click("Prepare preview");
  expect(fixture.prepare).toHaveBeenCalledExactlyOnceWith({
    environmentId: scope.environmentId,
    input: {
      task: { ...scope, taskId: task.id },
      expectedRevision: 2,
      draft: {
        context: expect.objectContaining({
          packetVersion: 1,
          authority: "ADVISORY_ONLY",
          symptom: "Parser rejects valid input",
        }),
        goal: "Correct parsing",
        acceptanceStatements: ["Valid input parses"],
      },
    },
  });
  expect(container.textContent).toContain("Preview prepared. No execution was started.");
  expect(container.textContent).toContain("Valid input parses");
  expect(container.textContent).toContain("Allowed paths: src/parser");
  fixture.confirmation = true;
  fixture.confirm.mockResolvedValueOnce(AsyncResult.failure(Cause.fail("Reply lost")));
  act(() => root.render(<WeavraTaskStatus scope={scope} phase="connected" />));
  expect(fixture.confirm).not.toHaveBeenCalled();
  await click("Confirm and start execution");
  fixture.confirm.mockResolvedValueOnce(AsyncResult.failure(Cause.fail("Reply still lost")));
  await click("Retry confirmation");
  const confirmation = {
    environmentId: scope.environmentId,
    input: {
      task: { ...scope, taskId: task.id },
      expectedRevision: 3,
      commandId: "mobile-create-id",
    },
  };
  expect(fixture.confirm.mock.calls).toEqual([[confirmation], [confirmation]]);
  const abort = [...container.querySelectorAll("button")].find(
    (button) => button.textContent === "Abort unconfirmed task",
  );
  expect(abort).toBeDefined();
  expect(fixture.abort).not.toHaveBeenCalled();
  await act(async () => abort?.click());
  expect(fixture.abort).toHaveBeenCalledExactlyOnceWith({
    environmentId: scope.environmentId,
    input: { task: { ...scope, taskId: task.id }, expectedRevision: 3 },
  });
  expect(container.textContent).toContain("Phase: finished · Ownership: released");
  const running = {
    ...task,
    revision: 5,
    phase: "running",
    ownership: { generation: 5, state: "runtime" },
    execution: {
      confirmCommandId: confirmation.input.commandId,
      receipt: {
        status: "FOUND",
        run: { status: "RUNNING" },
        admission: { cleanup: "UNCONFIRMED" },
      },
    },
  };
  fixture.list.mockResolvedValueOnce(AsyncResult.success([running]));
  fixture.reconcile.mockResolvedValueOnce(
    AsyncResult.success({
      ...running,
      revision: 6,
      phase: "finished",
      ownership: { generation: 6, state: "released" },
      execution: {
        ...running.execution,
        receipt: {
          status: "FOUND",
          run: { status: "COMPLETED" },
          admission: { cleanup: "CONFIRMED" },
        },
      },
    }),
  );
  await click("Refresh status");
  expect(container.textContent).toContain("Execution: RUNNING · Cleanup: UNCONFIRMED");
  expect(fixture.reconcile).not.toHaveBeenCalled();
  await click("Refresh Runtime receipt");
  expect(fixture.reconcile).toHaveBeenCalledExactlyOnceWith({
    environmentId: scope.environmentId,
    input: { ...scope, taskId: task.id },
  });
  expect(container.textContent).toContain("Execution: COMPLETED · Cleanup: CONFIRMED");
  expect(fixture.confirm).toHaveBeenCalledTimes(2);
});
