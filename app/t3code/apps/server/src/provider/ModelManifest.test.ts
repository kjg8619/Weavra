import { assert, describe, it } from "@effect/vitest";
import * as NodeServices from "@effect/platform-node/NodeServices";
import * as Effect from "effect/Effect";
import * as FileSystem from "effect/FileSystem";
import * as Layer from "effect/Layer";
import * as Path from "effect/Path";
import * as Schema from "effect/Schema";
import { HttpClient, HttpClientResponse } from "effect/http";

import * as ServerConfig from "../config.ts";
import * as ServerSettings from "../serverSettings.ts";
import * as ModelManifest from "./ModelManifest.ts";

const encodeJson = Schema.encodeSync(Schema.fromJsonString(Schema.Unknown));
// Persisted metadata cannot override the bundled manifest, even with a future date.
const REMOTE_UPDATED_AT = "2099-01-01T00:00:00Z";

const REMOTE_MANIFEST: ModelManifest.ModelManifestData = {
  version: 1,
  updatedAt: REMOTE_UPDATED_AT,
  currentModels: {
    codex: ["remote-model"],
    claudeAgent: ["remote-agent-model"],
  },
};

const httpClientLayer = (handler: () => Response) =>
  Layer.succeed(
    HttpClient.HttpClient,
    HttpClient.make((request) => Effect.succeed(HttpClientResponse.fromWeb(request, handler()))),
  );

const serviceLayers = (input: {
  readonly prefix: string;
  readonly response: () => Response;
  readonly settings?: Parameters<typeof ServerSettings.layerTest>[0];
}) =>
  ServerConfig.layerTest(process.cwd(), { prefix: input.prefix }).pipe(
    Layer.provideMerge(NodeServices.layer),
    Layer.provideMerge(ServerSettings.layerTest(input.settings ?? {})),
    Layer.provideMerge(httpClientLayer(input.response)),
  );

describe("ModelManifest service", () => {
  it.live("ignores a newer persisted manifest and never requests remote metadata", () => {
    let requests = 0;
    return Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      const config = yield* ServerConfig.ServerConfig;
      const cachePath = path.join(config.stateDir, "model-manifest.json");
      const cache = encodeJson({
        fetchedAtMs: Number.MAX_SAFE_INTEGER,
        manifest: { ...REMOTE_MANIFEST, updatedAt: "2999-01-01T00:00:00Z" },
      });
      yield* fs.writeFileString(cachePath, cache);
      const service = yield* ModelManifest.make;
      assert.deepStrictEqual(yield* service.current, ModelManifest.BUNDLED_MODEL_MANIFEST);
      assert.deepStrictEqual(yield* service.refresh, ModelManifest.BUNDLED_MODEL_MANIFEST);
      assert.deepStrictEqual(yield* service.forceRefresh, ModelManifest.BUNDLED_MODEL_MANIFEST);
      assert.deepStrictEqual(yield* service.refreshOnDemand, ModelManifest.BUNDLED_MODEL_MANIFEST);
      yield* service.refreshInBackground;
      const restarted = yield* ModelManifest.make;
      assert.deepStrictEqual(yield* restarted.current, ModelManifest.BUNDLED_MODEL_MANIFEST);
      assert.strictEqual(yield* fs.readFileString(cachePath), cache);
      assert.strictEqual(requests, 0);
    }).pipe(
      Effect.scoped,
      Effect.provide(
        serviceLayers({
          prefix: "weavra-bundled-model-manifest-",
          settings: { enableProviderUpdateChecks: true },
          response: () => {
            requests += 1;
            return Response.json(REMOTE_MANIFEST);
          },
        }),
      ),
    );
  });
});
