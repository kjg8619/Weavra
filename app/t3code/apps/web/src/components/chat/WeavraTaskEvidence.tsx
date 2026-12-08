import { createEnvironmentWeavraTaskEvidenceCommand } from "@t3tools/client-runtime/state/weavra";
import type { WeavraEvidenceDetailsPage, WeavraTaskReadInput } from "@t3tools/contracts";
import { AsyncResult } from "effect/reactivity";
import { T, useGT } from "gt-react";
import { useState } from "react";
import { connectionAtomRuntime } from "../../connection/runtime";
import { writeTextToClipboard } from "../../hooks/useCopyToClipboard";
import { useAtomCommand } from "../../state/use-atom-command";
import { Button } from "../ui/button";

const evidenceCommand = createEnvironmentWeavraTaskEvidenceCommand(connectionAtomRuntime);
type Category = WeavraEvidenceDetailsPage["cursor"]["category"];

export function WeavraTaskEvidence({
  task,
  revision,
  runId,
  executionId,
  completed,
  goal,
  disabled,
}: {
  readonly task: WeavraTaskReadInput;
  readonly revision: number;
  readonly runId: string;
  readonly executionId: string;
  readonly completed: boolean;
  readonly goal: string | undefined;
  readonly disabled: boolean;
}) {
  const gt = useGT();
  const request = useAtomCommand(evidenceCommand, { reportFailure: false });
  const [pages, setPages] = useState<Partial<Record<Category, WeavraEvidenceDetailsPage>>>({});
  const [category, setCategory] = useState<Category>("criteria");
  const [diffDigest, setDiffDigest] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const page = pages[category];
  const cursor = page === undefined ? { category, index: 0 } : page.nextCursor;

  const copyDraft = async () => {
    if (!completed || disabled || busy) return;
    const section = (key: "criteria" | "checks" | "changed-files", heading: string) => {
      const loaded = pages[key];
      const entries = (loaded?.records ?? []).flatMap((record) => {
        switch (record.category) {
          case "criteria":
            return [`- ${record.status}: ${record.statement}`];
          case "checks":
            return [`- ${record.id}: ${record.status}`];
          case "changed-files":
            return [`- ${record.path}`];
          default:
            return [];
        }
      });
      return [
        `## ${heading}`,
        ...entries,
        ...(loaded?.nextCursor !== null ? [gt`Evidence not fully loaded.`] : []),
        "",
      ];
    };
    const review = pages.criteria?.review ?? pages.checks?.review ?? pages["changed-files"]?.review;
    const draft = [
      `## ${gt`Goal`}`,
      goal ?? gt`No goal recorded.`,
      "",
      ...section("criteria", gt`Acceptance criteria`),
      ...section("checks", gt`Checks`),
      ...section("changed-files", gt`Changed files`),
      ...(review ? [gt`Review result: ${{ result: review.result }}`, ""] : []),
      gt`Runtime run ${{ runId }}, revision ${{ revision }}`,
      ...(diffDigest ? [diffDigest] : []),
    ].join("\n");
    const copied = await writeTextToClipboard(draft).catch(() => false);
    setNotice(copied ? gt`Pull request draft copied.` : gt`Could not copy the pull request draft.`);
  };

  const read = async () => {
    if (cursor === null || disabled || busy) return;
    setBusy(true);
    setNotice("");
    const result = await request({
      environmentId: task.environmentId,
      input: { task, revision, cursor, diffDigest },
    });
    setBusy(false);
    const data = AsyncResult.isSuccess(result) ? result.value : null;
    if (
      data?.kind !== "evidence-details" ||
      data.snapshot.runId !== runId ||
      data.snapshot.executionId !== executionId ||
      data.snapshot.revision !== revision ||
      data.cursor.category !== cursor.category ||
      data.cursor.index !== cursor.index ||
      (diffDigest !== null && data.snapshot.diffDigest !== diffDigest)
    ) {
      setNotice(gt`Runtime evidence is unavailable for this run revision.`);
      return;
    }
    setDiffDigest(data.snapshot.diffDigest);
    setPages({
      ...pages,
      [category]:
        page === undefined ? data : { ...data, records: [...page.records, ...data.records] },
    });
  };

  return (
    <div className="space-y-1">
      {page?.review ? (
        <div>
          <p>{gt`Review result: ${{ result: page.review.result }}`}</p>
          {page.review.reviseSummary ? <p>{page.review.reviseSummary}</p> : null}
        </div>
      ) : null}
      {page?.symptomVerification ? (
        <p>{gt`Original symptom verification: criterion ${{ criterion: page.symptomVerification.criterionId }}, check ${{ check: page.symptomVerification.checkId }}`}</p>
      ) : null}
      <label className="block">
        <T>Evidence category</T>{" "}
        <select
          className="rounded border border-border bg-background"
          value={category}
          disabled={disabled || busy}
          onChange={(event) => {
            const selected = event.currentTarget.value;
            if (
              selected === "criteria" ||
              selected === "checks" ||
              selected === "changed-files" ||
              selected === "trust-sources" ||
              selected === "run-diff"
            ) {
              setCategory(selected);
              setNotice("");
            }
          }}
        >
          <option value="criteria">{gt`Acceptance criteria`}</option>
          <option value="checks">{gt`Checks`}</option>
          <option value="changed-files">{gt`Changed files`}</option>
          <option value="trust-sources">{gt`Trust sources`}</option>
          <option value="run-diff">{gt`Run diff`}</option>
        </select>
      </label>
      {page?.records.map((record) => {
        switch (record.category) {
          case "criteria":
            return (
              <p key={record.index}>
                {record.statement} · {record.status}
              </p>
            );
          case "checks":
            return (
              <div key={record.index}>
                <p>
                  {record.id} · {record.status}
                </p>
                {record.status === "FAIL" && (record.stdoutTail || record.stderrTail) ? (
                  <details>
                    <summary>
                      <T>Recorded check output</T>
                    </summary>
                    {record.stdoutTail ? (
                      <pre className="max-h-48 overflow-auto whitespace-pre">
                        {record.stdoutTail}
                      </pre>
                    ) : null}
                    {record.stderrTail ? (
                      <pre className="max-h-48 overflow-auto whitespace-pre">
                        {record.stderrTail}
                      </pre>
                    ) : null}
                  </details>
                ) : null}
              </div>
            );
          case "changed-files":
            return <p key={record.index}>{record.path}</p>;
          case "trust-sources":
            return (
              <p key={record.index}>
                {record.checkId} · {record.path}
              </p>
            );
          case "run-diff":
            return (
              <details key={record.index}>
                <summary>
                  {record.path} · {record.change}
                </summary>
                {record.patch === null ? (
                  <p>{record.omitted}</p>
                ) : (
                  <pre className="max-h-48 overflow-auto whitespace-pre">{record.patch}</pre>
                )}
              </details>
            );
        }
      })}
      {page?.records.length === 0 ? (
        <p>
          <T>No evidence was recorded in this category.</T>
        </p>
      ) : null}
      {notice ? <p role="status">{notice}</p> : null}
      {completed ? (
        <Button
          variant="outline"
          size="sm"
          disabled={disabled || busy}
          onClick={() => void copyDraft()}
        >
          <T>Copy pull request draft</T>
        </Button>
      ) : null}
      {cursor !== null ? (
        <Button variant="outline" size="sm" disabled={disabled || busy} onClick={() => void read()}>
          {page !== undefined
            ? gt`Next evidence page`
            : category === "criteria"
              ? gt`Read criteria evidence`
              : gt`Read selected evidence`}
        </Button>
      ) : null}
    </div>
  );
}
