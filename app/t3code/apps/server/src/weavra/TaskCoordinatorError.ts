import { WeavraTaskPrepareReason } from "@t3tools/contracts";
import * as Schema from "effect/Schema";

export class TaskCoordinatorError extends Schema.TaggedError<TaskCoordinatorError>()(
  "TaskCoordinatorError",
  Schema.Struct({
    code: Schema.Literals([
      "TARGET_CHANGED",
      "PROJECT_NOT_CONFIGURED",
      "PROJECT_PREPARATION_BUSY",
      "PROJECT_PREPARATION_FAILED",
      "WORKSPACE_EVIDENCE_CAPACITY",
      "WORKSPACE_EVIDENCE_UNSUPPORTED",
      "WORKSPACE_EVIDENCE_UNAVAILABLE",
      "NOT_PREPARED",
      "RUNTIME_UNAVAILABLE",
      "INVALID_RECEIPT",
      "PREPARE_REJECTED",
      "REPREPARE_REQUIRED",
      "STALE_REVISION",
      "COMMAND_CONFLICT",
      "RUN_MISMATCH",
      "APPROVAL_MISMATCH",
      "ALREADY_CONFIRMED",
      "CLEANUP_UNPROVEN",
      "TERMINAL_ACTIVE",
      "RECOVERY_UNAVAILABLE",
      "RECOVERY_UNKNOWN",
      "RECOVERY_BUSY",
      "RECOVERY_OWNER_UNPROVEN",
      "RECOVERY_STALE",
      "RECOVERY_CONFLICT",
      "DIRTY_SET_CHANGED",
      "DIRTY_BASELINE_REFUSED",

      "ANALYSIS_UNAVAILABLE",
      "UNSUPPORTED_PROVIDER",
    ]),
    prepareReason: Schema.optionalKey(WeavraTaskPrepareReason),
  }).check(
    Schema.makeFilter(
      (error) => error.prepareReason === undefined || error.code === "PREPARE_REJECTED",
    ),
  ),
) {}
