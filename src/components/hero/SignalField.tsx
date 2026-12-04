"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/gsap";

type Node = { x: number; y: number; links: number[] };
type Packet = { from: number; to: number; t: number; speed: number; trail: { x: number; y: number }[] };

// Deterministic PRNG so the network looks the same on every visit.
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function readColors() {
  const cs = getComputedStyle(document.documentElement);
  const rgb = (v: string) => {
    const c = document.createElement("canvas").getContext("2d")!;
    c.fillStyle = cs.getPropertyValue(v).trim();
    const hex = c.fillStyle as string; // normalised to #rrggbb
    return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
  };
  // Dark strokes on paper read heavier than light strokes on near-black: lighter there.
  const ink = document.documentElement.dataset.theme === "light" ? 0.75 : 1;
  return { text: rgb("--text"), accent: rgb("--accent"), ink };
}

/**
 * A quiet network of services: nodes on a jittered grid, sparse links, and packets
 * travelling between them. Links near the pointer warm up to the accent colour.
 * Pauses off-screen and in background tabs; a single still frame under reduced motion.
 */
export function SignalField({ className = "" }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const ctx = el.getContext("2d");
    if (!ctx) return;

    const still = prefersReducedMotion();
    let colors = readColors();
    let nodes: Node[] = [];
    let packets: Packet[] = [];
    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let visible = true;
    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999 };

    const build = () => {
      const rect = el.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const rand = mulberry32(1379);
      const gap = w < 640 ? 76 : 88;
      const cols = Math.ceil(w / gap) + 1;
      const rows = Math.ceil(h / gap) + 1;
      nodes = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          nodes.push({ x: c * gap + (rand() - 0.5) * gap * 0.5, y: r * gap + (rand() - 0.5) * gap * 0.5, links: [] });
        }
      }
      const at = (r: number, c: number) => (r >= 0 && c >= 0 && r < rows && c < cols ? r * cols + c : -1);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = at(r, c);
          for (const [dr, dc, p] of [[0, 1, 0.32], [1, 0, 0.32], [1, 1, 0.08], [1, -1, 0.08]] as const) {
            const j = at(r + dr, c + dc);
            if (j !== -1 && rand() < p) {
              nodes[i].links.push(j);
              nodes[j].links.push(i);
            }
          }
        }
      }
      const linked = nodes.map((n, i) => (n.links.length ? i : -1)).filter((i) => i !== -1);
      const count = Math.round((w * h) / 90000);
      packets = Array.from({ length: count }, () => {
        const from = linked[Math.floor(rand() * linked.length)];
        const to = nodes[from].links[Math.floor(rand() * nodes[from].links.length)];
        return { from, to, t: rand(), speed: 0.006 + rand() * 0.008, trail: [] };
      });
    };

    const mix = (a: number[], b: number[], k: number) => a.map((v, i) => Math.round(v + (b[i] - v) * k));

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      pointer.x += (pointer.tx - pointer.x) * 0.12;
      pointer.y += (pointer.ty - pointer.y) * 0.12;
      const R = 220;

      // links
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (const j of a.links) {
          if (j < i) continue;
          const b = nodes[j];
          const mx = (a.x + b.x) / 2;
          const my = (a.y + b.y) / 2;
          const k = Math.max(0, 1 - Math.hypot(mx - pointer.x, my - pointer.y) / R);
          const c = mix(colors.text, colors.accent, k);
          ctx.strokeStyle = `rgba(${c[0]},${c[1]},${c[2]},${(0.045 + k * 0.26) * colors.ink})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      // nodes
      for (const n of nodes) {
        if (!n.links.length) continue;
        const k = Math.max(0, 1 - Math.hypot(n.x - pointer.x, n.y - pointer.y) / R);
        const c = mix(colors.text, colors.accent, k);
        ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${(0.14 + k * 0.45) * colors.ink})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, 1.1 + k * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // packets with a short fading trail
      const [ar, ag, ab] = colors.accent;
      for (const p of packets) {
        const a = nodes[p.from];
        const b = nodes[p.to];
        const x = a.x + (b.x - a.x) * p.t;
        const y = a.y + (b.y - a.y) * p.t;
        p.trail.push({ x, y });
        if (p.trail.length > 14) p.trail.shift();
        for (let i = 1; i < p.trail.length; i++) {
          ctx.strokeStyle = `rgba(${ar},${ag},${ab},${(i / p.trail.length) * 0.4 * colors.ink})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(p.trail[i - 1].x, p.trail[i - 1].y);
          ctx.lineTo(p.trail[i].x, p.trail[i].y);
          ctx.stroke();
        }
        ctx.fillStyle = `rgba(${ar},${ag},${ab},${0.8 * colors.ink})`;
        ctx.beginPath();
        ctx.arc(x, y, 1.75, 0, Math.PI * 2);
        ctx.fill();

        if (!still) {
          p.t += p.speed;
          if (p.t >= 1) {
            const next = nodes[p.to].links.filter((l) => l !== p.from);
            p.from = p.to;
            p.to = (next.length ? next : nodes[p.to].links)[Math.floor(Math.random() * (next.length || nodes[p.to].links.length))];
            p.t = 0;
          }
        }
      }
    };

    const loop = () => {
      draw();
      raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0;
    };
    const start = () => {
      if (still) return draw();
      if (!raf) raf = requestAnimationFrame(loop);
    };

    build();
    start();

    const ro = new ResizeObserver(() => {
      build();
      if (still) draw();
    });
    ro.observe(el);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    io.observe(el);

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      pointer.tx = e.clientX - r.left;
      pointer.ty = e.clientY - r.top;
    };
    const onLeave = () => {
      pointer.tx = -9999;
      pointer.ty = -9999;
    };
    const onVisibility = () => !document.hidden && start();
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);

    const mo = new MutationObserver(() => {
      colors = readColors();
      if (still) draw();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={canvas} aria-hidden="true" className={className} />;
}
