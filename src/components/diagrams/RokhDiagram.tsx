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
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const toPath = (pts: (readonly [number, number])[]) =>
  pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join(" ");

/**
 * Geometry for one frame. `s` holds N values at rest, or N + 1 while a new value slides in;
 * `t` (0 → 1) is how far that slide has gone. Everything (line, head dot, label) comes from the
 * same t, so the line always ends exactly at the dot, which sits on the right edge and glides
 * from the old price to the new one.
 */
function frame(s: number[], t: number) {
  const n = s.length;
  const incoming = n > N;
  const tt = incoming ? t : 0;
  const pts = s.map((v, i) => [X0 + (i - tt) * DX, toY(v)] as const);
  const k = incoming ? n - 2 : n - 1; // last point at or left of the right edge
  const value = incoming ? lerp(s[n - 2], s[n - 1], tt) : s[n - 1];
  const head = [X1, toY(value)] as const;

  const visible = pts.filter(([x]) => x < X1 - 0.01);
  visible.push(head);
  const line = toPath(visible);
  const area = `${line} L ${X1} ${Y1} L ${visible[0][0].toFixed(2)} ${Y1} Z`;
  // The highlighted tail: the last DX of the line, ending at the head.
  const tail = toPath([[X1 - DX, lerp(pts[k - 1][1], pts[k][1], tt)], pts[k], head]);
  return { line, area, tail, head, value };
}

const labelTransform = (y: number) => `translate(${X1 - 64} ${Math.max(Y0 - 4, y - 34).toFixed(2)})`;

