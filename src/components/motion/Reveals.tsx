"use client";

import { useGSAP, gsap, ScrollTrigger, SplitText, EASE } from "@/lib/gsap";

/**
 * One controller for every scroll reveal on the page, driven by data attributes:
 *
 *   data-reveal="up" | "fade" | "line" | "clip"   one element
 *   data-reveal-stagger                           animate direct children in sequence
 *   data-split                                    heading split into masked lines
 *   data-delay="0.2"                              extra delay in seconds
 *
 * Text is split by lines and words only: splitting Persian into characters would
 * break the joining of Arabic-script letters.
 */
export function Reveals({ locale }: { locale: string }) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const splits: SplitText[] = [];

        const run = () => {
          document.querySelectorAll<HTMLElement>("[data-split]").forEach((el) => {
            const split = SplitText.create(el, {
              type: "lines",
              mask: "lines",
              linesClass: "split-line",
              autoSplit: true,
              onSplit(self) {
                gsap.set(el, { visibility: "visible" });
                return gsap.from(self.lines, {
                  yPercent: 105,
                  duration: 1.2,
                  ease: EASE.out,
                  stagger: 0.09,
                  delay: Number(el.dataset.delay ?? 0),
                  scrollTrigger: { trigger: el, start: "top 88%", once: true },
                });
              },
            });
            splits.push(split);
          });

          document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
            const kind = el.dataset.reveal;
            const delay = Number(el.dataset.delay ?? 0);
            const targets = el.hasAttribute("data-reveal-stagger") ? Array.from(el.children) : [el];
            if (el.hasAttribute("data-reveal-stagger")) gsap.set(el, { opacity: 1 });
            // Sticky elements report shifting positions; measure from their non-sticky container.
            let anchor: HTMLElement = el;
            while (anchor.parentElement && getComputedStyle(anchor).position === "sticky") anchor = anchor.parentElement;
            if (anchor === el && el.parentElement && getComputedStyle(el.parentElement).position === "sticky") {
              anchor = el.parentElement.parentElement ?? el;
            }
            const trigger = { trigger: anchor, start: "top 90%", once: true };

            if (kind === "line") {
              // Lines grow from the reading-start edge: left in English, right in Persian.
              const origin = document.documentElement.dir === "rtl" ? "100% 50%" : "0% 50%";
              gsap.set(el, { opacity: 1 });
              gsap.from(targets, { scaleX: 0, transformOrigin: origin, duration: 1.4, ease: EASE.inOut, delay, stagger: 0.08, scrollTrigger: trigger });
            } else if (kind === "clip") {
              gsap.set(el, { opacity: 1 });
              // explicit end value: clip-path cannot be interpolated to `none`
              gsap.fromTo(
                targets,
                { clipPath: "inset(100% 0% 0% 0%)" },
                { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: EASE.inOut, delay, scrollTrigger: trigger, clearProps: "clipPath" },
              );
            } else if (kind === "fade") {
              if (targets.length > 1) gsap.set(targets, { opacity: 0 });
              gsap.to(targets, { opacity: 1, duration: 1.2, ease: EASE.soft, delay, stagger: 0.08, scrollTrigger: trigger });
            } else {
              if (targets.length > 1) gsap.set(targets, { opacity: 0 });
              gsap.fromTo(
                targets,
                { opacity: 0, y: 28 },
                { opacity: 1, y: 0, duration: 1.1, ease: EASE.out, delay, stagger: 0.07, scrollTrigger: trigger },
              );
            }
          });

          ScrollTrigger.refresh();
        };

        // Split only after webfonts are in, otherwise line breaks are measured wrong.
        document.fonts.ready.then(run);
        return () => splits.forEach((s) => s.revert());
      });
      return () => mm.revert();
    },
    { dependencies: [locale] },
  );

  return null;
}
