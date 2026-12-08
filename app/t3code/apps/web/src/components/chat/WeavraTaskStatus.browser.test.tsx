import {
  AuthOrchestrationOperateScope,
  CommandId,
  EnvironmentId,
  ProjectId,
  ThreadId,
  WeavraTask,
  WeavraTaskRpcError,
} from "@t3tools/contracts";
import * as Cause from "effect/Cause";
import { decodeUnknownSync } from "effect/Schema";
import { AsyncResult } from "effect/reactivity";
import { expect, it, vi } from "vite-plus/test";
import { act, render } from "../../../test/render";

const fixture = vi.hoisted(() => ({
  taskObservation: null as { task: WeavraTask; stale: boolean } | null,
  observeTasks: false,
  graph: null as null | { runId: string; stateRevision: number; status: string },
  list: vi.fn(),
  create: vi.fn(),
  abort: vi.fn(),
  followup: vi.fn(),
  prepare: vi.fn(),
  reprepare: vi.fn(),
  baseline: vi.fn(),
  confirm: vi.fn(),
  reconcile: vi.fn(),
  recover: vi.fn(),
  evidence: vi.fn(),
  readApproval: vi.fn(),
  decideApproval: vi.fn(),
  cancel: vi.fn(),
  copy: vi.fn(),
  analyze: vi.fn(),
  connection: { phase: "connected" },
  lifecycle: false,
  preparation: false,
  confirmation: false,
  analysis: false,
  operate: true,
}));
vi.mock("../../state/weavraObservations", () => ({
  observations: { stateAtom: () => "graph" },
}));
vi.mock("@effect/atom-react", async (original) => ({
  ...(await original<typeof import("@effect/atom-react")>()),
  useAtomValue: (atom: unknown) =>
    atom === "stored-task"
      ? AsyncResult.success(fixture.taskObservation)
      : AsyncResult.success({
          observation: {
            stale: false,
            status: "CONNECTED",
            snapshot: { data: { graph: fixture.graph } },
          },
        }),
}));
vi.mock("@t3tools/client-runtime/state/weavraTask", () => ({
  createEnvironmentWeavraTaskStateAtoms: () => ({ stateAtom: () => "stored-task" }),
  isFreshWeavraTaskObservation: (observation: { stale: boolean }) => !observation.stale,
}));
vi.mock("./WeavraRunGraphView", () => ({
  WeavraRunGraphView: ({ graph }: { graph: { runId: string } }) => <p>{graph.runId}</p>,
}));
vi.mock("@t3tools/client-runtime/state/weavra", () => ({
  createEnvironmentWeavraTaskListCommand: () => "list",
  createEnvironmentWeavraTaskPrepareCommand: () => "prepare",
  createEnvironmentWeavraTaskReprepareCommand: () => "reprepare",
  createEnvironmentWeavraTaskBaselineCommand: () => "baseline",
  createEnvironmentWeavraTaskConfirmCommand: () => "confirm",
  createEnvironmentWeavraTaskCancelCommand: () => "cancel",
  createEnvironmentWeavraTaskReconcileCommand: () => "reconcile",
  createEnvironmentWeavraTaskRecoverCommand: () => "recover",
  createEnvironmentWeavraTaskEvidenceCommand: () => "evidence",
  createEnvironmentWeavraTaskApprovalCommands: () => ({
    read: "readApproval",
    decide: "decideApproval",
  }),
  createEnvironmentWeavraTaskAnalyzeCommand: () => "analyze",
  createEnvironmentWeavraTaskLifecycleCommands: () => ({
    create: "create",
    abort: "abort",
    followup: "followup",
  }),
}));
vi.mock("../../connection/runtime", () => ({ connectionAtomRuntime: {} }));
vi.mock("../../hooks/useCopyToClipboard", () => ({ writeTextToClipboard: fixture.copy }));
vi.mock("../../state/session", () => ({
  useEnvironmentScope: (_environment: EnvironmentId, scope: string) =>
    scope !== AuthOrchestrationOperateScope || fixture.operate,
}));
vi.mock("../../state/use-atom-command", () => ({
  useAtomCommand: (
    key:
      | "list"
      | "create"
      | "abort"
      | "followup"
      | "prepare"
      | "reprepare"
      | "baseline"
      | "confirm"
      | "analyze"
      | "reconcile"
      | "recover"
      | "evidence"
      | "readApproval"
      | "decideApproval"
      | "cancel",
  ) => fixture[key],
}));
vi.mock("../../state/environments", () => ({
  useEnvironment: () => ({
    connection: fixture.connection,
    serverConfig: {
      environment: {
        capabilities: {
          weavraTaskDiscovery: true,
          weavraTaskObservation: fixture.observeTasks,
          weavraTaskLifecycle: fixture.lifecycle,
          weavraTaskPreparation: fixture.preparation,
          weavraTaskConfirmation: fixture.confirmation,
          weavraTaskAnalysis: fixture.analysis,
        },
      },
    },
  }),
}));

