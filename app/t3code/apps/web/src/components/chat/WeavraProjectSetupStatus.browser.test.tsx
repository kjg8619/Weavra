import {
  EnvironmentId,
  ProjectId,
  ThreadId,
  type WeavraProjectSetupResult,
} from "@t3tools/contracts";
import { AsyncResult } from "effect/reactivity";
import { expect, it, vi } from "vite-plus/test";
import { render } from "../../../test/render";

const fixture = vi.hoisted(() => ({ request: vi.fn(), permitted: true, supported: true }));
vi.mock("@t3tools/client-runtime/state/weavra", () => ({
  createEnvironmentWeavraProjectSetupCommand: () => ({}),
}));
vi.mock("../../connection/runtime", () => ({ connectionAtomRuntime: {} }));
vi.mock("../../state/session", () => ({ useEnvironmentScope: () => fixture.permitted }));
vi.mock("../../state/use-atom-command", () => ({ useAtomCommand: () => fixture.request }));
vi.mock("../../state/environments", () => ({
  useEnvironment: () => ({
    connection: { phase: "connected" },
    serverConfig: { environment: { capabilities: { weavraProjectSetup: fixture.supported } } },
  }),
}));

import { WeavraProjectSetupStatus } from "./WeavraProjectSetupStatus";

const scope = {
  environmentId: EnvironmentId.make("local"),
  projectId: ProjectId.make("project"),
  threadId: ThreadId.make("thread"),
};

function useSetupFixture() {
  fixture.request.mockReset();
  fixture.permitted = true;
  fixture.supported = true;
  return {
    [Symbol.dispose]() {
      fixture.request.mockReset();
      fixture.permitted = true;
      fixture.supported = true;
    },
  };
}

it("does not display a setup response from the previous thread", async () => {
  using _fixture = useSetupFixture();
  const result = AsyncResult.success<WeavraProjectSetupResult>({
    targetDigest: `sha256:${"a".repeat(64)}`,
    result: { kind: "error", schemaVersion: 1, code: "CONFIG_MISSING", message: "Missing" },
  });
  const pending = Promise.withResolvers<typeof result>();
  fixture.request.mockReturnValueOnce(pending.promise);
  await using screen = await render(<WeavraProjectSetupStatus {...scope} />, { router: false });
  const button = screen.getByRole("button", { name: "Check setup status" });
  await button.click();
  await expect.element(button).toBeDisabled();
  await screen.rerender(
    <WeavraProjectSetupStatus {...scope} threadId={ThreadId.make("other-thread")} />,
  );
  pending.resolve(result);
  await pending.promise;
  await expect.element(button).toBeEnabled();
  await expect.element(screen.getByRole("status")).toBeEmptyDOMElement();
});

it("only reads setup after an explicit click and distinguishes missing configuration", async () => {
  using _fixture = useSetupFixture();
  fixture.request.mockReset().mockResolvedValueOnce(
    AsyncResult.success<WeavraProjectSetupResult>({
      targetDigest: `sha256:${"a".repeat(64)}`,
      result: { kind: "error", schemaVersion: 1, code: "CONFIG_MISSING", message: "Missing" },
    }),
  );
  await using screen = await render(<WeavraProjectSetupStatus {...scope} />, { router: false });
  expect(fixture.request).not.toHaveBeenCalled();
  await screen.getByRole("button", { name: "Check setup status" }).click();
  await expect
    .element(screen.getByRole("status"))
    .toHaveTextContent("No Weavra configuration was found for this checkout.");
  expect(fixture.request).toHaveBeenCalledExactlyOnceWith({
    environmentId: scope.environmentId,
    input: { scope, action: "read" },
  });
});

