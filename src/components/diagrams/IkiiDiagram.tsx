"use client";

import { type ReactNode, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import type { Dict } from "@/content/site";
import { useDiagram } from "./useDiagram";

const OWNER = 100;
const TWIN = 280;
const FRIEND = 460;
const Y = 208; // the line everybody stands on
const ORBIT = 68;

/** Memories around the twin. Hollow ones are private; the last is learned during the story. */
const MEMORIES = [
  { angle: -128, open: false },
  { angle: -78, open: true },
  { angle: -28, open: false },
  { angle: 32, open: false },
  { angle: 84, open: true },
  { angle: 136, open: false },
].map((m) => ({ ...m, ...onOrbit(m.angle) }));
const LEARNED = onOrbit(180);

function onOrbit(angle: number) {
  const a = (angle * Math.PI) / 180;
  return { x: Math.round(TWIN + ORBIT * Math.cos(a)), y: Math.round(Y + ORBIT * Math.sin(a)) };
}

/**
 * What ikii is, told as a short story on a 560 × 420 artboard. The owner tells their twin
 * something and it becomes a memory. While the owner sleeps a friend asks, and the twin
 * answers with the memories it may share. Before it promises anything, it wakes the owner for a yes.
 * The markup is the middle scene, which is also what reduced motion shows.
 */
export function IkiiDiagram({ dict, rtl }: { dict: Dict; rtl: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const d = dict.diagrams.ikii;
  const fa = rtl ? { direction: "rtl" as const } : undefined;

  useDiagram(ref, (q, loop) => {
    if (prefersReducedMotion()) {
      gsap.set(q("[data-lids=owner]"), { scaleY: 0.12, transformOrigin: "50% 50%" });
      return;
    }
    const [packet] = q("[data-packet]");
    const [learned] = q("[data-learned]");
    const [button] = q("[data-yes]");
    const [tick] = q("[data-tick]");
    const eyes = (who: string) => q(`[data-eyes=${who}]`);
    const lids = (who: string) => q(`[data-lids=${who}]`);
    const hidden = q("[data-private]");
    const shared = q("[data-shared]");

    gsap.set([...q("[data-say]"), ...q("[data-caption]"), ...q("[data-step]"), ...shared, packet, learned, tick], { opacity: 0 });
    gsap.set(hidden, { opacity: 1 });
    gsap.set([learned, button, ...q("[data-lids]")], { transformOrigin: "50% 50%" });
    gsap.set(q("[data-lids]"), { scaleY: 1 });

    const say = (id: string, pos?: gsap.Position) =>
      loop.fromTo(q(`[data-say=${id}]`), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, ease: "expo.out", immediateRender: false }, pos);
    const hush = (ids: string[], pos?: gsap.Position) =>
      loop.to(ids.flatMap((id) => q(`[data-say=${id}]`)), { opacity: 0, duration: 0.3 }, pos);
    const look = (who: string, x: number, pos: gsap.Position = "<") => loop.to(eyes(who), { x, duration: 0.45, ease: "power3.out" }, pos);
    const lid = (who: string, open: boolean, pos: gsap.Position = "<") => loop.to(lids(who), { scaleY: open ? 1 : 0.12, duration: open ? 0.25 : 0.4 }, pos);
    const scene = (i: number, pos?: gsap.Position) => {
      loop.to([...q("[data-caption]"), ...q("[data-step]")], { opacity: 0, duration: 0.25 }, pos);
      loop.to([...q(`[data-caption="${i}"]`), ...q(`[data-step="${i}"]`)], { opacity: 1, duration: 0.4 });
    };
    const send = (from: number, to: number, pos?: gsap.Position) =>
      loop
        .set(packet, { opacity: 1, attr: { cx: from, cy: Y } }, pos)
        .to(packet, { attr: { cx: to }, duration: 0.6, ease: "power2.inOut" })
        .set(packet, { opacity: 0 });

    // 1. the owner says something, and it becomes a memory
    scene(0, 0);
    look("owner", 7);
    look("twin", -7);
    say("tell", "<");
    send(OWNER + 42, LEARNED.x, "+=0.9");
    loop.fromTo(learned, { opacity: 1, scale: 0 }, { opacity: 1, scale: 1, duration: 0.7, ease: "back.out(3)", immediateRender: false });
    hush(["tell"], "+=0.8");

    // 2. the owner sleeps; a friend asks, and only what may be shared lights up
    scene(1);
    look("owner", 0);
    lid("owner", false);
    say("ask");
    send(FRIEND - 38, TWIN + ORBIT, "+=0.6");
    look("twin", 7, "<");
    loop.to(hidden, { opacity: 0.25, duration: 0.4 }).to(shared, { opacity: 1, duration: 0.4 }, "<");
    say("answer", "+=0.35");
    loop.to({}, { duration: 1.9 });

    // 3. nothing is promised before the owner's yes
    hush(["ask", "answer"]);
    loop.to(hidden, { opacity: 1, duration: 0.4 }, "<").to(shared, { opacity: 0, duration: 0.4 }, "<");
    scene(2, "<");
    look("twin", -7);
    send(TWIN - ORBIT, OWNER + 42);
    lid("owner", true);
    look("owner", 7);
    say("card", "<");
    loop
      .to(button, { scale: 0.9, duration: 0.15 }, "+=1.2")
      .to(button, { scale: 1, duration: 0.3, ease: "back.out(3)" })
      .to(q("[data-yes-label]"), { opacity: 0, duration: 0.15 }, "<")
      .to(tick, { opacity: 1, duration: 0.2 }, "<");
    hush(["card"], "+=0.6");
    look("twin", 7);
    send(TWIN + ORBIT, FRIEND - 38, "<");
    say("done", "-=0.3");
    loop.to(lids("friend"), { scaleY: 0.12, duration: 0.12, repeat: 1, yoyo: true }, "+=0.4");
    loop.to({}, { duration: 1.8 });

    // back to the beginning
    hush(["done"]);
    look("twin", 0);
    look("owner", 0);
    loop.to([learned, ...q('[data-caption="2"]'), ...q('[data-step="2"]')], { opacity: 0, duration: 0.3 }, "<");
    loop.set(tick, { opacity: 0 }).set(q("[data-yes-label]"), { opacity: 1 });
  });

  return (
    <svg ref={ref} viewBox="0 0 560 420" className="diagram block h-auto w-full" role="img" aria-label={d.captions.join(". ")}>
      <g className="fill-none stroke-line-strong" strokeWidth="1.25">
        <path data-draw d={`M${OWNER + 42} ${Y} L ${TWIN - ORBIT - 8} ${Y}`} />
        <path data-draw d={`M${TWIN + ORBIT + 8} ${Y} L ${FRIEND - 38} ${Y}`} />
      </g>

      {/* the twin's mind */}
      <g data-pop>
        <circle cx={TWIN} cy={Y} r={ORBIT} className="fill-none stroke-line-strong" strokeDasharray="2 6" strokeLinecap="round" />
        {MEMORIES.map((m) =>
          m.open ? (
            <g key={m.angle}>
              <circle data-shared cx={m.x} cy={m.y} r="12" className="fill-accent/25" />
              <circle cx={m.x} cy={m.y} r="6" className="fill-accent" />
            </g>
          ) : (
            <g key={m.angle} data-private opacity="0.25">
              <circle cx={m.x} cy={m.y} r="6" className="fill-bg-elev stroke-muted" strokeWidth="1.5" />
            </g>
          ),
        )}
        <g data-learned>
          <circle data-shared cx={LEARNED.x} cy={LEARNED.y} r="12" className="fill-accent/25" />
          <circle cx={LEARNED.x} cy={LEARNED.y} r="6" className="fill-accent" />
        </g>
      </g>

      <Face id="owner" x={OWNER} r={36} name={d.names[0]} fa={fa} />
      <Face id="twin" x={TWIN} r={36} name={d.names[1]} fa={fa} accent />
      <Face id="friend" x={FRIEND} r={32} name={d.names[2]} fa={fa} />

      <Bubble id="tell" x={OWNER} bottom={Y - 54} lines={d.tell} fa={fa} hidden />
      <Bubble id="ask" x={FRIEND} bottom={Y - 50} lines={d.ask} fa={fa} />
      <Bubble id="answer" x={TWIN} bottom={Y - 96} lines={d.answer} fa={fa} accent />
      <Bubble id="done" x={TWIN} bottom={Y - 96} lines={d.done} fa={fa} accent hidden />
      <Bubble id="card" x={OWNER} bottom={Y - 54} lines={d.card} fa={fa} extra={40} hidden>
        <g data-yes>
          <rect x={OWNER - 32} y={Y - 98} width="64" height="30" rx="15" className="fill-accent" />
          <text data-yes-label x={OWNER} y={Y - 78} textAnchor="middle" style={fa} className="fill-accent-ink text-[14px] font-semibold">
            {d.yes}
          </text>
          <path data-tick d={`M${OWNER - 7} ${Y - 83} l5 5 9-10`} opacity="0" className="fill-none stroke-accent-ink" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Bubble>

      {/* which part of the story this is */}
      {d.captions.map((caption, i) => (
        <g key={caption}>
          <text data-caption={i} x={TWIN} y={Y + 142} textAnchor="middle" style={fa} opacity={i === 1 ? 1 : 0} className="fill-text text-[15px] font-medium">
            {caption}
          </text>
          <circle cx={TWIN + (i - 1) * (rtl ? -16 : 16)} cy={Y + 166} r="3" className="fill-line-strong" />
          <circle data-step={i} cx={TWIN + (i - 1) * (rtl ? -16 : 16)} cy={Y + 166} r="3" opacity={i === 1 ? 1 : 0} className="fill-accent" />
        </g>
      ))}

      <circle data-packet cx={OWNER} cy={Y} r="6" opacity="0" className="fill-accent" />
    </svg>
  );
}

type Fa = { direction: "rtl" } | undefined;

/** Somebody: a ball with two eyes. The twin has the owner's face, in the accent colour. */
function Face({ id, x, r, name, fa, accent }: { id: string; x: number; r: number; name: string; fa: Fa; accent?: boolean }) {
  return (
    <g data-pop>
      <circle cx={x} cy={Y} r={r} className={accent ? "fill-accent stroke-accent" : "fill-bg stroke-muted"} strokeWidth="1.5" />
      <g data-eyes={id}>
        <g data-lids={id}>
          {[-0.32, 0.32].map((side) => (
            <ellipse key={side} cx={x + side * r} cy={Y} rx={r * 0.1} ry={r * 0.2} className={accent ? "fill-accent-ink" : "fill-text"} />
          ))}
        </g>
      </g>
      <text x={x} y={Y + ORBIT + 32} textAnchor="middle" style={fa} className={`text-[13px] ${accent ? "fill-accent" : "fill-muted"}`}>
        {name}
      </text>
    </g>
  );
}

/** A speech bubble that stands on `bottom`, wide enough for its longest line and kept inside the artboard. */
function Bubble({ id, x, bottom, lines, fa, accent, hidden, extra = 0, children }: {
  id: string;
  x: number;
  bottom: number;
  lines: string[];
  fa: Fa;
  accent?: boolean;
  hidden?: boolean;
  extra?: number;
  children?: ReactNode;
}) {
  // half-spaces take no room in Persian
  const longest = Math.max(...lines.map((l) => l.replace(/\u200c/g, "").length));
  const w = longest * (fa ? 7.4 : 7.2) + 32;
  const h = lines.length * 22 + 18 + extra;
  const left = Math.min(Math.max(x - w / 2, 10), 550 - w);
  const top = bottom - h;
  const tone = accent ? "fill-bg-elev stroke-accent" : "fill-bg stroke-line-strong";
  return (
    <g data-say={id} opacity={hidden ? 0 : 1}>
      <rect x={left} y={top} width={w} height={h} rx="14" className={tone} strokeWidth="1.25" />
      <path d={`M${x - 7} ${bottom - 1} L ${x} ${bottom + 7} L ${x + 7} ${bottom - 1}`} className={tone} strokeWidth="1.25" strokeLinejoin="round" />
      {lines.map((line, i) => (
        <text key={line} x={children ? x : left + w / 2} y={top + 25 + i * 22} textAnchor="middle" style={fa} className="fill-text text-[15px]">
          {line}
        </text>
      ))}
      {children}
    </g>
  );
}
