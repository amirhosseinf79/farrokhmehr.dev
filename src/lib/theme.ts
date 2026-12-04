"use client";

import { prefersReducedMotion } from "@/lib/gsap";

export type Theme = "dark" | "light";

export const readTheme = (): Theme => (document.documentElement.dataset.theme as Theme) ?? "dark";

const THEME_COLOR: Record<Theme, string> = { dark: "#0e0c0a", light: "#f4efe6" };

/** Keeps the mobile browser bar the colour of the page. */
export function syncThemeColor() {
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[readTheme()]);
}

export function subscribeTheme(onChange: () => void) {
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
}

/**
 * Switch theme. The new theme grows as a circle from (x, y) — the button that was
 * pressed, or the middle of the screen — using the View Transitions API when present.
 */
export function toggleTheme(origin?: { x: number; y: number }) {
  const next: Theme = readTheme() === "dark" ? "light" : "dark";
  const apply = () => {
    document.documentElement.dataset.theme = next;
    syncThemeColor();
    try {
      localStorage.setItem("theme", next);
    } catch {}
  };

  const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
  if (!doc.startViewTransition || prefersReducedMotion()) return apply();

  const x = origin?.x ?? innerWidth / 2;
  const y = origin?.y ?? innerHeight / 2;
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  doc.startViewTransition(apply).ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 750, easing: "cubic-bezier(0.76, 0, 0.24, 1)", pseudoElement: "::view-transition-new(root)" },
    );
  });
}
