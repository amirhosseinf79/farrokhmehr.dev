"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/gsap";
import type { Locale } from "@/i18n";
import type { Dict } from "@/content/site";

type Results = Dict["diagrams"]["ada"]["results"];
type Tone = "muted" | "ok" | "danger" | "accent";
type Stage = "idle" | "active" | "pass" | "fail";

type Call = {
  call: string;
  result: keyof Results;
  tone: Tone;
  /** pipeline stages this call runs through, in order (indexes into dict stages) */
  stages: number[];
  /** the stage that refuses the call, if any */
  failAt?: number;
};

// An agent session against the MCP endpoint: read, a save the AI review rejects,
// the fixed save that publishes, then an undo. Every write takes the same pipeline.
const SCRIPT: Call[] = [
  { call: "guide()", result: "guide", tone: "muted", stages: [0] },
  { call: 'find("idioms")', result: "find", tone: "muted", stages: [0] },
  { call: 'get("gaming.question-pack", "b1-idioms")', result: "get", tone: "muted", stages: [0] },
  { call: 'save(records, review: "server")', result: "rejected", tone: "danger", stages: [0, 1, 2, 3], failAt: 3 },
  { call: 'save(records, review: "server")', result: "published", tone: "ok", stages: [0, 1, 2, 3, 4] },
  { call: 'undo("chg_8f2c")', result: "undone", tone: "accent", stages: [0, 2, 4] },
];

type Row = { id: number; i: number; done: boolean };

const SEED = 3; // the reads are already on screen before the first write
const STAGE_MS = 420;
const IDLE: Stage[] = ["idle", "idle", "idle", "idle", "idle"];

const toneClass: Record<Tone, string> = {
  muted: "bg-line text-muted",
  ok: "bg-ok/10 text-ok",
  danger: "bg-danger/10 text-danger",
  accent: "bg-accent/10 text-accent",
};

const dotClass: Record<Stage, string> = {
  idle: "bg-line-strong",
  active: "bg-accent",
  pass: "bg-ok",
  fail: "bg-danger",
};

/**
 * ADA's editorial MCP server, told as a live agent session: each tool call is
 * appended to the transcript, and every call walks the same server-side pipeline
 * (token → validation → conflict check → review → publish) the admin panel uses.
 * Built in HTML rather than SVG so the text stays readable on phones.
 */
export function AdaDiagram({ dict }: { dict: Dict; locale: Locale }) {
  const d = dict.diagrams.ada;
  const root = useRef<HTMLDivElement>(null);
  const [rows, setRows] = useState<Row[]>(() =>
    SCRIPT.slice(0, SEED).map((_, i) => ({ id: -i - 1, i, done: true })),
  );
  const [stages, setStages] = useState<Stage[]>(IDLE);

  useEffect(() => {
    // reduced motion keeps the seeded frame: the reads, with the pipeline at rest
    if (prefersReducedMotion() || !root.current) return;

    let visible = false;
    let timers: ReturnType<typeof setTimeout>[] = [];
    let n = SEED;
    let id = 0;
    const later = (fn: () => void, ms: number) => timers.push(setTimeout(fn, ms));
    const stop = () => {
      timers.forEach(clearTimeout);
      timers = [];
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      stop();
      if (visible) later(step, 900);
    }, { threshold: 0.3 });
    io.observe(root.current);

    function step() {
      if (!visible) return;
      if (n >= SCRIPT.length) {
        // session over: clear the screen and start a new one
        n = 0;
        setRows([]);
        setStages(IDLE);
        later(step, 700);
        return;
      }
      const i = n++;
      const c = SCRIPT[i];
      const rowId = ++id;
      setRows((r) => [...r, { id: rowId, i, done: false }].slice(-6));
      setStages(IDLE);

      c.stages.forEach((s, k) => {
        later(() => setStages((st) => st.map((v, j) => (j === s ? "active" : v))), k * STAGE_MS);
        later(
          () => setStages((st) => st.map((v, j) => (j === s ? (s === c.failAt ? "fail" : "pass") : v))),
          k * STAGE_MS + STAGE_MS * 0.8,
        );
      });

      const end = c.stages.length * STAGE_MS + 150;
      later(() => setRows((r) => r.map((row) => (row.id === rowId ? { ...row, done: true } : row))), end);
      later(step, end + (c.tone === "muted" ? 900 : 1700));
    }

    return () => {
      stop();
      io.disconnect();
    };
  }, []);

  return (
    <div ref={root} className="flex h-full flex-col gap-4 p-5 md:gap-5 md:p-8" aria-hidden="true">
      {/* the client's view: one agent, one endpoint */}
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-bg px-4 py-3 md:px-5" dir="ltr">
        <span className="flex min-w-0 items-center gap-2 font-mono text-micro text-text">
          <span className="size-1.5 shrink-0 rounded-full bg-ok" />
          <span className="truncate">content-agent</span>
        </span>
        <span className="shrink-0 font-mono text-micro text-faint">POST /api/mcp/</span>
      </div>

      {/* the transcript: newest call at the bottom, older ones scroll away */}
      <div className="flex min-h-0 flex-1 flex-col rounded-2xl border border-line bg-bg">
        <p className="label border-b border-line px-4 py-3 md:px-5">{d.session}</p>
        <ul className="flex min-h-0 flex-1 flex-col justify-end overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_2.5rem)]">
          {rows.map((r) => {
            const c = SCRIPT[r.i];
            return (
              <li key={r.id} className="mcp-row flex flex-col items-start gap-1.5 border-t border-line px-4 py-2.5 first:border-t-0 md:px-5">
                <code dir="ltr" className="max-w-full truncate font-mono text-micro text-text">
                  <span className="text-accent">→ </span>
                  {c.call}
                </code>
                {r.done ? (
                  <span className={`inline-flex max-w-full items-center rounded-full px-2.5 py-0.5 text-micro ${toneClass[c.tone]}`}>
                    <span className="truncate">{d.results[c.result]}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2 text-micro text-faint">
                    <span className="size-1.5 animate-pulse rounded-full bg-accent" />
                    {d.running}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {/* the one write path every call goes through */}
      <div className="rounded-2xl border border-line bg-bg px-4 pb-3.5 pt-4 md:px-5">
        <ol className="relative grid grid-cols-5">
          <span className="absolute inset-x-[10%] top-[5px] h-px bg-line-strong" />
          {d.stages.map((label, s) => {
            const st = stages[s];
            return (
              <li key={label} className="relative flex flex-col items-center gap-2">
                <span className="relative grid size-[11px] place-items-center">
                  {st === "active" && <span className="absolute inset-0 animate-ping rounded-full bg-accent/60" />}
                  <span className={`relative size-[11px] rounded-full ring-4 ring-bg transition-colors duration-300 ${dotClass[st]}`} />
                </span>
                <span
                  className={`max-w-full truncate text-[0.6875rem] leading-none transition-colors duration-300 ${
                    st === "idle" ? "text-faint" : st === "fail" ? "text-danger" : st === "pass" ? "text-ok" : "text-accent"
                  }`}
                >
                  {label}
                </span>
              </li>
            );
          })}
        </ol>
        <p className="mt-3.5 border-t border-line pt-3 text-center text-micro text-muted">{d.path}</p>
      </div>
    </div>
  );
}
