import { expect, it } from "@effect/vitest";
import * as Effect from "effect/Effect";
import * as NpmRelease from "./npmRelease.ts";

it.effect.each(["latest", "nightly", "0.1.14"])("offers no upstream npm release for %s", (spec) =>
  Effect.gen(function* () {
    // No HTTP client, process runner or filesystem is provided.
    const service = yield* NpmRelease.make();
    expect(yield* service.get({ spec })).toBeNull();
  }),
);
