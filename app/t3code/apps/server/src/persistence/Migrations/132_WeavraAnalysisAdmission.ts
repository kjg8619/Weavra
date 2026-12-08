import * as Effect from "effect/Effect";
import * as SqlClient from "effect/sql/SqlClient";

export default Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  yield* sql`
    CREATE TABLE weavra_analysis_admission (
      run_id TEXT PRIMARY KEY REFERENCES weavra_run_admission(run_id) ON DELETE CASCADE,
      task_id TEXT NOT NULL,
      generation INTEGER NOT NULL CHECK (generation > 0),
      expected_revision INTEGER NOT NULL CHECK (expected_revision > 0)
    ) WITHOUT ROWID
  `;
});