it("saves reviewed YAML explicitly and guards later updates with the saved digest", async () => {
  using _fixture = useSetupFixture();
  const targetDigest = `sha256:${"a".repeat(64)}`;
  const configDigest = `sha256:${"b".repeat(64)}`;
  const yaml = "checks: []\n";
  const edited = "checks: []\n# Reviewed";
  const saved = {
    targetDigest,
    result: { kind: "saved", schemaVersion: 1, yaml: edited, configDigest },
  };
  fixture.request
    .mockResolvedValueOnce(
      AsyncResult.success({
        targetDigest,
        result: { kind: "error", schemaVersion: 1, code: "CONFIG_MISSING", message: "Missing" },
      }),
    )
    .mockResolvedValueOnce(AsyncResult.success({ targetDigest, result: { kind: "draft", yaml } }))
    .mockResolvedValueOnce(AsyncResult.success(saved))
    .mockResolvedValueOnce(AsyncResult.success(saved));
  await using screen = await render(<WeavraProjectSetupStatus {...scope} />, { router: false });
  await screen.getByRole("button", { name: "Check setup status" }).click();
  await screen.getByRole("button", { name: "Draft configuration" }).click();
  const editor = screen.getByRole("textbox", { name: "Weavra configuration YAML" });
  await expect.element(editor).toHaveValue(yaml);
  await editor.fill(edited);
  expect(fixture.request).toHaveBeenCalledTimes(2);

  const save = screen.getByRole("button", { name: "Save reviewed configuration" });
  await save.click();
  await expect.element(screen.getByRole("status")).toHaveTextContent("Configuration saved.");
  expect(fixture.request).toHaveBeenNthCalledWith(3, {
    environmentId: scope.environmentId,
    input: { scope, action: "save", targetDigest, yaml: edited },
  });
  await editor.fill(`${edited}\n# Updated`);
  await save.click();
  expect(fixture.request).toHaveBeenNthCalledWith(4, {
    environmentId: scope.environmentId,
    input: {
      scope,
      action: "update",
      targetDigest,
      expectedConfigDigest: configDigest,
      yaml: `${edited}\n# Updated`,
    },
  });
});

it("does not offer setup on an older server or to a read-only session", async () => {
  using _fixture = useSetupFixture();
  fixture.supported = false;
  await using screen = await render(<WeavraProjectSetupStatus {...scope} />, { router: false });
  await expect
    .element(screen.getByRole("button", { name: "Check setup status" }))
    .not.toBeInTheDocument();
  fixture.supported = true;
  fixture.permitted = false;
  await screen.rerender(<WeavraProjectSetupStatus {...scope} />);
  await expect
    .element(screen.getByRole("button", { name: "Check setup status" }))
    .not.toBeInTheDocument();
});

it("runs only an explicitly selected allowed saved check and reports a trial, not verification", async () => {
  using _fixture = useSetupFixture();
  const targetDigest = `sha256:${"a".repeat(64)}`;
  fixture.request
    .mockResolvedValueOnce(
      AsyncResult.success({
        targetDigest,
        result: {
          kind: "read",
          schemaVersion: 1,
          configDigest: `sha256:${"b".repeat(64)}`,
          yaml: "checks: []",
          checkPolicies: [
            { id: "unit", policy: "allowed", reason: "registered" },
            { id: "blocked", policy: "denied", reason: "not permitted" },
          ],
        },
      }),
    )
    .mockResolvedValueOnce(
      AsyncResult.success({
        targetDigest,
        result: { kind: "trial-check", checkId: "unit", timedOut: false, exitCode: 0 },
      }),
    );
  await using screen = await render(<WeavraProjectSetupStatus {...scope} />, { router: false });
  await screen.getByRole("button", { name: "Check setup status" }).click();
  const trial = screen.getByRole("button", { name: "Run saved check once: unit" });
  await expect.element(trial).toBeVisible();
  await expect
    .element(screen.getByRole("button", { name: "Run saved check once: blocked" }))
    .not.toBeInTheDocument();
  expect(fixture.request).toHaveBeenCalledTimes(1);
  await trial.click();
  expect(fixture.request).toHaveBeenNthCalledWith(2, {
    environmentId: scope.environmentId,
    input: { scope, action: "trial-check", targetDigest, checkId: "unit", consent: true },
  });
  await expect
    .element(screen.getByRole("status"))
    .toHaveTextContent("The check trial passed. This is not verification evidence.");
  fixture.request
    .mockResolvedValueOnce(
      AsyncResult.success({ targetDigest, result: { kind: "initialized", schemaVersion: 1 } }),
    )
    .mockResolvedValueOnce(
      AsyncResult.success({ targetDigest, result: { kind: "doctor", ready: false } }),
    );
  await screen.getByRole("button", { name: "Initialize Runtime" }).click();
  await expect
    .element(screen.getByRole("status"))
    .toHaveTextContent("Runtime initialized for this checkout.");
  await screen.getByRole("button", { name: "Run Runtime diagnostics" }).click();
  await expect
    .element(screen.getByRole("status"))
    .toHaveTextContent("Runtime diagnostics report that this checkout is not ready.");
  expect(fixture.request.mock.calls.slice(2)).toEqual([
    [{ environmentId: scope.environmentId, input: { scope, action: "initialize" } }],
    [{ environmentId: scope.environmentId, input: { scope, action: "doctor" } }],
  ]);
});
