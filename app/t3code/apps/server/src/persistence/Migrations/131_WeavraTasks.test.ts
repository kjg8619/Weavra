import * as NodeCrypto from "@effect/platform-node/NodeCrypto";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, it } from "@effect/vitest";
import {
  CommandId,
  EnvironmentId,
  RunId,
  ThreadId,
  WeavraTask,
  WeavraTaskId,
  type WeavraTaskSetCommand,
} from "@t3tools/contracts";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import * as Option from "effect/Option";
import * as Schema from "effect/Schema";
import * as SqlClient from "effect/sql/SqlClient";
import * as NodeSqliteClient from "@t3tools/shared/nodeSqliteClient";
import { ServerEnvironmentIdentity } from "../../environment/ServerEnvironment.ts";
import * as EffectOutbox from "../../orchestration-v2/EffectOutbox.ts";
import * as EventStore from "../../orchestration-v2/EventStore.ts";
import * as ProjectStore from "../../orchestration-v2/ProjectStore.ts";
import * as ProjectionStore from "../../orchestration-v2/ProjectionStore.ts";
import * as ProcessRunner from "../../processRunner.ts";
import * as WorkspaceOwnership from "../../workspace/WorkspaceExecutionOwnership.ts";
import { runMigrations } from "../Migrations.ts";
import * as Receipts from "../OrchestrationCommandReceipts.ts";
import {
  dispatchTaskTransition,
  listWeavraOwnership,
  listWeavraTasks,
} from "../../weavra/TaskPersistence.ts";

const decodeTask = Schema.decodeUnknownSync(WeavraTask);

const taskDatabase = NodeSqliteClient.layer({ filename: ":memory:" });
const taskPersistence = Layer.mergeAll(
  EventStore.layer,
  EffectOutbox.layer,
  Receipts.layer,
  Layer.succeed(ServerEnvironmentIdentity, {
    getEnvironmentId: Effect.succeed(EnvironmentId.make("environment")),
  }),
).pipe(Layer.provideMerge(taskDatabase));
const taskOwnership = WorkspaceOwnership.layer.pipe(
  Layer.provideMerge(
    Layer.mergeAll(
      taskPersistence,
      ProcessRunner.layer,
      Layer.mock(ProjectStore.ProjectStoreV2)({}),
      Layer.mock(ProjectionStore.ProjectionStoreV2)({}),
    ),
  ),
  Layer.provide(Layer.merge(NodeServices.layer, NodeCrypto.layer)),
);

