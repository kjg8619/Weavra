import { WEAVRA_CONTROL_COMMANDS, type WeavraControlObservation } from "@t3tools/contracts";
import { expect, it } from "vite-plus/test";
import { makeCapabilityInventoryTracker } from "./capabilityInventory.ts";

function observation(generation: number): WeavraControlObservation {
  return {
    status: "CONNECTED",
    stale: false,
    errorCode: null,
    observedAt: 1,
    capabilities: {
      authority: "Runtime/Kernel",
      control: "workflow-control-v1",
      ownerId: "owner",
      commands: WEAVRA_CONTROL_COMMANDS,
      maxRequestBytes: 1024,
      maxResponseBytes: 1024,
      resultLimit: 10,
      previewTtlMs: 1000,
      runtimeVersion: "fixture",
      readiness: "READY",
      recipes: [],
    },
    state: {
      ownerId: "owner",
      nextRequestId: "owner:1",
      projectRevision: 1,
      stateRevision: null,
      ownedRunId: null,
      busy: false,
      cancelling: false,
      startFailure: null,
      preview: null,
      browserPreview: null,
      factPreview: null,
      projectFacts: { status: "available", entries: [] },
      pendingApproval: null,
      snapshot: {
        status: {
          source: "durable-canonical-state",
          ownerObserved: false,
          state: "missing",
          writerPresent: false,
          run: null,
        },
        graph: null,
        graphAvailable: false,
        evidence: null,
        configuration: { source: "project-config-not-frozen-run-config", status: "missing" },
      },
      capabilityInventory: {
        schemaVersion: 1,
        coverage: "RUNTIME_ACTION_TOOLS",
        ownerId: "owner",
        projectRevision: 1,
        brokerEpoch: "12345678-1234-1234-1234-123456789abc",
        generation,
        status: "CURRENT",
        reason: "OBSERVED",
        observedAt: 1,
        entries: [],
        total: 0,
        omitted: 0,
      },
    },
  };
}

it("needs a fresh generation after reconnect and expires repeated snapshots", () => {
  const tracker = makeCapabilityInventoryTracker();
  expect(tracker.receive(observation(1), 100).status).toBe("NEEDS_REFRESH");
  expect(tracker.receive(observation(2), 200).status).toBe("CURRENT");
  expect(tracker.receive(observation(2), 5_199).status).toBe("CURRENT");
  expect(tracker.view(5_200).status).toBe("NEEDS_REFRESH");
  tracker.restart();
  expect(tracker.view(5_201).inventory).toBeNull();
  expect(tracker.receive(observation(3), 5_202).status).toBe("NEEDS_REFRESH");
  expect(tracker.receive(observation(4), 5_203).status).toBe("CURRENT");
});
