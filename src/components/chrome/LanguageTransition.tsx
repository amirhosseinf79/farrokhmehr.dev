"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import type { Locale } from "@/i18n";

const KEY = "lang-transition";
const EVENT = "lang:go";

type Detail = { href: string; to: Locale };

/** Ask the overlay to switch language. */
export function goToLocale(href: string, to: Locale) {
  // Remembered by the root page (and the optional edge Worker) for the next visit.
  document.cookie = `lang=${to}; path=/; max-age=31536000; samesite=lax`;
  try {
    localStorage.setItem("lang", to);
  } catch {}
  window.dispatchEvent(new CustomEvent<Detail>(EVENT, { detail: { href, to } }));
}

const label: Record<Locale, string> = { en: "English", fa: "فارسی" };

/**
 * Switching language mirrors the whole layout (LTR ⇄ RTL), so it gets its own
 * transition: a panel sweeps across in the new reading direction, the other
 * language loads underneath it, and the panel leaves the way it came.
 *
 * The switch is a real page load, not a client-side route change: each language
 * has its own <html lang dir>, and re-rendering the document root on the client is
 * fragile (browser extensions inject nodes into it). The inline init script marks
 * the document while the panel is still covering it, so nothing flashes.
 */
export function LanguageTransition({ locale }: { locale: Locale }) {
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const accent = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const busy = useRef(false);
  // Kept across a re-run of the effect (React's development double-run), which would
  // otherwise find the session key already consumed and leave the page covered.
  const arrival = useRef<{ to: Locale; sign: number } | null>(null);

  // Cover, then load the other language.
  useEffect(() => {
    const onGo = (e: Event) => {
      const { href, to } = (e as CustomEvent<Detail>).detail;
      if (busy.current) return;
      if (prefersReducedMotion() || !root.current) {
        window.location.assign(href);
        return;
      }
      busy.current = true;
      // Fetch the other page while the panel is still sweeping in.
      const hint = document.createElement("link");
      hint.rel = "prefetch";
      hint.href = href;
      document.head.appendChild(hint);
      const sign = to === "fa" ? 1 : -1; // Persian arrives from the right, English from the left
      sessionStorage.setItem(KEY, JSON.stringify({ to, sign }));
      if (word.current) {
        word.current.textContent = label[to];
        word.current.lang = to;
        word.current.dir = to === "fa" ? "rtl" : "ltr";
      }
      gsap.set(root.current, { visibility: "visible" });
      gsap
        .timeline({ onComplete: () => window.location.assign(href) })
        .fromTo(accent.current, { xPercent: 100 * sign }, { xPercent: 0, duration: 0.7, ease: "expo.inOut" })
        .fromTo(panel.current, { xPercent: 100 * sign }, { xPercent: 0, duration: 0.7, ease: "expo.inOut" }, 0.08)
        .fromTo(word.current, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.6, ease: "expo.out" }, 0.45);
    };
    // Back/forward cache: a restored page must not stay covered.
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted && root.current) {
        busy.current = false;
        gsap.set(root.current, { visibility: "hidden" });
      }
    };
    window.addEventListener(EVENT, onGo);
    window.addEventListener("pageshow", onShow);
    return () => {
      window.removeEventListener(EVENT, onGo);
      window.removeEventListener("pageshow", onShow);
    };
  }, []);

  // Arrived from the other language: start covered, then uncover.
  useEffect(() => {
    const html = document.documentElement;
    const raw = sessionStorage.getItem(KEY);
    if (raw) {
      sessionStorage.removeItem(KEY);
      arrival.current = JSON.parse(raw) as { to: Locale; sign: number };
    }
    if (!arrival.current || !root.current) {
      html.classList.remove("lang-arriving");
      return;
    }
    const { to, sign } = arrival.current;
    if (word.current) word.current.textContent = label[to];
    gsap.set(root.current, { visibility: "visible" });
    gsap.set([accent.current, panel.current], { xPercent: 0 });
    gsap.set(word.current, { opacity: 1 });
    html.classList.remove("lang-arriving");

    // Uncover only once this language's fonts are in, so the text underneath never
    // swaps from a fallback face (and shifts) while the panel slides away. Capped, so a
    // slow font can't hold the page hostage.
    let cancelled = false;
    let tl: gsap.core.Timeline | undefined;
    const fontsIn = Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]);
    fontsIn.then(() => {
      if (cancelled) return;
      tl = gsap
        .timeline({
          delay: 0.1,
          onComplete: () => {
            arrival.current = null;
            if (root.current) gsap.set(root.current, { visibility: "hidden" });
          },
        })
        .to(word.current, { opacity: 0, y: -16, duration: 0.4, ease: "power2.in" })
        .to(panel.current, { xPercent: -100 * sign, duration: 0.8, ease: "expo.inOut" }, 0.1)
        .to(accent.current, { xPercent: -100 * sign, duration: 0.8, ease: "expo.inOut" }, 0.18);
    });
    return () => {
      cancelled = true;
      tl?.kill();
    };
  }, []);

  return (
    <div ref={root} data-lang-overlay aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70] overflow-hidden" style={{ visibility: "hidden" }}>
      <div ref={accent} className="absolute inset-0 bg-accent" />
      <div ref={panel} className="absolute inset-0 grid place-items-center bg-bg-elev">
        {/* Pre-filled with this page's language: a page that arrives covered shows it
            from the first paint instead of an empty panel until scripts run. */}
        <span ref={word} lang={locale} dir={locale === "fa" ? "rtl" : "ltr"} className="text-h2 font-semibold tracking-tight text-text">
          {label[locale]}
        </span>
      </div>
    </div>
  );
}