it.effect("rolls back both the revision and receipt of a stale checkout transition", () =>
  Effect.gen(function* () {
    yield* runMigrations();
    const sql = yield* SqlClient.SqlClient;
    yield* sql`
      INSERT INTO projection_projects
        (project_id, title, workspace_root, scripts_json, created_at, updated_at)
      VALUES ('project', 'Project', '/project', '[]', 'before', 'before')
    `;
    yield* sql`
      INSERT INTO orchestration_v2_projection_threads
        (thread_id, project_id, title, default_provider, runtime_mode, interaction_mode,
         created_at, updated_at, payload_json)
      VALUES ('thread', 'project', 'Thread', 'codex', 'full-access', 'default', 'before',
              'before', '{"worktreePath":null}')
    `;
    const task = decodeTask({
      id: "11111111-1111-4111-8111-111111111111",
      environmentId: "environment",
      projectId: "project",
      threadId: "thread",
      target: { workspaceRoot: "/project", worktreePath: null },
      checkout: {
        canonicalCwd: "/project",
        repositoryRoot: "/project",
        headCommit: "a".repeat(40),
        workspaceDigest: `sha256:${"a".repeat(64)}`,
      },
      phase: "analysis",
      revision: 1,
      context: null,
      execution: null,
      ownership: { generation: 1, state: "analysis" },
      createdAt: "2026-09-27T00:00:00.000Z",
      updatedAt: "2026-09-27T00:00:00.000Z",
    });
    const create: WeavraTaskSetCommand = {
      type: "thread.weavra-task.set",
      commandId: CommandId.make("task-create"),
      threadId: task.threadId,
      expectedRevision: null,
      expectedOwnershipGeneration: 0,
      task,
    };
    const outbox = yield* EffectOutbox.EffectOutboxV2;
    const queued = {
      id: "provider-start-before-ownership",
      commandId: CommandId.make("queued-start"),
      threadId: task.threadId,
      request: { type: "provider-turn.start" as const, runId: RunId.make("queued-run") },
    };
    yield* outbox.enqueue([queued]);
    yield* sql`
      INSERT INTO weavra_run_admission (run_id, ownership_sequence)
      VALUES (${queued.request.runId}, 0)
    `;
    const receipt = yield* dispatchTaskTransition(create);
    assert.deepStrictEqual(yield* dispatchTaskTransition(create), receipt);
    const staleCommandId = CommandId.make("task-stale");
    const stale = yield* Effect.flip(
      dispatchTaskTransition({
        ...create,
        commandId: staleCommandId,
        expectedRevision: 1,
        expectedOwnershipGeneration: 2,
        task: { ...task, revision: 2, ownership: { ...task.ownership, generation: 3 } },
      }),
    );
    assert.equal(
      stale.message,
      "SQL error in applyTaskTransition: Stale checkout ownership generation.",
    );
    assert.deepStrictEqual(yield* listWeavraTasks(), [task]);
    const scope = {
      environmentId: task.environmentId,
      projectId: task.projectId,
      threadId: task.threadId,
    };
    assert.deepStrictEqual(yield* listWeavraTasks(scope), [task]);
    assert.deepStrictEqual(yield* listWeavraTasks(scope, task.id), [task]);
    assert.deepStrictEqual(
      yield* listWeavraTasks(scope, WeavraTaskId.make("22222222-2222-4222-8222-222222222222")),
      [],
    );
    assert.deepStrictEqual(
      yield* listWeavraTasks({ ...scope, threadId: ThreadId.make("other-thread") }, task.id),
      [],
    );
    assert.equal((yield* listWeavraOwnership())[0]?.generation, 1);
    assert.deepStrictEqual(
      yield* sql`SELECT command_id FROM orchestration_command_receipts ORDER BY command_id`,
      [{ command_id: create.commandId }],
    );
    const later = {
      ...queued,
      id: "provider-start-after-ownership",
      request: { ...queued.request, runId: RunId.make("fresh-run") },
    };
    // The v2 event sink records a new run's fence before enqueuing its provider effect.
    yield* sql`
      INSERT INTO weavra_run_admission (run_id, ownership_sequence)
      SELECT ${later.request.runId}, MAX(sequence) FROM weavra_ownership_changes
    `;
    const promoted = { ...queued, id: "provider-promoted-after-ownership" };
    const continuation = {
      ...queued,
      id: "provider-recovered-after-ownership",
      request: {
        type: "provider-runtime.continue" as const,
        sourceRunId: queued.request.runId,
      },
    };
    yield* outbox.enqueue([queued, later, promoted, continuation]);
    assert.equal(Option.getOrThrow(yield* outbox.get(queued.id)).ownershipSequence, 0);
    assert.equal(Option.getOrThrow(yield* outbox.get(later.id)).ownershipSequence, 1);
    assert.equal(Option.getOrThrow(yield* outbox.get(promoted.id)).ownershipSequence, 0);
    assert.equal(Option.getOrThrow(yield* outbox.get(continuation.id)).ownershipSequence, 0);
    const ownership = yield* WorkspaceOwnership.WorkspaceExecutionOwnership;
    const staleClose = yield* ownership.closeAdmission(task.id, 0).pipe(Effect.flip);
    assert.equal(staleClose.reason, "stale");
    const prematureRelease = yield* ownership
      .releaseAnalysis(task.id, task.revision)
      .pipe(Effect.flip);
    assert.equal(prematureRelease.reason, "cleanup-unproven");
    assert.deepStrictEqual(yield* listWeavraTasks(scope, task.id), [task]);
    const analysisAuthority = { taskId: task.id, generation: 1, expectedRevision: 1 };
    yield* sql`
      INSERT INTO weavra_analysis_admission (run_id, task_id, generation, expected_revision)
      VALUES (${later.request.runId}, ${task.id}, 1, 1)
    `;
    assert.deepStrictEqual(
      yield* ownership.withStoredTaskAnalysis(
        later.request.runId,
        task.checkout.canonicalCwd,
        ownership.analysisAuthority,
      ),
      analysisAuthority,
    );
    assert.equal(
      yield* ownership.withStoredTaskAnalysis(
        queued.request.runId,
        task.checkout.canonicalCwd,
        ownership.analysisAuthority,
      ),
      undefined,
    );
    yield* sql`
      UPDATE workspace_execution_ownership SET generation = 2
      WHERE environment_id = ${task.environmentId} AND canonical_cwd = ${task.checkout.canonicalCwd}
    `;
    const mismatchedOwner = yield* ownership
      .withStoredTaskAnalysis(
        later.request.runId,
        task.checkout.canonicalCwd,
        ownership.withOperation(
          { cwd: task.checkout.canonicalCwd, threadId: task.threadId, kind: "provider" },
          Effect.die("Provider must not start under a mismatched owner"),
        ),
      )
      .pipe(Effect.flip);
    assert.equal(mismatchedOwner.reason, "stale");
    yield* sql`
      UPDATE workspace_execution_ownership SET generation = 1
      WHERE environment_id = ${task.environmentId} AND canonical_cwd = ${task.checkout.canonicalCwd}
    `;
    const admission = {
      cwd: task.checkout.canonicalCwd,
      threadId: ThreadId.make("other-thread"),
      kind: "provider-admission" as const,
    };
    const blocked = yield* Effect.flip(ownership.withOperation(admission, Effect.void));
    assert.equal(blocked.reason, "owned");
    yield* dispatchTaskTransition({
      ...create,
      commandId: CommandId.make("task-release"),
      expectedRevision: 1,
      expectedOwnershipGeneration: 1,
      task: {
        ...task,
        phase: "finished",
        revision: 2,
        ownership: { generation: 2, state: "released" },
      },
    });
    // Identity captured while generation 1 was current cannot claim the checkout
    // after generation 2 becomes available, even though it is now unowned.
    const queuedCreateId = CommandId.make("stale-checkout-create");
    const queuedTaskId = WeavraTaskId.make("33333333-3333-4333-8333-333333333333");
    const staleCreate = yield* dispatchTaskTransition({
      ...create,
      commandId: queuedCreateId,
      expectedOwnershipGeneration: 1,
      task: {
        ...task,
        id: queuedTaskId,
        createCommandId: queuedCreateId,
        ownership: { generation: 2, state: "analysis" },
      },
    }).pipe(Effect.flip);
    assert.equal(
      staleCreate.message,
      "SQL error in applyTaskTransition: Stale checkout ownership generation.",
    );
    assert.deepStrictEqual(yield* listWeavraTasks(scope, queuedTaskId), []);
    assert.deepStrictEqual(
      yield* sql`SELECT command_id FROM orchestration_command_receipts
        WHERE command_id = ${queuedCreateId}`,
      [],
    );
    assert.equal(yield* ownership.withOperation(admission, Effect.succeed("admitted")), "admitted");
    const replay = Option.getOrThrow(yield* outbox.get(queued.id));
    const attempt = yield* Effect.flip(
      ownership.withOperation(
        {
          cwd: task.checkout.canonicalCwd,
          threadId: replay.threadId,
          kind: "provider",
          ownershipSequence: replay.ownershipSequence ?? 0,
        },
        Effect.void,
      ),
    );
    assert.equal(attempt.reason, "stale");
    const staleAnalysis = yield* ownership
      .withStoredTaskAnalysis(
        later.request.runId,
        task.checkout.canonicalCwd,
        ownership.withOperation(
          {
            cwd: task.checkout.canonicalCwd,
            threadId: task.threadId,
            kind: "provider",
          },
          Effect.void,
        ),
      )
      .pipe(Effect.flip);
    assert.equal(staleAnalysis.reason, "stale");
  }).pipe(Effect.provide(taskOwnership)),
);

