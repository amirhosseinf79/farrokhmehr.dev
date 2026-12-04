"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { digits, type Locale } from "@/i18n";
import type { Dict } from "@/content/site";
import { useDiagram } from "./useDiagram";
import { StateBox, layer } from "./StateBox";

/**
 * Cache-aside on a 560 × 420 artboard. The first request misses Redis and goes to the
 * TMDB provider (slow); the next ones are served from cache (fast). The latency badge
 * on the app shows the difference.
 */
export function ReelvoDiagram({ dict, locale }: { dict: Dict; locale: Locale }) {
  const ref = useRef<SVGSVGElement>(null);
  const d = dict.diagrams.reelvo;
  const fa = locale === "fa" ? { direction: "rtl" as const } : undefined;

  useDiagram(ref, (q, loop) => {
    const [p] = q("[data-packet]");
    const [hit] = q("[data-hit]");
    const [miss] = q("[data-miss]");
    const slow = q("[data-badge=slow]");
    const fast = q("[data-badge=fast]");
    const [fastText] = q("[data-badge=fast] text");
    gsap.set([p, hit, miss, ...slow, ...fast], { opacity: 0 });

    const path = (id: string, reverse = false) => ({
      motionPath: { path: `#rv-${id}`, align: `#rv-${id}`, alignOrigin: [0.5, 0.5] as [number, number], start: reverse ? 1 : 0, end: reverse ? 0 : 1 },
    });
    // Only opacities animate (state layers, badges), so both themes stay correct at every frame.
    const flash = (box: string, state: "busy" | "ok") =>
      gsap.timeline().to(q(layer(box, state)), { opacity: 1, duration: 0.15 }).to(q(layer(box, state)), { opacity: 0, duration: 0.6 }, "+=0.5");
    const showBadge = (badge: Element[], ms?: number) =>
      gsap
        .timeline()
        .call(() => {
          if (ms !== undefined) fastText.textContent = `${digits(ms, locale)}ms`;
        })
        .fromTo(badge, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.4, ease: "expo.out" })
        .to(badge, { opacity: 0, duration: 0.3 }, "+=0.9");

    // request 1 — miss
    loop
      .set(p, { opacity: 1 })
      .to(p, { ...path("app"), duration: 0.5, ease: "power1.inOut" })
      .to(p, { ...path("cache"), duration: 0.5, ease: "power1.inOut" })
      .add(flash("cache", "busy"))
      .to(miss, { opacity: 1, duration: 0.2 }, "<")
      .to(p, { ...path("cache", true), duration: 0.45, ease: "power1.inOut" }, "+=0.1")
      .to(p, { ...path("provider"), duration: 0.5, ease: "power1.inOut" })
      .add(flash("provider", "busy"))
      .to(p, { ...path("provider", true), duration: 0.5, ease: "power1.inOut" }, "+=0.35")
      .to(miss, { opacity: 0, duration: 0.2 }, "<")
      .to(p, { ...path("app", true), duration: 0.5, ease: "power1.inOut" })
      .set(p, { opacity: 0 })
      .add(showBadge(slow));

    // requests 2 and 3 — hits
    for (let i = 0; i < 2; i++) {
      loop
        .set(p, { opacity: 1 }, "+=0.3")
        .to(p, { ...path("app"), duration: 0.4, ease: "power1.inOut" })
        .to(p, { ...path("cache"), duration: 0.4, ease: "power1.inOut" })
        .add(flash("cache", "ok"))
        .to(hit, { opacity: 1, duration: 0.2 }, "<")
        .to(p, { ...path("cache", true), duration: 0.35, ease: "power1.inOut" }, "+=0.05")
        .to(hit, { opacity: 0, duration: 0.2 }, "<0.2")
        .to(p, { ...path("app", true), duration: 0.35, ease: "power1.inOut" })
        .set(p, { opacity: 0 })
        .add(showBadge(fast, i ? 11 : 12));
    }
  });

  return (
    <svg ref={ref} viewBox="0 0 560 420" className="diagram block h-auto w-full" role="img" aria-label={`${d.app} → ${d.api} → ${d.cache} / ${d.provider}`}>
      <g className="fill-none stroke-line-strong" strokeWidth="1.25">
        <path id="rv-app" data-draw d="M128 210 L 176 210" />
        <path id="rv-cache" data-draw d="M304 200 C 340 200, 340 106, 372 106" />
        <path id="rv-provider" data-draw d="M304 220 C 340 220, 340 314, 372 314" />
      </g>

      {/* latency badges over the app */}
      <g data-badge="slow" opacity="0">
        <rect x="30" y="134" width="84" height="30" rx="15" className="fill-accent-soft stroke-accent" strokeWidth="1" />
        <text x="72" y="154" textAnchor="middle" className="fill-text font-mono text-[12px]">{`${digits(320, locale)}ms`}</text>
      </g>
      <g data-badge="fast" opacity="0">
        <rect x="30" y="134" width="84" height="30" rx="15" className="fill-ok/15 stroke-ok" strokeWidth="1" />
        <text x="72" y="154" textAnchor="middle" className="fill-text font-mono text-[12px]">{`${digits(12, locale)}ms`}</text>
      </g>

      <g data-pop>
        <rect x="16" y="184" width="112" height="52" rx="12" className="fill-bg stroke-line-strong" />
        <text x="72" y="215" textAnchor="middle" className="fill-text text-[13px]">{d.app}</text>
      </g>
      <g data-pop>
        <rect x="176" y="184" width="128" height="52" rx="12" className="fill-accent-soft stroke-accent" />
        <text x="240" y="215" textAnchor="middle" style={fa} className="fill-text text-[13px]">{d.api}</text>
      </g>
      <g data-pop>
        <StateBox id="cache" x={372} y={80} w={172} h={52} states={["busy", "ok"]}>
          <text x="458" y="111" textAnchor="middle" style={fa} className="fill-text text-[13px]">{d.cache}</text>
        </StateBox>
      </g>
      <g data-pop>
        <StateBox id="provider" x={372} y={288} w={172} h={52}>
          <text x="458" y="319" textAnchor="middle" className="fill-text font-mono text-[12px]">{d.provider}</text>
        </StateBox>
      </g>

      <text data-hit x="458" y="160" textAnchor="middle" style={fa} opacity="0" className="fill-ok text-[12px]">{d.hit}</text>
      <text data-miss x="458" y="160" textAnchor="middle" style={fa} opacity="0" className="fill-accent text-[12px]">{d.miss}</text>

      <circle data-packet r="5" cx="0" cy="0" opacity="0" className="fill-accent" />
    </svg>
  );
}
