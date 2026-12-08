import { useAtomValue } from "@effect/atom-react";
import type { WeavraTask } from "@t3tools/contracts";
import * as Option from "effect/Option";
import { AsyncResult } from "effect/reactivity";
import { T } from "gt-react";
import { observations } from "../../state/weavraObservations";
import { WeavraRunGraphView } from "./WeavraRunGraphView";

export function WeavraTaskGraph({ task }: { readonly task: WeavraTask }) {
  const result = useAtomValue(
    observations.stateAtom(task.environmentId, task.projectId, task.checkout.canonicalCwd, {
      environmentId: task.environmentId,
      projectId: task.projectId,
      threadId: task.threadId,
      taskId: task.id,
    }),
  );
  const observation = Option.getOrUndefined(AsyncResult.value(result))?.observation;
  const graph = observation?.snapshot?.data.graph;
  const receipt = task.execution?.receipt;
  const run = receipt?.status === "FOUND" ? receipt.run : null;
  if (
    observation?.stale !== false ||
    observation.status !== "CONNECTED" ||
    !run ||
    !graph ||
    graph.runId !== run.runId ||
    graph.stateRevision !== run.revision ||
    graph.status !== run.status
  ) {
    return (
      <p>
        <T>No current graph matches this task run revision.</T>
      </p>
    );
  }
  return (
    <WeavraRunGraphView
      graph={graph}
      failure={
        graph.status === "FAILED" || graph.status === "BLOCKED"
          ? { summary: task.failureSummary?.code ?? null, openResult: null }
          : null
      }
    />
  );
}
