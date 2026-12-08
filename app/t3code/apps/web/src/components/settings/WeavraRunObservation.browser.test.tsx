import { AuthOrchestrationOperateScope, EnvironmentId, ProjectId } from "@t3tools/contracts";
import type { PropsWithChildren } from "react";
import { AsyncResult } from "effect/reactivity";
import { expect, it, vi } from "vite-plus/test";
import { render } from "../../../test/render";

const fixture = vi.hoisted(() => ({ connected: true, operate: true, mounts: vi.fn() }));
vi.mock("../../state/weavraObservations", () => ({
  observations: { stateAtom: () => "graph" },
  capabilities: { stateAtom: () => "inventory" },
}));
vi.mock("@effect/atom-react", async (original) => ({
  ...(await original<typeof import("@effect/atom-react")>()),
  useAtomValue: (key: string) => {
    fixture.mounts(key);
    return key === "inventory"
      ? AsyncResult.success({
          status: "CURRENT",
          inventory: {
            entries: [
              {
                descriptor: { id: "weavra.worker.runtime_read", name: "runtime_read" },
                observation: { availability: "AVAILABLE" },
              },
            ],
          },
        })
      : AsyncResult.initial();
  },
}));
vi.mock("../../state/environments", () => ({
  useEnvironment: () => ({
    connection: { phase: fixture.connected ? "connected" : "disconnected" },
    serverConfig: { environment: { capabilities: { weavraProjectSetup: true } } },
  }),
}));
vi.mock("../../state/session", () => ({
  useEnvironmentScope: (_environment: EnvironmentId, scope: string) =>
    scope !== AuthOrchestrationOperateScope || fixture.operate,
}));
vi.mock("./settingsLayout", () => ({
  SettingsSection: ({ children, title }: PropsWithChildren<{ title: string }>) => (
    <section>
      <h2>{title}</h2>
      {children}
    </section>
  ),
}));
vi.mock("../chat/WeavraRunGraphView", () => ({ WeavraRunGraphView: () => null }));

import { WeavraRunObservation } from "./WeavraRunObservation";

it("shows tool availability only for a current connected observation and an operate grant", async () => {
  const scope = {
    environmentId: EnvironmentId.make("fixture"),
    projectId: ProjectId.make("project"),
    workspaceRoot: "/project",
  };
  try {
    await using screen = await render(<WeavraRunObservation {...scope} />, { router: false });
    const tool = screen.getByText("runtime_read · AVAILABLE", { exact: true });
    await expect.element(tool).toBeVisible();
    fixture.connected = false;
    await screen.rerender(<WeavraRunObservation {...scope} />);
    await expect.element(tool).not.toBeInTheDocument();
    await expect.element(screen.getByText("No current observation")).toBeVisible();
    fixture.operate = false;
    fixture.mounts.mockClear();
    await screen.rerender(<WeavraRunObservation {...scope} />);
    await expect.element(screen.getByText("Runtime capability inventory")).not.toBeInTheDocument();
    expect(fixture.mounts).not.toHaveBeenCalledWith("inventory");
  } finally {
    fixture.connected = true;
    fixture.operate = true;
    fixture.mounts.mockClear();
  }
});
