"use client";

import Lenis from "lenis";
import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

// The one Lenis instance lives in a tiny external store, so components can read it
// without the provider re-rendering the whole page when it is created.
let current: Lenis | null = null;
const listeners = new Set<() => void>();
const setCurrent = (value: Lenis | null) => {
  current = value;
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const useLenis = () => useSyncExternalStore(subscribe, () => current, () => null);

/** Smooth, inertial scrolling driven by GSAP's ticker so ScrollTrigger stays in sync. */
export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    // A reload starts at the top (or at the linked section) so the intro reads in order.
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    if (!location.hash) window.scrollTo(0, 0);
    if (prefersReducedMotion()) return;

    const instance = new Lenis({ lerp: 0.1, wheelMultiplier: 1, anchors: false });
    instance.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    setCurrent(instance);
    return () => {
      gsap.ticker.remove(tick);
      instance.destroy();
      setCurrent(null);
    };
  }, []);

  return <>{children}</>;
}

/** Scroll to an element id (or top), smoothly when Lenis is active. */
export function useScrollTo() {
  const lenis = useLenis();
  return (target: string | number) => {
    const el = typeof target === "string" ? document.getElementById(target) : null;
    if (lenis) {
      lenis.scrollTo(el ?? (typeof target === "number" ? target : 0), {
        offset: 0,
        duration: 1.4,
        easing: (t) => 1 - Math.pow(1 - t, 4),
      });
    } else if (el) {
      el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
    } else {
      window.scrollTo({ top: typeof target === "number" ? target : 0 });
    }
  };
}
