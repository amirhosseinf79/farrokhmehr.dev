"use client";

import { useEffect } from "react";

/** Largest extra width a space may gain from justification, in em. */
const MAX_EXTRA_EM = 0.3;

/** Widest space on any justified line (the last line is never justified), minus a natural space. */
function worstStretch(p: HTMLElement): number {
  const probe = document.createElement("span");
  probe.style.cssText = "position:absolute;visibility:hidden;white-space:pre;font:inherit";
  probe.textContent = " ";
  p.appendChild(probe);
  const natural = probe.getBoundingClientRect().width;
  probe.remove();

  const spaces: { w: number; top: number }[] = [];
  const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent ?? "";
    for (let i = text.indexOf(" "); i !== -1; i = text.indexOf(" ", i + 1)) {
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const r = range.getBoundingClientRect();
      if (r.width > 0) spaces.push({ w: r.width, top: Math.round(r.top) });
    }
  }
  if (!spaces.length) return 0;
  const lastLine = Math.max(...spaces.map((s) => s.top));
  const justified = spaces.filter((s) => s.top !== lastLine);
  if (!justified.length) return 0;
  return (Math.max(...justified.map((s) => s.w)) - natural) / parseFloat(getComputedStyle(p).fontSize);
}

/**
 * Justified Persian looks clean only while spaces stay close to their natural width.
 * After fonts load and on every resize, each justified paragraph measures its own
 * widest space; if justification opened a visible gap it falls back to normal alignment.
 */
export function JustifyGuard() {
  useEffect(() => {
    if (document.documentElement.lang !== "fa") return;
    let frame = 0;
    const check = () => {
      document.querySelectorAll<HTMLElement>(".text-flow").forEach((p) => {
        p.classList.remove("justify-off");
        if (getComputedStyle(p).textAlign !== "justify") return;
        if (worstStretch(p) > MAX_EXTRA_EM) p.classList.add("justify-off");
      });
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(check);
    };
    document.fonts.ready.then(schedule);
    const ro = new ResizeObserver(schedule);
    ro.observe(document.body);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
    };
  }, []);
  return null;
}
