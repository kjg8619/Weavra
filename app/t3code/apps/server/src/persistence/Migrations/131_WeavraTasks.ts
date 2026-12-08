import * as Effect from "effect/Effect";
import * as SqlClient from "effect/sql/SqlClient";

export default Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  yield* sql`
    CREATE TABLE IF NOT EXISTS projection_weavra_tasks (
      task_id TEXT PRIMARY KEY,
      environment_id TEXT NOT NULL,
      project_id TEXT NOT NULL,
      thread_id TEXT NOT NULL,
      canonical_cwd TEXT NOT NULL,
      phase TEXT NOT NULL,
      ownership_state TEXT NOT NULL,
      revision INTEGER NOT NULL CHECK (revision > 0),
      generation INTEGER NOT NULL CHECK (generation > 0),
      task_json TEXT NOT NULL CHECK (json_valid(task_json)),
      CHECK (task_id = json_extract(task_json, '$.id')),
      CHECK (environment_id = json_extract(task_json, '$.environmentId')),
      CHECK (project_id = json_extract(task_json, '$.projectId')),
      CHECK (thread_id = json_extract(task_json, '$.threadId')),
      CHECK (canonical_cwd = json_extract(task_json, '$.checkout.canonicalCwd')),
      CHECK (phase = json_extract(task_json, '$.phase')),
      CHECK (ownership_state = json_extract(task_json, '$.ownership.state')),
      CHECK (revision = json_extract(task_json, '$.revision')),
      CHECK (generation = json_extract(task_json, '$.ownership.generation'))
    )
  `;
  yield* sql`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_weavra_tasks_active_thread
    ON projection_weavra_tasks(environment_id, thread_id)
    WHERE phase <> 'finished' OR ownership_state <> 'released'
  `;
  yield* sql`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_weavra_tasks_owned_checkout
    ON projection_weavra_tasks(environment_id, canonical_cwd)
    WHERE ownership_state <> 'released'
  `;
  // Released rows retain their generation. Deleting a row would let stale operation tokens
  // become valid again when the next task acquires the same checkout (the ABA problem).
  yield* sql`
    CREATE TABLE IF NOT EXISTS workspace_execution_ownership (
      environment_id TEXT NOT NULL,
      canonical_cwd TEXT NOT NULL,
      generation INTEGER NOT NULL CHECK (generation > 0),
      task_id TEXT,
      state TEXT NOT NULL CHECK (state IN ('analysis', 'draining', 'runtime', 'reconciling', 'released')),
      pending_execution_id TEXT,
      PRIMARY KEY (environment_id, canonical_cwd),
      CHECK ((state = 'released') = (task_id IS NULL)),
      CHECK (state <> 'released' OR pending_execution_id IS NULL)
    ) WITHOUT ROWID
  `;
  yield* sql`
    CREATE TABLE IF NOT EXISTS weavra_ownership_changes (
      sequence INTEGER PRIMARY KEY,
      environment_id TEXT NOT NULL,
      canonical_cwd TEXT NOT NULL,
      thread_id TEXT
    )
  `;
  yield* sql`
    CREATE INDEX IF NOT EXISTS idx_weavra_ownership_changes_environment_sequence
      ON weavra_ownership_changes(environment_id, sequence)
  `;
  yield* sql`
    INSERT INTO weavra_ownership_changes (environment_id, canonical_cwd, thread_id)
    SELECT owner.environment_id, owner.canonical_cwd, task.thread_id
    FROM workspace_execution_ownership AS owner
    LEFT JOIN projection_weavra_tasks AS task ON task.task_id = owner.task_id
  `;
  yield* sql`
    ALTER TABLE orchestration_v2_effect_outbox
      ADD COLUMN weavra_ownership_sequence INTEGER NOT NULL DEFAULT 0
  `;
  yield* sql`
    CREATE TABLE weavra_run_admission (
      run_id TEXT PRIMARY KEY,
      ownership_sequence INTEGER NOT NULL
    ) WITHOUT ROWID
  `;
  yield* sql`
    INSERT INTO weavra_run_admission (run_id, ownership_sequence)
    SELECT run_id, 0 FROM orchestration_v2_projection_runs
  `;
  const columns = yield* sql<{
    readonly name: string;
  }>`PRAGMA table_info(orchestration_command_receipts)`;
  if (!columns.some((column) => column.name === "task_fingerprint")) {
    yield* sql`ALTER TABLE orchestration_command_receipts ADD COLUMN task_fingerprint TEXT`;
  }
});
