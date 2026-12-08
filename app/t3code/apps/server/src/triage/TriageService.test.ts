import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, it } from "@effect/vitest";
import * as Effect from "effect/Effect";
import * as FileSystem from "effect/FileSystem";
import * as Layer from "effect/Layer";
import * as ServerConfig from "../config.ts";
import * as TriageService from "./TriageService.ts";

it.effect(
  "writes a local in-app diagnostic session without requiring Git or creating a source clone",
  () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem;
      const config = yield* ServerConfig.ServerConfig;
      const triage = yield* TriageService.TriageService;
      const { prompt } = yield* triage.prepare({ client: {} });
      assert.include(prompt, "triage-playbook.md");
      const [session] = yield* fs.readDirectory(config.stateDir + "/triage");
      const context = yield* fs.readFileString(
        config.stateDir + "/triage/" + session + "/context.md",
      );
      assert.include(context, config.dbPath);
      assert.isFalse(yield* fs.exists(config.baseDir + "/source"));
    }).pipe(
      Effect.provide(
        TriageService.layer.pipe(
          Layer.provideMerge(ServerConfig.layerTest(process.cwd(), { prefix: "weavra-triage-" })),
          Layer.provideMerge(NodeServices.layer),
        ),
      ),
    ),
);