import { WeavraTaskStatus } from "./WeavraTaskStatus";

const decodeTask = decodeUnknownSync(WeavraTask);

it("recovers a lost create reply, aborts the stored revision, and starts fresh", async () => {
  fixture.lifecycle = true;
  using _restore = {
    [Symbol.dispose]() {
      fixture.lifecycle = false;
      fixture.list.mockReset();
      fixture.create.mockReset();
      fixture.abort.mockReset();
      fixture.followup.mockReset();
      fixture.preparation = false;
      fixture.prepare.mockReset();
      fixture.reprepare.mockReset();
      fixture.baseline.mockReset();
      fixture.confirmation = false;
      fixture.confirm.mockReset();
      fixture.reconcile.mockReset();
      fixture.recover.mockReset();
      fixture.evidence.mockReset();
      fixture.readApproval.mockReset();
      fixture.decideApproval.mockReset();
      fixture.cancel.mockReset();
      fixture.copy.mockReset();
      fixture.analysis = false;
      fixture.analyze.mockReset();
      fixture.operate = true;
      fixture.graph = null;
      fixture.observeTasks = false;
      fixture.taskObservation = null;
    },
  };
  const scope = {
    environmentId: EnvironmentId.make("local"),
    projectId: ProjectId.make("project"),
    threadId: ThreadId.make("thread"),
  };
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
  fixture.list.mockResolvedValueOnce(AsyncResult.success([]));
  let firstCommandId: CommandId | undefined;
  fixture.create
    .mockImplementationOnce(({ input }: { input: { commandId: CommandId } }) => {
      firstCommandId = input.commandId;
      return Promise.resolve(AsyncResult.failure(Cause.fail("Reply lost")));
    })
    .mockResolvedValueOnce(AsyncResult.success(task));
  await using screen = await render(<WeavraTaskStatus {...scope} />, { router: false });
  await screen.getByRole("button", { name: "Refresh status" }).click();
  await screen.getByRole("button", { name: "Create Weavra task" }).click();
  await expect
    .element(screen.getByRole("status"))
    .toHaveTextContent("Could not confirm the change. Refresh status before trying again.");
  expect(firstCommandId).toBeDefined();
  fixture.list.mockResolvedValueOnce(
    AsyncResult.success([{ ...task, createCommandId: firstCommandId }]),
  );
  await screen.getByRole("button", { name: "Refresh status" }).click();
  fixture.followup
    .mockResolvedValueOnce(AsyncResult.failure(Cause.fail("Reply lost")))
    .mockResolvedValueOnce(AsyncResult.success({ ...task, revision: 2 }));
  const draft = screen.getByRole("textbox", { name: "Weavra follow-up" });
  await draft.fill("  Record this follow-up.  ");
  await screen.getByRole("button", { name: "Add follow-up" }).click();
  await screen.getByRole("button", { name: "Retry follow-up" }).click();
  await expect
    .element(screen.getByRole("status"))
    .toHaveTextContent("Follow-up added to the transcript. No run was started.");
  await expect.element(draft).toHaveValue("");
  expect(fixture.followup).toHaveBeenCalledTimes(2);
  expect(fixture.followup.mock.calls[1]).toEqual(fixture.followup.mock.calls[0]);
  expect(fixture.followup.mock.calls[0]?.[0]).toMatchObject({
    environmentId: scope.environmentId,
    input: {
      task: { ...scope, taskId: task.id },
      expectedRevision: 1,
      text: "Record this follow-up.",
    },
  });
  fixture.analysis = true;
  fixture.analyze.mockResolvedValueOnce(AsyncResult.success({ ...task, revision: 2 }));
  await screen.rerender(<WeavraTaskStatus {...scope} />);
  await screen
    .getByRole("textbox", { name: "Read-only analysis prompt" })
    .fill("Explain the failure");
  expect(fixture.analyze).not.toHaveBeenCalled();
  await screen.getByRole("button", { name: "Start read-only analysis" }).click();
  await expect
    .element(screen.getByRole("status"))
    .toHaveTextContent("Read-only analysis was admitted. Execution was not confirmed.");
  expect(fixture.analyze).toHaveBeenCalledExactlyOnceWith({
    environmentId: scope.environmentId,
    input: {
      task: { ...scope, taskId: task.id },
      expectedRevision: 2,
      text: "Explain the failure",
      commandId: expect.any(String),
      messageId: expect.any(String),
    },
  });
  expect(fixture.followup).toHaveBeenCalledTimes(2);
  fixture.preparation = true;
  const dirty = (truncated: boolean) =>
    AsyncResult.failure(
      Cause.fail(
        new WeavraTaskRpcError({
          code: "PREPARE_REJECTED",
          prepareReason: {
            kind: "runtime",
            code: "PROJECT_CHANGED",
            details: { reason: "DIRTY_WORKSPACE", files: ["src/parser.ts"], truncated },
          },
        }),
      ),
    );
  fixture.prepare
    .mockResolvedValueOnce(dirty(true))
    .mockResolvedValueOnce(dirty(false))
    .mockResolvedValueOnce(
      AsyncResult.success({ ...task, revision: 4, phase: "awaiting-confirmation" }),
    );
  fixture.baseline.mockResolvedValueOnce(AsyncResult.success({ ...task, revision: 3 }));
  await screen.rerender(<WeavraTaskStatus {...scope} />);
  const prepare = screen.getByRole("button", { name: "Prepare preview" });
  await expect.element(prepare).toBeDisabled();
  await screen.getByRole("textbox", { name: "Symptom" }).fill("Parser rejects input");
  await screen.getByRole("textbox", { name: "Goal" }).fill("Fix parsing");
  await screen.getByRole("textbox", { name: "Acceptance criterion" }).fill("Valid input parses");
  expect(fixture.prepare).not.toHaveBeenCalled();
  await prepare.click();
  await expect
    .element(screen.getByText(/complete set of changed paths could not be verified/))
    .toBeVisible();
  const commit = screen.getByRole("button", { name: "Commit reviewed baseline" });
  await expect.element(commit).not.toBeInTheDocument();
  await prepare.click();
  await expect.element(screen.getByText("src/parser.ts", { exact: true })).toBeVisible();
  await expect.element(commit).toBeDisabled();
  expect(fixture.baseline).not.toHaveBeenCalled();
  await screen
    .getByRole("checkbox", { name: "I reviewed these paths and consent to a local commit." })
    .click();
  await commit.click();
  await expect
    .element(screen.getByText("Baseline committed. Prepare the preview again when ready."))
    .toBeVisible();
  expect(fixture.baseline).toHaveBeenCalledExactlyOnceWith({
    environmentId: scope.environmentId,
    input: {
      task: { ...scope, taskId: task.id },
      expectedRevision: 2,
      files: ["src/parser.ts"],
      consent: true,
    },
  });
  expect(fixture.prepare).toHaveBeenCalledTimes(2);
  await prepare.click();
  await expect
    .element(screen.getByRole("status"))
    .toHaveTextContent("Preview prepared. No execution was started.");
  expect(fixture.prepare).toHaveBeenNthCalledWith(3, {
    environmentId: scope.environmentId,
    input: {
      task: { ...scope, taskId: task.id },
      expectedRevision: 3,
      draft: {
        context: expect.objectContaining({
          packetVersion: 1,
          authority: "ADVISORY_ONLY",
          symptom: "Parser rejects input",
        }),
        goal: "Fix parsing",
        acceptanceStatements: ["Valid input parses"],
      },
    },
  });
  for (const [name, value] of [
    ["Symptom", "Parser rejects input"],
    ["Goal", "Replace parser preview"],
    ["Acceptance criterion", "Invalid input is rejected"],
  ] as const) {
    await screen.getByRole("textbox", { name, exact: true }).fill(value);
  }
  const replaced = {
    ...task,
    id: "22222222-2222-4222-8222-222222222222",
    revision: 3,
    phase: "awaiting-confirmation",
  };
  fixture.reprepare
    .mockResolvedValueOnce(AsyncResult.failure(Cause.fail("Reply lost")))
    .mockResolvedValueOnce(AsyncResult.success(replaced));
  fixture.list.mockResolvedValueOnce(AsyncResult.success([replaced]));
  fixture.abort.mockResolvedValueOnce(
    AsyncResult.success({
      ...replaced,
      phase: "finished",
      revision: 4,
      ownership: { generation: 4, state: "released" },
    }),
  );
  await screen.getByRole("button", { name: "Replace preview" }).click();
  await screen.getByRole("button", { name: "Retry replacement" }).click();
  await expect
    .element(screen.getByRole("status"))
    .toHaveTextContent("Replacement preview prepared. No execution was started.");
  expect(fixture.reprepare).toHaveBeenCalledTimes(2);
  expect(fixture.reprepare.mock.calls[1]).toEqual(fixture.reprepare.mock.calls[0]);
  expect(fixture.reprepare.mock.calls[0]?.[0]).toMatchObject({
    input: { task: { ...scope, taskId: task.id }, expectedRevision: 4 },
  });
  expect(fixture.confirm).not.toHaveBeenCalled();
  await screen.getByRole("button", { name: "Abort unconfirmed task" }).click();
  await expect.element(screen.getByText("Phase: finished · Ownership: released")).toBeVisible();
  expect(fixture.abort).toHaveBeenCalledExactlyOnceWith({
    environmentId: scope.environmentId,
    input: { task: { ...scope, taskId: replaced.id }, expectedRevision: 3 },
  });
  await screen.getByRole("button", { name: "Create Weavra task" }).click();
  expect(fixture.create).toHaveBeenCalledTimes(2);
  expect(fixture.create.mock.calls[1]?.[0].input.commandId).not.toBe(firstCommandId);

  fixture.confirmation = true;
  fixture.list.mockResolvedValueOnce(
    AsyncResult.success([
      {
        ...task,
        revision: 4,
        phase: "awaiting-confirmation",
        execution: {
          confirmCommandId: null,
          preview: {
            goal: "Fix parsing",
            acceptanceCriteria: [{ id: "AC-001", statement: "Valid input parses" }],
            allowedPaths: ["src"],
            risk: "R1",
            executionMode: "EDIT",
          },
        },
      },
    ]),
  );
  fixture.confirm
    .mockResolvedValueOnce(AsyncResult.failure(Cause.fail("Reply lost")))
    .mockResolvedValueOnce(
      AsyncResult.success({
        ...task,
        revision: 5,
        phase: "running",
        execution: {
          confirmCommandId: "confirmed-command",
          receipt: {
            status: "FOUND",
            run: { status: "WAITING_APPROVAL", runId: "approval-run", revision: 4 },
            admission: { cleanup: "UNCONFIRMED" },
          },
        },
      }),
    );
  await screen.rerender(<WeavraTaskStatus {...scope} />);
  await screen.getByRole("button", { name: "Refresh status" }).click();
  await expect.element(screen.getByText("Valid input parses", { exact: true })).toBeVisible();
  expect(fixture.confirm).not.toHaveBeenCalled();
  await screen.getByRole("button", { name: "Confirm and start execution" }).click();
  await screen.getByRole("button", { name: "Retry confirmation" }).click();
  await expect.element(screen.getByText("Phase: running · Ownership: analysis")).toBeVisible();
  await expect
    .element(screen.getByText("Execution: WAITING_APPROVAL · Cleanup: UNCONFIRMED"))
    .toBeVisible();
  fixture.readApproval.mockResolvedValueOnce(
    AsyncResult.success({
      approvalId: "reviewed-request",
      runId: "approval-run",
      stateRevision: 9,
      path: "src/obsolete.ts",
      explanation: "The replacement no longer uses this file.",
      expiresAt: Date.now() + 60_000,
    }),
  );
  fixture.decideApproval.mockResolvedValueOnce(AsyncResult.failure(Cause.fail("Reply lost")));
  await screen.getByRole("button", { name: "Read pending approval" }).click();
  await expect
    .element(screen.getByText("Request to delete one file: src/obsolete.ts"))
    .toBeVisible();
  const approve = screen.getByRole("button", { name: "Approve once" });
  await expect.element(approve).toBeDisabled();
  expect(fixture.decideApproval).not.toHaveBeenCalled();
  await screen.getByRole("checkbox", { name: "I reviewed this exact file deletion." }).click();
  await approve.click();
  expect(fixture.decideApproval).toHaveBeenCalledExactlyOnceWith({
    environmentId: scope.environmentId,
    input: {
      task: { ...scope, taskId: task.id },
      expectedRunId: "approval-run",
      expectedStateRevision: 9,
      approvalId: "reviewed-request",
      decision: "approve",
    },
  });
  await expect.element(approve).not.toBeInTheDocument();
  expect(fixture.confirm).toHaveBeenCalledTimes(2);
  expect(fixture.confirm.mock.calls[1]).toEqual(fixture.confirm.mock.calls[0]);
  expect(fixture.confirm.mock.calls[0]?.[0]).toMatchObject({
    environmentId: scope.environmentId,
    input: { task: { ...scope, taskId: task.id }, expectedRevision: 4 },
  });
  expect(fixture.reconcile).not.toHaveBeenCalled();
  fixture.cancel.mockResolvedValueOnce(AsyncResult.failure(Cause.fail("Reply lost")));
  await screen.getByRole("button", { name: "Review run cancellation" }).click();
  expect(fixture.cancel).not.toHaveBeenCalled();
  await screen.getByRole("button", { name: "Keep running" }).click();
  expect(fixture.cancel).not.toHaveBeenCalled();
  await screen.getByRole("button", { name: "Review run cancellation" }).click();
  await screen.getByRole("button", { name: "Confirm run cancellation" }).click();
  expect(fixture.cancel).toHaveBeenCalledExactlyOnceWith({
    environmentId: scope.environmentId,
    input: {
      task: { ...scope, taskId: task.id },
      expectedRunId: "approval-run",
      expectedStateRevision: 4,
    },
  });
  const quarantined = {
    ...task,
    revision: 6,
    phase: "attention-required",
    ownership: { generation: 4, state: "reconciling" },
    execution: {
      confirmCommandId: "confirmed-command",
      receipt: {
        status: "FOUND",
        run: { status: "FAILED" },
        admission: { cleanup: "UNCONFIRMED" },
      },
    },
  };
  fixture.reconcile.mockResolvedValueOnce(AsyncResult.success(quarantined));
  fixture.recover.mockResolvedValueOnce(
    AsyncResult.success({
      ...task,
      revision: 7,
      phase: "finished",
      ownership: { generation: 4, state: "released" },
      execution: {
        confirmCommandId: "confirmed-command",
        receipt: {
          status: "FOUND",
          executionId: "fixture-execution",
          run: { status: "COMPLETED", runId: "fixture-run", revision: 4 },
          admission: { cleanup: "CONFIRMED" },
        },
      },
    }),
  );
  await screen.getByRole("button", { name: "Refresh Runtime receipt" }).click();
  await expect.element(screen.getByText("Execution: FAILED · Cleanup: UNCONFIRMED")).toBeVisible();
  expect(fixture.recover).not.toHaveBeenCalled();
  await screen.getByRole("button", { name: "Request Runtime recovery" }).click();
  await expect.element(screen.getByText("Execution: COMPLETED · Cleanup: CONFIRMED")).toBeVisible();
  fixture.operate = false;
  fixture.observeTasks = true;
  fixture.graph = { runId: "fixture-run", stateRevision: 3, status: "COMPLETED" };
  await screen.rerender(<WeavraTaskStatus {...scope} />);
  await screen.getByText("Run graph", { exact: true }).click();
  await expect
    .element(screen.getByText("No current graph matches this task run revision."))
    .toBeVisible();
  fixture.graph = { ...fixture.graph, stateRevision: 4 };
  await screen.rerender(<WeavraTaskStatus {...scope} />);
  await expect.element(screen.getByText("fixture-run", { exact: true })).toBeVisible();
  await expect
    .element(screen.getByRole("button", { name: "Request Runtime recovery" }))
    .not.toBeInTheDocument();
  expect(fixture.evidence).not.toHaveBeenCalled();
  const evidenceSnapshot = {
    executionId: "fixture-execution",
    runId: "fixture-run",
    revision: 4,
    diffDigest: `sha256:${"a".repeat(64)}`,
  };
  fixture.evidence
    .mockResolvedValueOnce(
      AsyncResult.success({
        kind: "evidence-details",
        snapshot: evidenceSnapshot,
        cursor: { category: "criteria", index: 0 },
        records: [
          { category: "criteria", index: 0, statement: "Valid input parses", status: "MET" },
        ],
        nextCursor: { category: "criteria", index: 1 },
      }),
    )
    .mockResolvedValueOnce(
      AsyncResult.success({
        kind: "evidence-details",
        snapshot: { ...evidenceSnapshot, revision: 3 },
        cursor: { category: "criteria", index: 1 },
        records: [{ category: "criteria", index: 1, statement: "Old revision", status: "MET" }],
        nextCursor: null,
      }),
    )
    .mockResolvedValueOnce(
      AsyncResult.success({
        kind: "evidence-details",
        snapshot: evidenceSnapshot,
        cursor: { category: "criteria", index: 1 },
        records: [
          { category: "criteria", index: 1, statement: "Invalid input fails", status: "MET" },
        ],
        nextCursor: null,
      }),
    );
  await screen.getByRole("button", { name: "Read criteria evidence" }).click();
  await expect.element(screen.getByText("Valid input parses · MET")).toBeVisible();
  await screen.getByRole("button", { name: "Next evidence page" }).click();
  await expect
    .element(screen.getByText("Runtime evidence is unavailable for this run revision."))
    .toBeVisible();
  await expect.element(screen.getByText("Old revision · MET")).not.toBeInTheDocument();
  expect(fixture.evidence).toHaveBeenLastCalledWith({
    environmentId: scope.environmentId,
    input: {
      task: { ...scope, taskId: task.id },
      revision: 4,
      cursor: { category: "criteria", index: 1 },
      diffDigest: evidenceSnapshot.diffDigest,
    },
  });
  await screen.getByRole("button", { name: "Next evidence page" }).click();
  await expect.element(screen.getByText("Invalid input fails · MET")).toBeVisible();
  await expect.element(screen.getByText("Valid input parses · MET")).toBeVisible();
  fixture.evidence.mockResolvedValueOnce(
    AsyncResult.success({
      kind: "evidence-details",
      snapshot: evidenceSnapshot,
      cursor: { category: "run-diff", index: 0 },
      records: [
        {
          category: "run-diff",
          index: 0,
          path: "src/parser.ts",
          change: "modified",
          patch: "+return parsed;",
          omitted: null,
        },
      ],
      nextCursor: null,
    }),
  );
  await screen.getByRole("combobox", { name: "Evidence category" }).selectOptions("run-diff");
  await screen.getByRole("button", { name: "Read selected evidence" }).click();
  expect(fixture.evidence).toHaveBeenLastCalledWith({
    environmentId: scope.environmentId,
    input: {
      task: { ...scope, taskId: task.id },
      revision: 4,
      cursor: { category: "run-diff", index: 0 },
      diffDigest: evidenceSnapshot.diffDigest,
    },
  });
  await screen.getByText("src/parser.ts · modified", { exact: true }).click();
  await expect.element(screen.getByText("+return parsed;", { exact: true })).toBeVisible();
  fixture.evidence.mockResolvedValueOnce(
    AsyncResult.success({
      kind: "evidence-details",
      snapshot: evidenceSnapshot,
      cursor: { category: "checks", index: 0 },
      review: { result: "REVISE", reviseSummary: "Cover invalid input." },
      symptomVerification: { criterionId: "AC-001", checkId: "parser-check" },
      records: [
        {
          category: "checks",
          index: 0,
          id: "parser-check",
          status: "FAIL",
          stderrTail: "Invalid input was accepted.",
        },
      ],
      nextCursor: null,
    }),
  );
  await screen.getByRole("combobox", { name: "Evidence category" }).selectOptions("checks");
  await screen.getByRole("button", { name: "Read selected evidence" }).click();
  await expect.element(screen.getByText("Review result: REVISE")).toBeVisible();
  await expect.element(screen.getByText("Cover invalid input.")).toBeVisible();
  await expect
    .element(
      screen.getByText("Original symptom verification: criterion AC-001, check parser-check"),
    )
    .toBeVisible();
  await screen.getByText("Recorded check output").click();
  await expect.element(screen.getByText("Invalid input was accepted.")).toBeVisible();
  fixture.copy.mockResolvedValueOnce(true);
  const evidenceReads = fixture.evidence.mock.calls.length;
  await screen.getByRole("button", { name: "Copy pull request draft" }).click();
  await expect.element(screen.getByText("Pull request draft copied.")).toBeVisible();
  expect(fixture.copy).toHaveBeenCalledExactlyOnceWith(
    expect.stringContaining("Runtime run fixture-run, revision 4"),
  );
  const copiedDraft = fixture.copy.mock.calls[0]?.[0];
  expect(copiedDraft).toContain("MET: Valid input parses");
  expect(copiedDraft).toContain("Evidence not fully loaded.");
  expect(copiedDraft).not.toContain("Invalid input was accepted.");
  expect(fixture.evidence).toHaveBeenCalledTimes(evidenceReads);
  expect(fixture.recover).toHaveBeenCalledExactlyOnceWith({
    environmentId: scope.environmentId,
    input: { task: { ...scope, taskId: task.id }, expectedRevision: 6 },
  });
  expect(fixture.reconcile).toHaveBeenCalledExactlyOnceWith({
    environmentId: scope.environmentId,
    input: { ...scope, taskId: task.id },
  });
  expect(fixture.confirm).toHaveBeenCalledTimes(2);
});