it.layer(Layer.fresh(NodeSqliteClient.layer({ filename: ":memory:" })))("131_WeavraTasks", (it) => {
  it.effect("adds task storage without rewriting legacy messages or receipts", () =>
    Effect.gen(function* () {
      const sql = yield* SqlClient.SqlClient;
      yield* runMigrations({ toMigrationInclusive: 130 });
      yield* sql`
          INSERT INTO orchestration_command_receipts
            (command_id, aggregate_kind, aggregate_id, command_type, accepted_at, result_sequence, status, error)
          VALUES ('legacy', 'thread', 'thread', 'legacy', 'before', 1, 'accepted', NULL)
        `;
      const before =
        yield* sql`SELECT command_id, aggregate_kind, aggregate_id, command_type, accepted_at, result_sequence, status, error FROM orchestration_command_receipts`;
      yield* sql`
          INSERT INTO projection_thread_messages
            (message_id, thread_id, turn_id, role, text, is_streaming, created_at, updated_at, context_json)
          VALUES ('legacy-message', 'thread', NULL, 'user', 'Unrelated dirty text', 0, 'before', 'before',
            '{"unrecognizedLegacyField":"preserve byte for byte"}')
        `;
      const messages = yield* sql`SELECT * FROM projection_thread_messages`;
      const migrated = yield* runMigrations();
      assert.deepStrictEqual(migrated, [
        [131, "WeavraTasks"],
        [132, "WeavraAnalysisAdmission"],
      ]);
      const after = yield* sql`
          SELECT command_id, aggregate_kind, aggregate_id, command_type, accepted_at, result_sequence, status, error
          FROM orchestration_command_receipts
        `;
      assert.deepStrictEqual(after, before);
      assert.deepStrictEqual(yield* sql`SELECT * FROM projection_thread_messages`, messages);
      const tasks = yield* sql`SELECT * FROM projection_weavra_tasks`;
      const owners = yield* sql`SELECT * FROM workspace_execution_ownership`;
      assert.deepStrictEqual(tasks, []);
      assert.deepStrictEqual(owners, []);
      const fingerprints = yield* sql<{ readonly taskFingerprint: string | null }>`
          SELECT task_fingerprint AS "taskFingerprint" FROM orchestration_command_receipts
        `;
      assert.equal(fingerprints[0]?.taskFingerprint, null);
    }),
  );
});

