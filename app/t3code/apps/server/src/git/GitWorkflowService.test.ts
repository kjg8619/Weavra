import { assert, it } from "@effect/vitest";
import { EnvironmentId } from "@t3tools/contracts";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";

import * as NodeCrypto from "@effect/platform-node/NodeCrypto";
import * as NodeServices from "@effect/platform-node/NodeServices";
import * as FileSystem from "effect/FileSystem";
import * as Path from "effect/Path";

import * as ServerConfig from "../config.ts";
import * as VcsProcess from "../vcs/VcsProcess.ts";
import * as GitManager from "./GitManager.ts";
import * as GitWorkflowService from "./GitWorkflowService.ts";
import * as GitVcsDriver from "../vcs/GitVcsDriver.ts";
import * as VcsDriverRegistry from "../vcs/VcsDriverRegistry.ts";
import {
  WorkspaceExecutionOwnership,
  WorkspaceOwnershipError,
} from "../workspace/WorkspaceExecutionOwnership.ts";

it.layer(Layer.mergeAll(NodeServices.layer, NodeCrypto.layer))("GitWorkflowService", (it) => {
  it.effect("refuses checkout and ref mutations before reaching Git on an owned checkout", () =>
    Effect.gen(function* () {
      const workflow = yield* GitWorkflowService.GitWorkflowService;
      const cwd = "/owned-checkout";
      const errors = yield* Effect.all([
        workflow.pullCurrentBranch(cwd).pipe(Effect.flip),
        workflow.createRef({ cwd, refName: "new-branch" }).pipe(Effect.flip),
        workflow.switchRef({ cwd, refName: "existing-branch" }).pipe(Effect.flip),
        workflow
          .createWorktree({ cwd, refName: "existing-branch", path: "linked" })
          .pipe(Effect.flip),
        workflow.removeWorktree({ cwd, path: "linked" }).pipe(Effect.flip),
      ]);
      for (const error of errors) {
        assert.equal(error.cwd, cwd);
        assert.instanceOf(error.cause, WorkspaceOwnershipError);
      }
      const path = yield* Path.Path;
      assert.deepEqual(
        errors.map((error) => error.detail),
        ["", "", "", path.join(cwd, "linked"), path.join(cwd, "linked")],
      );
    }).pipe(
      Effect.provide(
        GitWorkflowService.layer.pipe(
          Layer.provide(
            Layer.mergeAll(
              Layer.mock(VcsDriverRegistry.VcsDriverRegistry)({}),
              Layer.mock(GitVcsDriver.GitVcsDriver)({}),
              Layer.mock(GitManager.GitManager)({}),
              Layer.mock(WorkspaceExecutionOwnership)({
                environmentId: EnvironmentId.make("git-fence"),
                withOperation: (input) =>
                  Effect.sync(() => {
                    assert.isTrue(input.sharedGitMetadata);
                    return new WorkspaceOwnershipError({
                      reason: "owned",
                      cwd: input.cwd,
                      detail: (input.additionalPaths ?? []).join(","),
                    });
                  }).pipe(Effect.flatMap(Effect.fail)),
              }),
            ),
          ),
        ),
      ),
    ),
  );

  it.effect("finds a name among the refs of every namespace", () =>
    Effect.gen(function* () {
      const fileSystem = yield* FileSystem.FileSystem;
      const cwd = yield* fileSystem.makeTempDirectoryScoped({ prefix: "t3-ref-named-" });
      const workflow = yield* GitWorkflowService.GitWorkflowService;
      const driver = yield* GitVcsDriver.GitVcsDriver;
      for (const args of [
        ["init", "-b", "main"],
        ["-c", "user.email=t@t", "-c", "user.name=t", "commit", "--allow-empty", "-m", "init"],
        ["update-ref", "refs/remotes/upstream/feature/topic", "HEAD"],
        ["symbolic-ref", "refs/remotes/origin/alias", "refs/heads/main"],
        ["update-ref", "refs/mirror/origin/mirrored", "HEAD"],
      ]) {
        yield* driver.execute({ operation: "test.setupRepo", cwd, args });
      }
      const found = yield* Effect.forEach(
        ["main", "feature/topic", "alias", "mirrored", "t3/renamed", "feature/*"],
        (refName) => workflow.hasRefNamed({ cwd, refName }),
      );
      assert.deepEqual(found, [true, true, true, true, false, false]);
    }).pipe(
      Effect.scoped,
      Effect.provide(
        GitWorkflowService.layer.pipe(
          Layer.provide(
            Layer.mock(VcsDriverRegistry.VcsDriverRegistry)({
              resolve: () => Effect.succeed({ kind: "git" } as VcsDriverRegistry.VcsDriverHandle),
            }),
          ),
          Layer.provide(Layer.mock(GitManager.GitManager)({})),
          Layer.provideMerge(GitVcsDriver.layer),
          Layer.provideMerge(VcsProcess.layer),
          Layer.provideMerge(
            ServerConfig.layerTest(process.cwd(), { prefix: "t3-ref-named-" }).pipe(
              Layer.provide(Layer.mergeAll(NodeServices.layer, NodeCrypto.layer)),
            ),
          ),
          Layer.provideMerge(Layer.mergeAll(NodeServices.layer, NodeCrypto.layer)),
        ),
      ),
    ),
  );
});
