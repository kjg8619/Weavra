import type {
  ServerNpmReleaseInput,
  ServerNpmRelease,
  ServerNpmReleaseError,
} from "@t3tools/contracts";
import * as Context from "effect/Context";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";

export class NpmRelease extends Context.Service<
  NpmRelease,
  {
    readonly get: (
      input: ServerNpmReleaseInput,
    ) => Effect.Effect<ServerNpmRelease | null, ServerNpmReleaseError>;
  }
>()("t3/cloud/npmRelease") {}

// The t3 npm package is not a release authority for this product.
export const make = () =>
  Effect.succeed(NpmRelease.of({ get: Effect.fn("NpmRelease.get")(() => Effect.succeed(null)) }));
export const layer = Layer.effect(NpmRelease, make());
