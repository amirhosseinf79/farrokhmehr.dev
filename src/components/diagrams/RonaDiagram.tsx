"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import type { Dict } from "@/content/site";
import { useDiagram } from "./useDiagram";
import { StateBox, layer } from "./StateBox";

/**
 * Transactional outbox, told as a short story on a 560 × 420 artboard:
 * the order, the stock reservation and the outbox message commit together;
 * the message travels to RabbitMQ and a Celery worker; the worker crashes;
 * the broker delivers it again and the SMS goes out. Nothing is lost.
 */
export function RonaDiagram({ dict, rtl }: { dict: Dict; rtl: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const d = dict.diagrams.rona;
  const rows = [d.order, d.stock, d.outbox];
  const fa = rtl ? { direction: "rtl" as const } : undefined;

  useDiagram(ref, (q, loop) => {
    const [packet] = q("[data-packet]");
    const checks = q("[data-check]");
    const [crash] = q("[data-crash]");
    const [retry] = q("[data-retry]");
    const [smsLabel] = q("[data-sms-label]");
    gsap.set([packet, crash, retry], { opacity: 0 });
    gsap.set(checks, { scale: 0, transformOrigin: "50% 50%" });
    gsap.set(smsLabel, { opacity: 0.4 });

    const show = (sel: string, pos?: gsap.Position, duration = 0.25) => loop.to(q(sel), { opacity: 1, duration }, pos);
    const hide = (sel: string, pos?: gsap.Position, duration = 0.35) => loop.to(q(sel), { opacity: 0, duration }, pos);
    // Packets only travel along connectors; a box lights up while it holds the message.
    const travel = (from: { cx: number; cy: number }, to: { cx: number; cy: number }, d = 0.45) =>
      gsap
        .timeline()
        .set(packet, { opacity: 1, attr: from })
        .to(packet, { attr: to, duration: d, ease: "power2.inOut" })
        .set(packet, { opacity: 0 });

    loop.to(checks, { scale: 1, duration: 0.45, stagger: 0.12, ease: "back.out(2)" });
    loop.add(travel({ cx: 220, cy: 282 }, { cx: 272, cy: 282 }), "+=0.2");
    show(layer("queue", "busy"));
    loop.add(travel({ cx: 382, cy: 282 }, { cx: 420, cy: 282 }, 0.35), "+=0.35");
    hide(layer("queue", "busy"), "<");
    show(layer("worker", "busy"));
    // the worker dies mid-task: the message was never acknowledged
    show(layer("worker", "fail"), "+=0.45", 0.2);
    loop.to(crash, { opacity: 1, duration: 0.2 }, "<");
    // so the broker hands it out again
    loop.add(travel({ cx: 420, cy: 282 }, { cx: 382, cy: 282 }, 0.35), "+=0.6");
    hide(layer("worker", "fail"), "<");
    hide(layer("worker", "busy"), "<");
    loop.to(crash, { opacity: 0, duration: 0.2 }, "<");
    show(layer("queue", "busy"));
    loop.to(retry, { opacity: 1, duration: 0.3 }, "<");
    loop.add(travel({ cx: 382, cy: 282 }, { cx: 420, cy: 282 }, 0.35), "+=0.5");
    hide(layer("queue", "busy"), "<");
    show(layer("worker", "busy"));
    // this time it succeeds
    loop.add(travel({ cx: 482, cy: 256 }, { cx: 482, cy: 172 }, 0.45), "+=0.45");
    hide(layer("worker", "busy"), "<");
    show(layer("sms", "ok"), undefined, 0.3);
    loop.to(smsLabel, { opacity: 1, duration: 0.3 }, "<");
    loop.to({}, { duration: 1.6 });
    // reset
    loop.to(checks, { scale: 0, duration: 0.3 });
    loop.to(retry, { opacity: 0, duration: 0.3 }, "<");
    loop.to(smsLabel, { opacity: 0.4, duration: 0.3 }, "<");
    hide(layer("sms", "ok"), "<", 0.3);
  });

  return (
    <svg ref={ref} viewBox="0 0 560 420" className="diagram block h-auto w-full" role="img" aria-label={`${d.tx}: ${rows.join(", ")} → ${d.queue} → ${d.worker} → ${d.sms}`}>
      {/* transaction boundary */}
      <g data-pop>
        <rect x="16" y="90" width="220" height="244" rx="18" className="fill-none stroke-accent" strokeDasharray="5 6" strokeWidth="1.25" />
        <text x={rtl ? 220 : 32} y="122" style={fa} className="fill-accent text-[13px] font-medium">
          {d.tx}
        </text>
      </g>
      {rows.map((label, i) => {
        const y = 140 + i * 62;
        const outbox = i === 2;
        const cx = rtl ? 198 : 54; // the check sits at the reading-start edge
        return (
          <g key={label} data-pop>
            <rect x="32" y={y} width="188" height="44" rx="10" className={outbox ? "fill-accent-soft stroke-accent" : "fill-bg stroke-line-strong"} strokeWidth="1" />
            <circle cx={cx} cy={y + 22} r="9" className="fill-line" />
            <g data-check>
              <circle cx={cx} cy={y + 22} r="9" className="fill-ok" />
              <path d={`M${cx - 4.5} ${y + 22} l3 3 6-6`} className="fill-none stroke-bg" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </g>
            <text x={rtl ? 178 : 74} y={y + 27} style={fa} className="fill-text text-[13px]">
              {label}
            </text>
          </g>
        );
      })}

      {/* pipeline */}
      <g className="fill-none stroke-line-strong" strokeWidth="1.25">
        <path data-draw d="M220 282 L 272 282" />
        <path data-draw d="M382 282 L 420 282" />
        <path data-draw d="M482 256 L 482 172" />
      </g>

      <g data-pop>
        <StateBox id="queue" x={272} y={256} w={110} h={52}>
          <text x="327" y="287" textAnchor="middle" className="fill-text font-mono text-[12px]">
            {d.queue}
          </text>
        </StateBox>
      </g>
      <g data-pop>
        <StateBox id="worker" x={420} y={256} w={124} h={52} states={["busy", "fail"]}>
          <text x="482" y="287" textAnchor="middle" style={fa} className="fill-text text-[12px]">
            {d.worker}
          </text>
        </StateBox>
      </g>
      <g data-pop>
        <StateBox id="sms" x={420} y={120} w={124} h={52} states={["ok"]}>
          <text data-sms-label x="482" y="151" textAnchor="middle" style={fa} className="fill-text text-[12px]">
            {d.sms}
          </text>
        </StateBox>
      </g>

      <text data-crash x="482" y="334" textAnchor="middle" style={fa} opacity="0" className="fill-danger text-[12px]">
        {d.crash}
      </text>
      <text data-retry x="327" y="334" textAnchor="middle" style={fa} opacity="0" className="fill-accent text-[12px]">
        {d.retry}
      </text>

      <circle data-packet cx="220" cy="282" r="5" opacity="0" className="fill-accent" />
    </svg>
  );
}
