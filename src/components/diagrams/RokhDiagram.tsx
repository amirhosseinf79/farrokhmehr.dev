"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import type { Dict } from "@/content/site";
import { useDiagram } from "./useDiagram";

// 560 × 420 artboard: a price line that streams in on the left, an order book on the right.
const N = 30;
const X0 = 16;
const X1 = 380;
const Y0 = 76;
const Y1 = 372;
const DX = (X1 - X0) / (N - 1);

function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

function nextPrice(prev: number, r: () => number) {
  const p = prev + (r() - 0.48) * 0.09;
  return Math.min(0.92, Math.max(0.08, p));
}

const toY = (v: number) => Y1 - v * (Y1 - Y0);

export function RokhDiagram({ dict, rtl = false }: { dict: Dict; rtl?: boolean }) {
  const fa = rtl ? { direction: "rtl" as const } : undefined;
  const ref = useRef<SVGSVGElement>(null);
  const shift = useRef<SVGGElement>(null);
  const rand = useRef(seeded(42));
  const d = dict.diagrams.rokh;
  const [series, setSeries] = useState<number[]>(() => {
    const r = seeded(7);
    const s = [0.45];
    for (let i = 1; i < N; i++) s.push(nextPrice(s[i - 1], r));
    return s;
  });
  const [book, setBook] = useState<number[]>(() => [0.55, 0.8, 0.4, 0.65, 0.7, 0.5, 0.9, 0.35]);
  const live = useRef(false);

  useDiagram(ref, (_q, loop) => {
    // The loop only flips a flag; the stream below reads it, so it also pauses off-screen.
    loop.call(() => (live.current = true)).to({}, { duration: 1 });
    loop.eventCallback("onRepeat", () => (live.current = true));
  });

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let visible = false;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    if (ref.current) io.observe(ref.current);
    const id = setInterval(() => {
      if (!visible || !live.current || !shift.current) return;
      // Slide the line one step left, then swap in the new data at rest:
      // the chart never re-lays out, only the newest point is new.
      gsap.fromTo(
        shift.current,
        { x: 0 },
        {
          x: -DX,
          duration: 0.7,
          ease: "power2.inOut",
          onComplete: () => {
            setSeries((s) => [...s.slice(1), nextPrice(s[s.length - 1], rand.current)]);
            gsap.set(shift.current, { x: 0 });
          },
        },
      );
      setBook((b) => b.map((v) => Math.min(1, Math.max(0.15, v + (rand.current() - 0.5) * 0.35))));
    }, 1100);
    return () => {
      clearInterval(id);
      io.disconnect();
    };
  }, []);

  const pts = series.map((v, i) => [X0 + i * DX, toY(v)] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const area = `${line} L ${X1} ${Y1} L ${X0} ${Y1} Z`;
  const [lx, ly] = pts[pts.length - 1];
  const [px, py] = pts[pts.length - 2];
  const up = series[N - 1] >= series[N - 2];

  return (
    <svg ref={ref} viewBox="0 0 560 420" className="diagram block h-auto w-full" role="img" aria-label={`${d.socket}. ${d.last}.`}>
      <defs>
        <linearGradient id="rokh-area" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" className="[stop-color:var(--accent)]" stopOpacity="0.22" />
          <stop offset="1" className="[stop-color:var(--accent)]" stopOpacity="0" />
        </linearGradient>
        <clipPath id="rokh-clip">
          <rect x={X0} y={Y0 - 20} width={X1 - X0} height={Y1 - Y0 + 40} />
        </clipPath>
      </defs>

      {/* socket chip */}
      <g data-pop>
        <rect x="16" y="16" width="176" height="30" rx="15" className="fill-bg stroke-line-strong" />
        <circle cx={rtl ? 30 : 34} cy="31" r="4" className="fill-ok">
          <animate attributeName="opacity" values="1;0.3;1" dur="1.6s" repeatCount="indefinite" />
        </circle>
        <text x={rtl ? 180 : 48} y="35.5" style={fa} className="fill-text font-mono text-[12px]">{d.socket}</text>
      </g>

      {/* grid */}
      <g className="stroke-line" strokeWidth="1">
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1={X0} x2={X1} y1={Y0 + (i * (Y1 - Y0)) / 4} y2={Y0 + (i * (Y1 - Y0)) / 4} />
        ))}
      </g>

      {/* price line */}
      <g clipPath="url(#rokh-clip)">
        <g ref={shift}>
          <path d={area} fill="url(#rokh-area)" />
          <path data-draw d={line} className="fill-none stroke-text" strokeOpacity="0.55" strokeWidth="1.5" strokeLinejoin="round" />
          <path d={`M${px} ${py} L${lx} ${ly}`} className="fill-none stroke-accent" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      </g>
      <circle cx={lx} cy={ly} r="9" className="fill-accent" opacity="0.2" />
      <circle cx={lx} cy={ly} r="4" className="fill-accent" />
      <g transform={`translate(${lx - 64} ${Math.max(Y0 - 4, ly - 34)})`}>
        <rect width="58" height="22" rx="6" className={up ? "fill-ok" : "fill-danger"} />
        <text x="29" y="15" textAnchor="middle" className="fill-bg font-mono text-[11px] font-semibold">
          {(series[N - 1] * 100).toFixed(1)}
        </text>
      </g>
      <text data-pop x={rtl ? X1 : X0} y="404" style={fa} className="fill-muted text-[12px]">{rtl ? d.last : `↳ ${d.last}`}</text>

      {/* order book */}
      <g data-pop>
        <text x={rtl ? 544 : 404} y="84" style={fa} className="fill-muted text-[12px]">{d.book}</text>
        {book.map((v, i) => {
          const ask = i < 4;
          const y = 100 + i * 34 + (ask ? 0 : 12);
          const w = 140 * v;
          return (
            <g key={i}>
              <rect x={544 - w} y={y} width={w} height="24" rx="4" className={ask ? "fill-danger/20" : "fill-ok/20"} style={{ transition: "x .6s cubic-bezier(.16,1,.3,1), width .6s cubic-bezier(.16,1,.3,1)" }} />
              <text x="410" y={y + 16} className={`font-mono text-[11px] ${ask ? "fill-danger" : "fill-ok"}`}>
                {(series[N - 1] * 100 + (ask ? (4 - i) * 0.1 : -(i - 3) * 0.1)).toFixed(1)}
              </text>
            </g>
          );
        })}
        <line x1="404" x2="544" y1="241" y2="241" className="stroke-line-strong" strokeDasharray="3 4" />
      </g>
    </svg>
  );
}
