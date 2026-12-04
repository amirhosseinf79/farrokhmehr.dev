"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { digits, type Locale } from "@/i18n";
import type { Dict } from "@/content/site";
import { Lock } from "@/components/ui/Icons";

type Entry = { id: number; label: string; kind: "xp" | "credits"; delta: number };

const PLAN: Omit<Entry, "id" | "label">[] = [
  { kind: "xp", delta: 20 },
  { kind: "credits", delta: -5 },
  { kind: "credits", delta: 10 },
  { kind: "credits", delta: -15 },
];

/**
 * A ledger that writes one row at a time. Each row is locked while it is written
 * (the row lock in the database), then the matching balance moves. XP and spendable
 * credits are separate columns, so one can never be spent as the other.
 * Built in HTML rather than SVG so the text stays readable on phones.
 */
export function AdaDiagram({ dict, locale }: { dict: Dict; locale: Locale }) {
  const d = dict.diagrams.ada;
  const root = useRef<HTMLDivElement>(null);
  const xpEl = useRef<HTMLSpanElement>(null);
  const crEl = useRef<HTMLSpanElement>(null);
  const totals = useRef({ xp: 1240, credits: 40 });
  const [rows, setRows] = useState<Entry[]>(() =>
    PLAN.slice(0, 3).map((p, i) => ({ ...p, id: -i - 1, label: d.rows[i] })).reverse(),
  );
  const [writing, setWriting] = useState<number | null>(null);
  const n = useRef(0);

  const fmt = (v: number) => digits(Math.round(v).toLocaleString("en-US"), locale);

  useEffect(() => {
    if (xpEl.current) xpEl.current.textContent = fmt(totals.current.xp);
    if (crEl.current) crEl.current.textContent = fmt(totals.current.credits);
    if (prefersReducedMotion() || !root.current) return;

    let visible = false;
    let timer: ReturnType<typeof setTimeout>;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      clearTimeout(timer);
      if (visible) timer = setTimeout(step, 900);
    }, { threshold: 0.3 });
    io.observe(root.current);

    function step() {
      if (!visible) return;
      const i = n.current++ % PLAN.length;
      const entry: Entry = { ...PLAN[i], id: n.current, label: d.rows[i] };
      setRows((r) => [entry, ...r].slice(0, 4));
      setWriting(entry.id);
      // commit after the lock is held for a beat, then animate the balance
      timer = setTimeout(() => {
        setWriting(null);
        const key = entry.kind;
        const from = totals.current[key];
        totals.current[key] = from + entry.delta;
        const el = key === "xp" ? xpEl.current : crEl.current;
        const o = { v: from };
        gsap.to(o, {
          v: totals.current[key],
          duration: 0.9,
          ease: "expo.out",
          onUpdate: () => el && (el.textContent = fmt(o.v)),
        });
        gsap.fromTo(el?.parentElement ?? {}, { scale: 1.04 }, { scale: 1, duration: 0.8, ease: "expo.out" });
        timer = setTimeout(step, 1500);
      }, 900);
    }

    return () => {
      clearTimeout(timer);
      io.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  return (
    <div ref={root} className="flex h-full flex-col gap-4 p-5 md:gap-5 md:p-8" aria-hidden="true">
      <div className="grid grid-cols-2 gap-3 md:gap-4">
        {(["xp", "credits"] as const).map((k) => (
          <div key={k} className="rounded-2xl border border-line bg-bg p-4 md:p-5">
            <p className="label">{k === "xp" ? d.xp : d.credits}</p>
            <p className="mt-2 origin-[0%_50%] text-[clamp(1.5rem,1.1rem+1.6vw,2.25rem)] font-semibold leading-none tabular-nums tracking-tight text-text rtl:origin-[100%_50%]">
              <span ref={k === "xp" ? xpEl : crEl} />
            </p>
          </div>
        ))}
      </div>

      <div className="flex min-h-0 flex-1 flex-col rounded-2xl border border-line bg-bg">
        <p className="label border-b border-line px-4 py-3 md:px-5">{d.ledger}</p>
        <ul className="flex-1 overflow-hidden">
          {rows.map((r) => {
            const locked = writing === r.id;
            const positive = r.delta > 0;
            return (
              <li key={r.id} className="ledger-row flex items-center gap-3 border-b border-line px-4 py-3 last:border-b-0 md:px-5">
                <span className={`grid size-7 shrink-0 place-items-center rounded-full transition-colors duration-300 ${locked ? "bg-accent text-accent-ink" : "bg-line text-faint"}`}>
                  <Lock width={14} height={14} />
                </span>
                <span className="min-w-0 flex-1 truncate text-small text-text">
                  {r.label}
                  {locked && <span className="ms-2 text-micro text-accent">{d.lock}</span>}
                </span>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 font-mono text-micro tabular-nums ${
                    positive ? "bg-ok/10 text-ok" : "bg-danger/10 text-danger"
                  }`}
                  dir="ltr"
                >
                  {positive ? "+" : "−"}
                  {digits(Math.abs(r.delta), locale)} {r.kind === "xp" ? d.xp : d.credits}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
