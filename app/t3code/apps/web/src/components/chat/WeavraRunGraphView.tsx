import { msg, type Msg, useGT, useMessages } from "gt-react";
import { useRef } from "react";

import type { MessageResolver } from "../../i18n/messages";
import { cn } from "../../lib/utils";
import { GRAPH_CARD, layoutWeavraRunGraph, type WeavraRunGraph } from "./weavraRunGraphLayout";

const graphLabels: Readonly<Record<string, string | Msg>> = {
  pending: msg({ context: "Weavra run graph" })`Pending`,
  running: msg({ context: "Weavra run graph" })`Running`,
  waiting_approval: msg({ context: "Weavra run graph" })`Waiting for approval`,
  passed: msg({ context: "Weavra run graph" })`Passed`,
  failed: msg({ context: "Weavra run graph" })`Failed`,
  blocked: msg({ context: "Weavra run graph" })`Blocked`,
  revised: msg({ context: "Weavra run graph" })`Revision requested`,
  cancelled: msg({ context: "Weavra run graph" })`Cancelled`,
  skipped: msg({ context: "Weavra run graph" })`Skipped`,
  unknown: msg({ context: "Weavra run graph" })`Unknown`,
  implement: msg({ context: "Weavra run graph" })`Implement`,
  "self-check": msg({ context: "Weavra run graph" })`Self-check`,
  review: msg({ context: "Weavra run graph" })`Review`,
  test: msg({ context: "Weavra run graph" })`Test`,
  complete: msg({ context: "Weavra run graph" })`Complete`,
  approval: msg({ context: "Weavra run graph" })`Approval`,
  sequence: msg({ context: "Weavra run graph" })`Sequence`,
  revise: msg({ context: "Weavra run graph" })`Revision`,
  contains: msg({ context: "Weavra run graph" })`Contains`,
  approved: msg({ context: "Weavra run graph" })`Approved`,
};

function graphLabel(resolve: MessageResolver, value: string): string {
  if (!Object.hasOwn(graphLabels, value)) return value;
  const label = graphLabels[value];
  return label === undefined ? value : (resolve(label) ?? value);
}

const dot: Record<GraphStatus, string> = {
  pending: "bg-muted-foreground/50",
  running: "bg-info",
  waiting_approval: "bg-warning",
  passed: "bg-success",
  failed: "bg-error",
  blocked: "bg-error",
  revised: "bg-warning",
  cancelled: "bg-muted-foreground/50",
  skipped: "bg-muted-foreground/30",
  unknown: "bg-muted-foreground/30",
};
const text: Record<GraphStatus, string> = {
  pending: "text-muted-foreground",
  running: "text-info-foreground",
  waiting_approval: "text-warning-foreground",
  passed: "text-success-foreground",
  failed: "text-error-foreground",
  blocked: "text-error-foreground",
  revised: "text-warning-foreground",
  cancelled: "text-muted-foreground",
  skipped: "text-muted-foreground",
  unknown: "text-muted-foreground",
};
type GraphStatus = WeavraRunGraph["nodes"][number]["status"];

/** A terminal failed Run: the Host summary carries a category at most, never the reason text. */
interface GraphFailure {
  summary: string | null;
  openResult: (() => void) | null;
}

function FailureResultLink({ openResult }: { openResult: GraphFailure["openResult"] }) {
  const gt = useGT();
  return openResult ? (
    <button
      type="button"
      data-weavra-action="graph-open-task-result"
      className="block max-w-full text-left font-mono break-words text-error-foreground underline underline-offset-2"
      // The viewport captures mouse pointers for dragging, which would swallow this click.
      onPointerDown={(event) => event.stopPropagation()}
      onClick={openResult}
    >
      {gt`Open task result for the failure reason`}
    </button>
  ) : (
    <span className="font-mono text-muted-foreground">
      {gt`See the task result for the failure reason.`}
    </span>
  );
}

