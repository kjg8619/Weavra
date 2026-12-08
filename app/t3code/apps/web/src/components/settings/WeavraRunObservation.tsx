import { useAtomValue } from "@effect/atom-react";
import {
  AuthOrchestrationOperateScope,
  AuthOrchestrationReadScope,
  type EnvironmentId,
  type ProjectId,
} from "@t3tools/contracts";
import * as Option from "effect/Option";
import { AsyncResult } from "effect/reactivity";
import { useGT } from "gt-react";

import { useEnvironment } from "../../state/environments";
import { useEnvironmentScope } from "../../state/session";
import { capabilities, observations } from "../../state/weavraObservations";
import { WeavraRunGraphView } from "../chat/WeavraRunGraphView";
import { Badge } from "../ui/badge";
import { SettingsSection } from "./settingsLayout";
import { WeavraControls } from "./WeavraControls";

interface RunObservationScope {
  readonly environmentId: EnvironmentId;
  readonly projectId: ProjectId;
  readonly workspaceRoot: string;
}

export function WeavraRunObservation(scope: RunObservationScope) {
  const canRead = useEnvironmentScope(scope.environmentId, AuthOrchestrationReadScope);
  const canOperate = useEnvironmentScope(scope.environmentId, AuthOrchestrationOperateScope);
  const environment = useEnvironment(scope.environmentId);
  if (!canRead) return null;
  const controls =
    canOperate && environment?.serverConfig?.environment.capabilities.weavraProjectSetup === true;
  return (
    <>
      <ObservedRunGraph {...scope} />
      {canOperate ? <CapabilityInventory {...scope} /> : null}
      {controls ? (
        <WeavraControls
          key={JSON.stringify([
            scope.environmentId,
            scope.projectId,
            scope.workspaceRoot,
            environment.connection.phase,
          ])}
          {...scope}
        />
      ) : null}
    </>
  );
}

function CapabilityInventory({ environmentId, projectId }: RunObservationScope) {
  const gt = useGT();
  const environment = useEnvironment(environmentId);
  const result = useAtomValue(capabilities.stateAtom(environmentId, projectId));
  if (environment?.serverConfig?.environment.capabilities.weavraProjectSetup !== true) return null;
  const view = Option.getOrUndefined(AsyncResult.value(result));
  const current = environment.connection.phase === "connected" && view?.status === "CURRENT";
  const inventory = view?.inventory;
  return (
    <SettingsSection id="weavra-capability-inventory" title={gt`Runtime capability inventory`}>
      <p className="text-sm text-muted-foreground">
        {gt`This list describes the Runtime’s action tools. It does not grant permission to use them.`}
      </p>
      <p role="status" className="text-sm">
        {current ? gt`Current observation` : gt`No current observation`}
      </p>
      {current && inventory && (
        <ul className="list-disc pl-5 text-sm">
          {inventory.entries.map((entry) => (
            <li key={entry.descriptor.id}>
              {entry.descriptor.name} · {entry.observation.availability}
            </li>
          ))}
        </ul>
      )}
    </SettingsSection>
  );
}

function ObservedRunGraph({ environmentId, projectId, workspaceRoot }: RunObservationScope) {
  const gt = useGT();
  const environment = useEnvironment(environmentId);
  const result = useAtomValue(observations.stateAtom(environmentId, projectId, workspaceRoot));
  const view = Option.getOrUndefined(AsyncResult.value(result));
  const snapshot = view?.observation.snapshot;
  const graph = snapshot?.data.graph;
  const stale = environment?.connection.phase !== "connected" || view?.observation.stale !== false;
  const current = snapshot ? (stale ? gt`Past snapshot` : gt`Official snapshot`) : gt`No snapshot`;
  return (
    <SettingsSection id="weavra-run-observation" title={gt`Weavra run graph`}>
      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">
          {gt`This read-only graph shows steps and relations recorded by the Runtime. It cannot run, approve, or retry work.`}
        </p>
        <div role="status">
          <Badge variant={stale ? "outline" : "secondary"}>{current}</Badge>
        </div>
        {view?.support === "unsupported" ? (
          <p className="text-sm text-muted-foreground">
            {gt`This environment does not support read-only observation of controlled tasks.`}
          </p>
        ) : graph ? (
          <WeavraRunGraphView
            graph={graph}
            failure={
              graph.status === "FAILED" || graph.status === "BLOCKED"
                ? { summary: null, openResult: null }
                : null
            }
          />
        ) : (
          <p className="text-sm text-muted-foreground">
            {snapshot
              ? gt`No Weavra runs have been recorded for this project yet.`
              : gt`No snapshot has been received. The graph is not reconstructed from events or cached fragments.`}
          </p>
        )}
      </div>
    </SettingsSection>
  );
}