it("only merges newer synchronized task revisions", async () => {
  using _restore = {
    [Symbol.dispose]() {
      fixture.observeTasks = false;
      fixture.taskObservation = null;
      fixture.list.mockReset();
    },
  };
  fixture.observeTasks = true;
  const scope = {
    environmentId: EnvironmentId.make("local"),
    projectId: ProjectId.make("project"),
    threadId: ThreadId.make("stream-thread"),
  };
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
    revision: 2,
    context: null,
    execution: null,
    ownership: { generation: 2, state: "analysis" },
    createdAt: "2026-12-08T00:00:00.000Z",
    updatedAt: "2026-12-08T00:00:00.000Z",
  });
  const next = {
    ...task,
    revision: 3,
    phase: "handoff" as const,
    ownership: { generation: 3, state: "draining" as const },
  };
  fixture.list.mockResolvedValueOnce(AsyncResult.success([task]));
  fixture.taskObservation = { task: next, stale: true };
  await using screen = await render(<WeavraTaskStatus {...scope} />, { router: false });
  await screen.getByRole("button", { name: "Refresh status" }).click();
  const phase = screen.getByText("Phase: analysis · Ownership: analysis");
  await expect.element(phase).toBeVisible();
  fixture.taskObservation = { task: next, stale: false };
  await screen.rerender(<WeavraTaskStatus {...scope} />);
  const handoff = screen.getByText("Phase: handoff · Ownership: draining");
  await expect.element(handoff).toBeVisible();
  fixture.taskObservation = { task, stale: false };
  await screen.rerender(<WeavraTaskStatus {...scope} />);
  await expect.element(handoff).toBeVisible();
  expect(fixture.list).toHaveBeenCalledTimes(1);
});

it("does not carry an in-flight task read across thread navigation", async () => {
  const read = Promise.withResolvers<ReturnType<typeof AsyncResult.success<readonly never[]>>>();
  fixture.list.mockReset().mockReturnValueOnce(read.promise);
  const scope = {
    environmentId: EnvironmentId.make("local"),
    projectId: ProjectId.make("project"),
    threadId: ThreadId.make("old-thread"),
  };
  await using screen = await render(<WeavraTaskStatus {...scope} />, { router: false });
  const status = screen.getByRole("status");
  await screen.getByRole("button", { name: "Refresh status" }).click();
  await expect.element(status).toHaveTextContent("Loading stored task status…");
  expect(fixture.list).toHaveBeenCalledExactlyOnceWith({
    environmentId: scope.environmentId,
    input: scope,
  });

  await screen.rerender(<WeavraTaskStatus {...scope} threadId={ThreadId.make("new-thread")} />);
  await act(async () => {
    read.resolve(AsyncResult.success([]));
    await read.promise;
  });
  await expect.element(status).toBeEmptyDOMElement();
});