export function WeavraRunGraphView({
  graph,
  failure,
}: {
  graph: WeavraRunGraph;
  failure: GraphFailure | null;
}) {
  const gt = useGT();
  const messages = useMessages();
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const { cards, columns, links, otherEdges, width, height } = layoutWeavraRunGraph(
    graph,
    Number.POSITIVE_INFINITY,
  );
  const current = cards.find(
    (card) => card.node.status === "running" || card.node.status === "waiting_approval",
  );
  const currentX = current?.x;
  const completionId = failure
    ? cards.findLast((card) => card.node.kind === "completion")?.node.id
    : undefined;
  const focusActiveColumn = (element: HTMLDivElement | null) => {
    if (element && currentX !== undefined)
      element.scrollLeft = Math.max(0, currentX - GRAPH_CARD.columnGap);
  };
  const done = cards.filter((card) => card.node.status === "passed").length;
  const active = cards.filter(
    (card) => card.node.status === "running" || card.node.status === "waiting_approval",
  ).length;
  return (
    <>
      <p className="font-mono text-sm text-muted-foreground">
        {gt`${{ passed: done }}/${{ total: cards.length }} passed · ${{ active }} active`}
      </p>
      <div
        ref={focusActiveColumn}
        tabIndex={0}
        aria-label={gt`Run graph. Drag or scroll to move.`}
        className="mt-3 max-h-[70vh] cursor-grab touch-pan-x touch-pan-y overflow-auto rounded-md border border-border/60 bg-muted/20 p-3 select-none focus-visible:outline-2 focus-visible:outline-ring active:cursor-grabbing"
        onPointerDown={(event) => {
          if (event.pointerType !== "mouse" || event.button !== 0) return;
          const element = event.currentTarget;
          drag.current = {
            x: event.clientX,
            y: event.clientY,
            left: element.scrollLeft,
            top: element.scrollTop,
          };
          element.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          const start = drag.current;
          if (!start) return;
          event.currentTarget.scrollLeft = start.left - (event.clientX - start.x);
          event.currentTarget.scrollTop = start.top - (event.clientY - start.y);
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
      >
        <div className="relative" style={{ width, height }}>
          <div className="contents">
            {columns.map((column) => (
              <div
                key={column.key}
                className={cn(
                  "absolute border-b pb-1 font-mono text-sm break-words text-muted-foreground",
                  column.running > 0 ? "border-info text-foreground" : "border-transparent",
                )}
                style={{ left: column.x, top: column.y, width: GRAPH_CARD.width }}
              >
                {column.key.startsWith("wave:")
                  ? gt`Wave ${{ wave: column.key.slice(5) }}`
                  : graphLabel(messages, column.key)}{" "}
                · {gt`${{ passed: column.passed }}/${{ total: column.total }} passed`}
                {column.running > 0 ? gt` · ${{ running: column.running }} active` : ""}
              </div>
            ))}
          </div>
          <div className="contents">
            <svg
              aria-hidden
              className="pointer-events-none absolute inset-0 overflow-visible"
              width={width}
              height={height}
            >
              {links.map(({ edge, path, backward }) => (
                <path
                  key={`${edge.from}->${edge.to}:${edge.kind}`}
                  d={path}
                  fill="none"
                  strokeWidth={1.25}
                  strokeDasharray={backward || edge.kind === "revise" ? "4 3" : undefined}
                  className={edge.kind === "revise" ? "stroke-warning/80" : "stroke-success/60"}
                />
              ))}
            </svg>
            <ol className="contents">
              {cards.map(({ node, children, x, y }) => (
                <li
                  key={node.id}
                  data-weavra-graph-node={node.id}
                  data-status={node.status}
                  aria-current={
                    node.status === "running" || node.status === "waiting_approval"
                      ? "step"
                      : undefined
                  }
                  className={cn(
                    "absolute overflow-hidden rounded-md border bg-card px-2.5 py-2 text-sm shadow-xs",
                    node.status === "running" || node.status === "waiting_approval"
                      ? "border-info/70"
                      : "border-border",
                  )}
                  style={{ left: x, top: y, width: GRAPH_CARD.width, height: GRAPH_CARD.height }}
                >
                  <div className="flex items-center gap-1.5 font-medium">
                    <span className={cn("size-1.5 shrink-0 rounded-full", dot[node.status])} />
                    <span className="truncate">
                      {node.kind === "task"
                        ? node.id.replace(/^task:/, "")
                        : graphLabel(messages, node.stepId ?? node.id)}
                      {node.attempt !== undefined ? ` #${node.attempt}` : ""}
                    </span>
                  </div>
                  <p className={cn("mt-0.5 font-mono break-words", text[node.status])}>
                    {graphLabel(messages, node.status)}
                    {failure && node.id === completionId && failure.summary
                      ? ` · ${failure.summary}`
                      : ""}
                  </p>
                  {failure && node.id === completionId ? (
                    <FailureResultLink openResult={failure.openResult} />
                  ) : (
                    <p className="line-clamp-2 font-mono break-words text-muted-foreground">
                      {[
                        node.role,
                        ...children.map(
                          (c) =>
                            `${graphLabel(messages, c.kind)} ${graphLabel(messages, c.status)}`,
                        ),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
      {failure && completionId === undefined ? (
        <p data-weavra="run-graph-failure" className="mt-3 text-sm">
          {failure.summary ? (
            <span className="mr-2 text-error-foreground">{failure.summary}</span>
          ) : null}
          <FailureResultLink openResult={failure.openResult} />
        </p>
      ) : null}
      {otherEdges.length > 0 ? (
        <ul
          aria-label={gt`Other relations`}
          className="mt-3 space-y-1 text-sm text-muted-foreground"
        >
          {otherEdges.map((edge) => (
            <li key={`${edge.from}->${edge.to}:${edge.kind}`} className="break-all">
              <code>{edge.from}</code> → <code>{edge.to}</code> · {graphLabel(messages, edge.kind)}
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}
