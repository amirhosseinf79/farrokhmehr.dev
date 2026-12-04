"use client";

import type { RefObject } from "react";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";

type Q = (selector: string) => Element[];

/**
 * Shared choreography for the case-study diagrams:
 *  1. intro (once): connectors marked [data-draw] are drawn, boxes marked [data-pop] settle in;
 *  2. loop: the timeline returned by `build` repeats, but only while the diagram is on screen.
 * Under reduced motion the diagram is shown in its finished, static state.
 */
export function useDiagram(
  scope: RefObject<HTMLElement | SVGSVGElement | null>,
  build: (q: Q, loop: gsap.core.Timeline) => void,
  deps: unknown[] = [],
) {
  useGSAP(
    () => {
      const el = scope.current;
      if (!el) return;
      const q = gsap.utils.selector(el) as Q;
      const loop = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 1.4 });
      build(q, loop);

      if (prefersReducedMotion()) return;

      const paths = q("[data-draw]") as SVGPathElement[];
      paths.forEach((p) => {
        const len = p.getTotalLength();
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
      });
      const intro = gsap
        .timeline({
          paused: true,
          onComplete: () => {
            // Paths whose shape changes later (live chart) must not keep the dash trick.
            gsap.set(paths, { clearProps: "strokeDasharray,strokeDashoffset" });
            loop.play();
          },
        })
        .from(q("[data-pop]"), { opacity: 0, y: 10, duration: 0.9, stagger: 0.05, ease: "expo.out" })
        .to(paths, { strokeDashoffset: 0, duration: 1.3, stagger: 0.04, ease: "expo.inOut" }, 0.15);

      const st = ScrollTrigger.create({
        trigger: el,
        start: "top 78%",
        end: "bottom 10%",
        onEnter: () => (intro.progress() < 1 ? intro.play() : loop.play()),
        onEnterBack: () => intro.progress() === 1 && loop.play(),
        onLeave: () => loop.pause(),
        onLeaveBack: () => loop.pause(),
      });
      return () => st.kill();
    },
    { scope, dependencies: deps },
  );
}