export function RokhDiagram({ dict, rtl = false }: { dict: Dict; rtl?: boolean }) {
  const fa = rtl ? { direction: "rtl" as const } : undefined;
  const ref = useRef<SVGSVGElement>(null);
  const areaRef = useRef<SVGPathElement>(null);
  const lineRef = useRef<SVGPathElement>(null);
  const tailRef = useRef<SVGPathElement>(null);
  const haloRef = useRef<SVGCircleElement>(null);
  const rippleRef = useRef<SVGCircleElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);
  const labelRef = useRef<SVGGElement>(null);
  const labelBgRef = useRef<SVGRectElement>(null);
  const labelTextRef = useRef<SVGTextElement>(null);
  const rand = useRef(seeded(42));
  const d = dict.diagrams.rokh;

  // The first frame is rendered by React (so it exists without JS); after that the chart is
  // drawn straight to the DOM every animation frame, and these props never change again.
  const [initial] = useState(() => {
    const r = seeded(7);
    const s = [0.45];
    for (let i = 1; i < N; i++) s.push(nextPrice(s[i - 1], r));
    return { series: s, f: frame(s, 0), up: s[N - 1] >= s[N - 2] };
  });
  const series = useRef(initial.series);
  const [last, setLast] = useState(initial.series[N - 1]);
  const [book, setBook] = useState<number[]>(() => [0.55, 0.8, 0.4, 0.65, 0.7, 0.5, 0.9, 0.35]);
  const live = useRef(false);

  // The socket pill hugs its label: a rough guess for the first paint, then the real width
  // once the font has loaded (the label's length differs per language).
  const chipTextRef = useRef<SVGTextElement>(null);
  const [chipW, setChipW] = useState(() => Math.round(d.socket.length * 7.4) + 46);
  useEffect(() => {
    let alive = true;
    const measure = () => {
      const w = chipTextRef.current?.getComputedTextLength();
      if (alive && w) setChipW(Math.ceil(w) + 46);
    };
    measure();
    document.fonts?.ready.then(measure);
    return () => {
      alive = false;
    };
  }, [d.socket]);

  useDiagram(ref, (_q, loop) => {
    // The loop only flips a flag; the stream below reads it, so it also pauses off-screen.
    loop.call(() => (live.current = true)).to({}, { duration: 1 });
    loop.eventCallback("onRepeat", () => (live.current = true));
  });

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const draw = (t: number) => {
      const f = frame(series.current, t);
      areaRef.current?.setAttribute("d", f.area);
      lineRef.current?.setAttribute("d", f.line);
      tailRef.current?.setAttribute("d", f.tail);
      const cy = f.head[1].toFixed(2);
      haloRef.current?.setAttribute("cy", cy);
      rippleRef.current?.setAttribute("cy", cy);
      dotRef.current?.setAttribute("cy", cy);
      labelRef.current?.setAttribute("transform", labelTransform(f.head[1]));
      const text = labelTextRef.current?.firstChild;
      if (text) text.nodeValue = (f.value * 100).toFixed(1);
    };

    let visible = false;
    let tween: gsap.core.Tween | null = null;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    if (ref.current) io.observe(ref.current);

    const id = setInterval(() => {
      if (!visible || !live.current) return;
      tween?.progress(1); // never stack two slides

      const s = series.current;
      const next = nextPrice(s[s.length - 1], rand.current);
      const up = next >= s[s.length - 1];
      series.current = [...s, next];

      labelBgRef.current?.classList.toggle("fill-ok", up);
      labelBgRef.current?.classList.toggle("fill-danger", !up);
      if (rippleRef.current) {
        gsap.fromTo(
          rippleRef.current,
          { attr: { r: 5 }, opacity: 0.45 },
          { attr: { r: 18 }, opacity: 0, duration: 1, ease: "power2.out" },
        );
      }

      const p = { t: 0 };
      tween = gsap.to(p, {
        t: 1,
        duration: 0.9,
        ease: "sine.inOut",
        onUpdate: () => draw(p.t),
        onComplete: () => {
          // Drop the point that scrolled off; frame(N, 0) is identical to frame(N + 1, 1).
          series.current = series.current.slice(1);
          draw(0);
          tween = null;
        },
      });

      setLast(next);
      setBook((b) => b.map((v) => Math.min(1, Math.max(0.15, v + (rand.current() - 0.5) * 0.35))));
    }, 1100);

    return () => {
      clearInterval(id);
      tween?.kill();
      io.disconnect();
    };
  }, []);

  const { f } = initial;

  return (
    <svg ref={ref} viewBox="0 0 560 420" className="diagram block h-auto w-full" role="img" aria-label={`${d.socket}. ${d.last}.`}>
      <defs>
        <linearGradient id="rokh-area" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" className="[stop-color:var(--accent)]" stopOpacity="0.22" />
          <stop offset="1" className="[stop-color:var(--accent)]" stopOpacity="0" />
        </linearGradient>
        <clipPath id="rokh-clip">
          <rect x={X0} y={Y0 - 20} width={X1 - X0 + 20} height={Y1 - Y0 + 40} />
        </clipPath>
      </defs>

      {/* socket chip */}
      <g data-pop>
        <rect x="16" y="16" width={chipW} height="30" rx="15" className="fill-bg stroke-line-strong" />
        <circle cx="32" cy="31" r="4" className="fill-ok">
          <animate attributeName="opacity" values="1;0.3;1" dur="1.6s" repeatCount="indefinite" />
        </circle>
        {/* Text always begins at x=46 (after the dot); in RTL its "end" is its left edge. */}
        <text ref={chipTextRef} x="46" y="35.5" style={fa} textAnchor={rtl ? "end" : "start"} className="fill-text font-mono text-[12px]">{d.socket}</text>
      </g>

      {/* grid */}
      <g className="stroke-line" strokeWidth="1">
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1={X0} x2={X1} y1={Y0 + (i * (Y1 - Y0)) / 4} y2={Y0 + (i * (Y1 - Y0)) / 4} />
        ))}
      </g>

      {/* price line: drawn imperatively after mount, see draw() */}
      <g clipPath="url(#rokh-clip)">
        <path ref={areaRef} d={f.area} fill="url(#rokh-area)" />
        <path ref={lineRef} data-draw d={f.line} className="fill-none stroke-text" strokeOpacity="0.55" strokeWidth="1.5" strokeLinejoin="round" />
        <path ref={tailRef} d={f.tail} className="fill-none stroke-accent" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <circle ref={rippleRef} cx={X1} cy={f.head[1]} r="5" className="fill-none stroke-accent" strokeWidth="1.5" opacity="0" />
      <circle ref={haloRef} cx={X1} cy={f.head[1]} r="9" className="fill-accent" opacity="0.2" />
      <circle ref={dotRef} cx={X1} cy={f.head[1]} r="4" className="fill-accent" />
      <g ref={labelRef} transform={labelTransform(f.head[1])}>
        <rect ref={labelBgRef} width="58" height="22" rx="6" className={initial.up ? "fill-ok" : "fill-danger"} style={{ transition: "fill .3s" }} />
        <text ref={labelTextRef} x="29" y="15" textAnchor="middle" className="fill-bg font-mono text-[11px] font-semibold">
          {(f.value * 100).toFixed(1)}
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
                {(last * 100 + (ask ? (4 - i) * 0.1 : -(i - 3) * 0.1)).toFixed(1)}
              </text>
            </g>
          );
        })}
        <line x1="404" x2="544" y1="241" y2="241" className="stroke-line-strong" strokeDasharray="3 4" />
      </g>
    </svg>
  );
}
