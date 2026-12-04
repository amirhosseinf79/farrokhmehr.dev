"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import type { Dict } from "@/content/site";
import { useDiagram } from "./useDiagram";

// 560 × 420 artboard. Seven platform pills, one adapter each, one service interface.
const Y = Array.from({ length: 7 }, (_, i) => 39 + i * 56);
const branch = (y: number) => `M258 207 C 226 207, 226 ${y}, 196 ${y} L 144 ${y}`;

export function RentHubDiagram({ dict, platforms, rtl = false }: { dict: Dict; platforms: string[]; rtl?: boolean }) {
  const fa = rtl ? { direction: "rtl" as const } : undefined;
  const ref = useRef<SVGSVGElement>(null);
  const d = dict.diagrams.renthub;

  useDiagram(ref, (q, loop) => {
    const [source] = q("[data-packet-source]");
    const packets = q("[data-packet]");
    const pills = q("[data-pill]");
    gsap.set([source, ...packets], { opacity: 0 });

    loop
      .set(source, { opacity: 1 })
      .fromTo(source, { attr: { cx: 440 } }, { attr: { cx: 398 }, duration: 0.5, ease: "power2.in" })
      .to(q("[data-core]"), { attr: { "stroke-width": 2.5 }, duration: 0.15, yoyo: true, repeat: 1 }, ">-0.05")
      .set(source, { opacity: 0 });

    packets.forEach((p, i) => {
      loop
        .set(p, { opacity: 1 }, 0.6 + i * 0.09)
        .to(p, { motionPath: { path: `#rh-branch-${i}`, align: `#rh-branch-${i}`, alignOrigin: [0.5, 0.5] }, duration: 1.1, ease: "power2.inOut" }, 0.6 + i * 0.09)
        .set(p, { opacity: 0 })
        .fromTo(pills[i].querySelector("rect"), { fillOpacity: 0 }, { fillOpacity: 1, duration: 0.3 }, "<")
        .to(pills[i].querySelector("rect"), { fillOpacity: 0, duration: 1.2, ease: "power2.out" }, "+=0.9");
    });
  });

  return (
    <svg ref={ref} viewBox="0 0 560 420" className="diagram block h-auto w-full" role="img" aria-label={`${platforms.join(", ")} → ${d.core}`}>
      {/* connectors */}
      <g className="fill-none stroke-line-strong" strokeWidth="1.25">
        <path data-draw d="M440 207 L 398 207" />
        {Y.map((y, i) => (
          <path key={i} id={`rh-branch-${i}`} data-draw d={branch(y)} />
        ))}
      </g>

      {/* platforms */}
      {platforms.map((name, i) => (
        <g key={name} data-pill data-pop>
          <rect x="16" y={Y[i] - 17} width="128" height="34" rx="17" className="fill-ok/15 stroke-line-strong" fillOpacity="0" strokeWidth="1" />
          <text x="80" y={Y[i] + 5} textAnchor="middle" style={fa} className="fill-text text-[13px]">{name}</text>
        </g>
      ))}

      {/* adapters */}
      {Y.map((y, i) => (
        <circle key={i} data-pop cx="196" cy={y} r="5" className="fill-bg-elev stroke-accent" strokeWidth="1.5" />
      ))}
      <text data-pop x="196" y="411" textAnchor="middle" style={fa} className="fill-muted text-[12px]">{d.adapters}</text>

      {/* service interface */}
      <g data-pop>
        <rect data-core x="258" y="179" width="140" height="56" rx="12" className="fill-accent-soft stroke-accent" strokeWidth="1.25" />
        <text x="328" y="212" textAnchor="middle" className="fill-text font-mono text-[13px]">{d.core}</text>
        <text x="328" y="262" textAnchor="middle" style={fa} className="fill-muted text-[12px]">{d.queue}</text>
      </g>

      {/* source */}
      <g data-pop>
        <rect x="440" y="179" width="108" height="56" rx="12" className="fill-bg stroke-line-strong" strokeWidth="1" />
        <text x="494" y="212" textAnchor="middle" style={fa} className="fill-text text-[13px]">{d.out}</text>
      </g>

      {/* packets */}
      <circle data-packet-source cx="440" cy="207" r="4.5" opacity="0" className="fill-accent" />
      {Y.map((_, i) => (
        <circle key={i} data-packet r="4" cx="0" cy="0" opacity="0" className="fill-accent" />
      ))}
    </svg>
  );
}
