import { hasRelayRoute } from "@t3tools/client-runtime/connection";
import {
  createManagedRelayQueryManager,
  deregisterManagedRelayEnvironment,
  ManagedRelay,
  setManagedRelaySession,
} from "@t3tools/client-runtime/relay";
import { createRelayEnvironmentDiscoveryAtoms } from "@t3tools/client-runtime/state/relay";
import {
  createRuntimeCommand,
  runAtomCommand,
  squashAtomCommandFailure,
} from "@t3tools/client-runtime/state/runtime";
import type { EnvironmentId } from "@t3tools/contracts";
import * as Schema from "effect/Schema";
import * as Effect from "effect/Effect";
import { Atom } from "effect/reactivity";
import type { ViewController } from "nitro-ui-renderer";

import { setPushRegistrationSession } from "../features/notifications/pushRegistration.ts";
import { connectionAtomRuntime, relayAtomRuntime } from "../connection/runtime.ts";
import { environmentCatalog } from "./environments.ts";
import { appAtomRegistry } from "./registry.ts";

export interface CloudAccount {
  readonly userId: string;
  readonly email: string | null;
}

/** The signed-in T3 Connect account, or `null`. Read with `useAtomValue`. */
export const cloudAccountAtom = Atom.make<CloudAccount | null>(null).pipe(
  Atom.keepAlive,
  Atom.withLabel("nitro:cloud-account"),
);

export const relayEnvironmentDiscovery =
  createRelayEnvironmentDiscoveryAtoms(connectionAtomRuntime);

/** Environments on the account that this device has not added yet. */
export const availableRelayEnvironmentsAtom = Atom.make((get) => {
  const discovery = get(relayEnvironmentDiscovery.stateValueAtom);
  const catalog = get(environmentCatalog.catalogValueAtom);
  const registered = new Set<string>();
  for (const [environmentId, entry] of catalog.entries) {
    if (hasRelayRoute(entry)) registered.add(environmentId);
  }
  return [...discovery.environments.values()].filter(
    (entry) => !registered.has(entry.environment.environmentId),
  );
}).pipe(Atom.withLabel("nitro:available-relay-environments"));

/** False until Clerk has loaded the stored client, like Clerk's `isLoaded`. */
export const cloudAccountLoadedAtom = Atom.make(false).pipe(
  Atom.keepAlive,
  Atom.withLabel("nitro:cloud-account-loaded"),
);

/** The account's registered servers, for the T3 Connect profile page. */
export const managedRelayQueries = createManagedRelayQueryManager(relayAtomRuntime);

export const deregisterRelayEnvironment = createRuntimeCommand(connectionAtomRuntime, {
  label: "nitro:cloud:deregister-environment",
  concurrency: {
    mode: "serial",
    key: (input: { readonly accountId: string; readonly environmentId: EnvironmentId }) =>
      input.accountId,
  },
  execute: (input, registry) => deregisterManagedRelayEnvironment(registry, input),
});

class HostedConnectUnavailable extends Schema.TaggedError<HostedConnectUnavailable>()(
  "HostedConnectUnavailable",
  {},
) {
  override get message() {
    return "Weavra has no hosted account or relay service. Pair directly with your environment.";
  }
}

function deactivate(): void {
  setPushRegistrationSession(null);
  setManagedRelaySession(appAtomRegistry, null);
  appAtomRegistry.set(cloudAccountAtom, null);
}

export function startCloudAccount(): Promise<void> {
  deactivate();
  appAtomRegistry.set(cloudAccountLoadedAtom, true);
  return Promise.resolve();
}

export async function presentCloudAccount(
  _connectPage: ViewController,
  _onAccountSignedIn?: (accountId: string) => void,
): Promise<void> {
  throw new HostedConnectUnavailable();
}

const resetRelayTokenCache = createRuntimeCommand(connectionAtomRuntime, {
  label: "nitro:cloud:reset-relay-token-cache",
  execute: (_input: void) =>
    ManagedRelay.ManagedRelayClient.pipe(Effect.flatMap((client) => client.resetTokenCache)),
});

/** Drops relay environments and relay tokens locally, then ends the Clerk session. */
export async function signOutOfConnect(): Promise<void> {
  deactivate();
  for (const command of [environmentCatalog.removeRelayEnvironments, resetRelayTokenCache]) {
    const result = await runAtomCommand(appAtomRegistry, command, undefined);
    if (result._tag !== "Success") throw squashAtomCommandFailure(result);
  }
}

/** Relay discovery never authorizes restoring or adding a hosted connection. */
export async function connectRelayEnvironment(
  _environmentId: EnvironmentId,
  _label: string,
): Promise<void> {
  throw new HostedConnectUnavailable();
}
