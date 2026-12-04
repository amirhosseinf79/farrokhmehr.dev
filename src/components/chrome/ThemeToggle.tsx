"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { gsap } from "@/lib/gsap";
import { readTheme, subscribeTheme, syncThemeColor, toggleTheme } from "@/lib/theme";

export function ThemeToggle({ labels }: { labels: { toDark: string; toLight: string } }) {
  const theme = useSyncExternalStore(subscribeTheme, readTheme, () => null);
  const icon = useRef<SVGSVGElement>(null);
  // a visitor who chose light earlier: match the browser bar once the page is up
  useEffect(() => {
    if (theme) syncThemeColor();
  }, [theme]);

  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (icon.current) gsap.fromTo(icon.current, { rotate: -90 }, { rotate: 0, duration: 0.8, ease: "expo.out" });
    toggleTheme({ x: e.clientX, y: e.clientY });
  };

  const isDark = theme !== "light";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? labels.toLight : labels.toDark}
      className="grid size-11 place-items-center rounded-full text-text transition-colors duration-300 hover:bg-accent-soft hover:text-accent"
    >
      <svg ref={icon} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
        {/* Sun and moon share one circle; the moon is a mask that slides over it. */}
        <mask id="moon-mask">
          <rect width="24" height="24" fill="white" />
          <circle cx={isDark ? 24 : 17} cy={isDark ? 0 : 7} r="6" fill="black" style={{ transition: "cx .6s cubic-bezier(.16,1,.3,1), cy .6s cubic-bezier(.16,1,.3,1)" }} />
        </mask>
        <circle cx="12" cy="12" r={isDark ? 4.5 : 7} fill="currentColor" stroke="none" mask="url(#moon-mask)" style={{ transition: "r .6s cubic-bezier(.16,1,.3,1)" }} />
        <g style={{ opacity: isDark ? 1 : 0, transition: "opacity .4s" }}>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <line key={a} x1="12" y1="2.5" x2="12" y2="4.5" transform={`rotate(${a} 12 12)`} />
          ))}
        </g>
      </svg>
    </button>
  );
}
