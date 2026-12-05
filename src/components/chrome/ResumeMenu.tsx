"use client";

import { useEffect, useId, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import type { Locale } from "@/i18n";
import type { Dict } from "@/content/site";
import { pdf, resumeFor, type VariantKey } from "@/content/resume";
import { Download } from "@/components/ui/Icons";

const EDGE = 16;

/**
 * The panel is anchored to one edge of its trigger, but on a phone the trigger
 * can sit anywhere in a wrapped row, so slide the panel back inside the viewport.
 */
function keepInView(el: HTMLElement) {
  gsap.set(el, { x: 0 });
  const { left, right } = el.getBoundingClientRect();
  const vw = document.documentElement.clientWidth;
  const dx = left < EDGE ? EDGE - left : right > vw - EDGE ? vw - EDGE - right : 0;
  if (dx) gsap.set(el, { x: dx });
}

/**
 * The PDF is what most employers came for, so it is one click from anywhere:
 * a small popover with both role-specific resumes in both languages.
 */
export function ResumeMenu({
  locale,
  dict,
  trigger,
  align = "end",
  side = "bottom",
  className = "",
}: {
  locale: Locale;
  dict: Dict;
  trigger: React.ReactNode;
  align?: "start" | "end";
  /** "top" opens upward, for triggers near the bottom of a clipped section */
  side?: "top" | "bottom";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();
  const m = dict.resumeMenu;
  const r = resumeFor(locale);

  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    if (open) {
      gsap.set(el, { display: "block" });
      keepInView(el);
      if (!prefersReducedMotion())
        gsap.fromTo(el, { opacity: 0, y: side === "top" ? 8 : -8, scale: 0.98 }, { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: "expo.out" });
      el.querySelector<HTMLAnchorElement>("a")?.focus({ preventScroll: true });
    } else {
      gsap.to(el, { opacity: 0, y: side === "top" ? 6 : -6, duration: 0.2, ease: "power2.in", onComplete: () => void gsap.set(el, { display: "none" }) });
    }
  }, [open, side]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onResize = () => panel.current && keepInView(panel.current);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  return (
    <div ref={root} className={`relative ${className}`}>
      <button type="button" aria-haspopup="true" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)} className="contents">
        {trigger}
      </button>
      <div
        ref={panel}
        id={id}
        role="group"
        aria-label={m.title}
        style={{ display: "none" }}
        className={`absolute z-50 w-[min(22rem,calc(100vw-2.5rem))] rounded-2xl ${side === "top" ? "bottom-[calc(100%+0.75rem)] origin-bottom" : "top-[calc(100%+0.75rem)] origin-top"} border border-line bg-bg-elev p-2 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.45)] ${
          align === "end" ? "end-0" : "start-0"
        }`}
      >
        <div className="px-3 pb-2 pt-2">
          <p className="text-small font-semibold text-text">{m.title}</p>
          <p className="text-micro text-muted">{m.hint}</p>
        </div>
        {(["frontend", "backend"] as VariantKey[]).map((v) => (
          <div key={v} className="flex items-center gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-accent-soft">
            <div className="min-w-0 flex-1">
              <p className="text-small font-semibold text-text">{m[v]}</p>
              <p className="truncate text-micro text-muted" dir="ltr" style={{ textAlign: locale === "fa" ? "right" : "left" }}>
                {r.variants[v].tagline}
              </p>
            </div>
            {(["en", "fa"] as const).map((l) => (
              <a
                key={l}
                href={pdf(v, l)}
                download
                onClick={() => setOpen(false)}
                aria-label={`${m[v]} — ${m[l]} (PDF)`}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-line-strong px-3 text-micro font-medium text-text transition-colors duration-300 hover:border-accent hover:bg-accent hover:text-accent-ink"
              >
                <Download width={14} height={14} />
                {l === "en" ? "EN" : locale === "fa" ? "فا" : "FA"}
              </a>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
