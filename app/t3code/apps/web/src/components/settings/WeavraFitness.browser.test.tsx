import { AsyncResult } from "effect/reactivity";
import { EnvironmentId, ProjectId } from "@t3tools/contracts";
import type { ComponentProps, PropsWithChildren } from "react";
import { expect, it, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "../../../test/render";

const mocks = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock("@t3tools/client-runtime/state/weavraFitness", () => ({
  createEnvironmentWeavraFitnessCommand: () => ({}),
}));
vi.mock("../../connection/runtime", () => ({ connectionAtomRuntime: {} }));
vi.mock("../../state/environments", () => ({
  useEnvironment: () => ({ connection: { phase: "connected" } }),
}));
vi.mock("../../state/session", () => ({ useEnvironmentScope: () => true }));
vi.mock("../../state/use-atom-command", () => ({ useAtomCommand: () => mocks.invoke }));
vi.mock("../ui/badge", () => ({
  Badge: (props: ComponentProps<"span">) => <span {...props} />,
}));
vi.mock("../ui/button", () => ({
  Button: ({ variant, size, ...props }: ComponentProps<"button"> & Record<string, unknown>) => (
    <button data-variant={String(variant)} data-size={String(size)} {...props} />
  ),
}));
vi.mock("./SettingsGroup", () => ({
  SettingsGroup: ({ children }: PropsWithChildren) => <div>{children}</div>,
}));
vi.mock("./settingsLayout", () => ({
  SettingsSection: ({ children }: PropsWithChildren) => <section>{children}</section>,
}));
import { WeavraFitness } from "./WeavraFitness";

const named = (name: string) => page.getByRole("button", { name, exact: true });
function renderFitness() {
  mocks.invoke.mockReset().mockResolvedValue(
    AsyncResult.success({
      command: "list",
      data: { corpusRevision: "r1", corpusDigest: "d1", fixtures: [], runs: [] },
    }),
  );
  return render(
    <WeavraFitness
      environmentId={EnvironmentId.make("env")}
      projectId={ProjectId.make("project")}
    />,
    { router: false },
  );
}

it("says up front that records are only read and that evaluation needs separate approval", async () => {
  await using _screen = await renderFitness();
  await expect.element(page.getByText(/별도로 명시적인 승인/)).toBeVisible();
  await expect.element(named("평가 시작")).not.toBeInTheDocument();
  await expect.element(named("Evaluate")).not.toBeInTheDocument();
});

it("explains the record workflow in a disclosure that issues no request", async () => {
  await using _screen = await renderFitness();
  const help = named("읽기 전용 안내");
  const explanation = page.getByText(/기록 목록을 읽어요/);
  await expect.element(help).toHaveAttribute("aria-expanded", "false");
  await expect.element(explanation).not.toBeInTheDocument();
  await help.click();
  await expect.element(help).toHaveAttribute("aria-expanded", "true");
  await expect.element(explanation).toBeVisible();
  expect(mocks.invoke).not.toHaveBeenCalled();
  await named("기록 불러오기").element().focus();
  await userEvent.keyboard("{Escape}");
  await expect.element(help).toHaveAttribute("aria-expanded", "false");
  await expect.element(explanation).not.toBeInTheDocument();
  await expect.element(help).toHaveFocus();
  expect(
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", cancelable: true })),
  ).toBe(true);
  await help.click();
  expect(
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", cancelable: true })),
  ).toBe(false);
  await expect.element(help).toHaveFocus();
});

it("loads records with one read-only list request and explains an empty result", async () => {
  await using _screen = await renderFitness();
  await named("기록 불러오기").click();
  expect(mocks.invoke).toHaveBeenCalledTimes(1);
  expect(mocks.invoke).toHaveBeenCalledWith({
    environmentId: "env",
    input: { projectId: "project", command: "list" },
  });
  await expect.element(page.getByText(/읽을 적합성 기록이 아직 없어요/)).toBeVisible();
  await expect.element(page.getByText(/별도로 승인을 받아야 하고/)).toBeVisible();
});