it.effect("adopts a released checkout generation and fingerprint from the Weavra 54 ledger", () =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient;
    yield* runMigrations({ toMigrationInclusive: 53 });
    yield* sql`CREATE TABLE workspace_execution_ownership (environment_id TEXT NOT NULL, canonical_cwd TEXT NOT NULL, generation INTEGER NOT NULL, task_id TEXT, state TEXT NOT NULL, pending_execution_id TEXT, PRIMARY KEY(environment_id, canonical_cwd)) WITHOUT ROWID`;
    yield* sql`INSERT INTO workspace_execution_ownership VALUES ('env', '/project', 7, NULL, 'released', NULL)`;
    yield* sql`ALTER TABLE orchestration_command_receipts ADD COLUMN task_fingerprint TEXT`;
    yield* sql`INSERT INTO orchestration_command_receipts VALUES ('cmd', 'thread', 'thread', 'before', 1, 'accepted', NULL, 'fingerprint')`;
    yield* sql`INSERT INTO effect_sql_migrations (migration_id, name) VALUES (54, 'WeavraTasks')`;
    yield* runMigrations();
    assert.deepStrictEqual(
      yield* sql`SELECT generation, state FROM workspace_execution_ownership`,
      [{ generation: 7, state: "released" }],
    );
    assert.deepStrictEqual(
      yield* sql`SELECT task_fingerprint FROM orchestration_command_receipts WHERE command_id = 'cmd'`,
      [{ task_fingerprint: "fingerprint" }],
    );
    assert.deepStrictEqual(
      yield* sql`SELECT name FROM pragma_table_info('projection_threads') WHERE name = 'auto_settle_disabled_at'`,
      [{ name: "auto_settle_disabled_at" }],
    );
    assert.deepStrictEqual(yield* runMigrations(), []);
  }).pipe(Effect.provide(NodeSqliteClient.layer({ filename: ":memory:" }))),
);
