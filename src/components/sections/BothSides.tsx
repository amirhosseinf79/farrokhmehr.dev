"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { digits, index, type Locale } from "@/i18n";
import type { Dict } from "@/content/site";
import { Accent } from "@/components/ui/Accent";
import { Check } from "@/components/ui/Icons";
import { useReducedMotion } from "@/lib/useReducedMotion";

const PRICES = [4.2, 4.2, 4.6, 5.1, 6.8, 6.8, 4.4];
const SLUGS = [
  "jabama",
  "otaghak",
  "homsa",
  "jajiga",
  "mihmansho",
  "shab",
  "snapp",
];
const LATENCY = [112, 98, 143, 87, 121, 105, 133];

/**
 * One feature seen from both sides. The visitor drags a divider between the UI
 * (calendar sync for a villa) and the backend that serves it (request, Go worker
 * code and delivery log). Both sides run the same sync, step for step.
 */
export function BothSides({ locale, dict }: { locale: Locale; dict: Dict }) {
  const s = dict.sides;
  const rtl = locale === "fa";
  const stage = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);
  const [pos, setPos] = useState(50); // % from the reading-start edge
  const [touched, setTouched] = useState(false);
  const [liveStep, setStep] = useState(0); // platforms synced so far
  const reduced = useReducedMotion();
  const step = reduced ? 7 : liveStep; // reduced motion: show the finished sync
  const posProxy = useRef({ v: 50 });
  const dragging = useRef(false);

  // --- sync loop: runs only while the stage is on screen
  useEffect(() => {
    if (!stage.current || prefersReducedMotion()) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let current = 0;
    const tick = () => {
      current = current >= 7 ? 0 : current + 1;
      setStep(current);
      timer = setTimeout(
        tick,
        current === 7 ? 2600 : current === 0 ? 900 : 620,
      );
    };
    const io = new IntersectionObserver(
      ([e]) => {
        clearTimeout(timer);
        if (e.isIntersecting) timer = setTimeout(tick, 600);
      },
      { threshold: 0.35 },
    );
    io.observe(stage.current);
    return () => {
      clearTimeout(timer);
      io.disconnect();
    };
  }, []);

  // --- first time in view: the divider sweeps once to show it can move
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const st = ScrollTrigger.create({
        trigger: stage.current,
        start: "top 70%",
        once: true,
        onEnter: () => {
          if (touched) return;
          gsap
            .timeline({ onUpdate: () => setPos(posProxy.current.v) })
            .to(posProxy.current, { v: 30, duration: 1.1, ease: "expo.inOut" })
            .to(posProxy.current, { v: 70, duration: 1.4, ease: "expo.inOut" })
            .to(posProxy.current, { v: 50, duration: 1.1, ease: "expo.inOut" });
        },
      });
      return () => st.kill();
    },
    { scope: section },
  );

  const setFromClientX = useCallback(
    (clientX: number) => {
      const r = stage.current!.getBoundingClientRect();
      let p = ((clientX - r.left) / r.width) * 100;
      if (rtl) p = 100 - p;
      setPos(Math.min(96, Math.max(4, p)));
    },
    [rtl],
  );

  const onPointerDown = (e: React.PointerEvent) => {
    dragging.current = true;
    setTouched(true);
    gsap.killTweensOf(posProxy.current);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setFromClientX(e.clientX);
  };
  const onPointerMove = (e: React.PointerEvent) =>
    dragging.current && setFromClientX(e.clientX);
  const onPointerUp = () => (dragging.current = false);

  const onKey = (e: React.KeyboardEvent) => {
    const fwd = rtl ? "ArrowLeft" : "ArrowRight";
    const back = rtl ? "ArrowRight" : "ArrowLeft";
    const delta = e.key === fwd ? 5 : e.key === back ? -5 : 0;
    if (e.key === "Home") setPos(4);
    else if (e.key === "End") setPos(96);
    else if (!delta) return;
    else setPos((p) => Math.min(96, Math.max(4, p + delta)));
    e.preventDefault();
    setTouched(true);
    gsap.killTweensOf(posProxy.current);
  };

  // Backend layer is clipped away from the reading-start side.
  const clip = rtl ? `inset(0 ${pos}% 0 0)` : `inset(0 0 0 ${pos}%)`;

  return (
    <section ref={section} id="sides" className="section-pad relative">
      <div className="shell">
        <div className="grid gap-8 md:grid-cols-12 md:gap-6">
          <div className="md:col-span-6">
            <p className="label mb-6" data-reveal="up">
              {index(1, locale)} — {s.eyebrow}
            </p>
            <h2
              data-split
              className="text-h2 font-semibold tracking-[-0.035em] text-text rtl:tracking-normal"
            >
              <Accent text={s.title} />
            </h2>
          </div>
          <p
            data-reveal="up"
            data-delay="0.15"
            className="text-flow text-lead text-muted md:col-span-5 md:col-start-8 md:self-end"
          >
            {s.body}
          </p>
        </div>

        <div
          ref={stage}
          data-reveal="up"
          className="relative mt-14 h-[34rem] touch-pan-y select-none overflow-hidden rounded-[1.75rem] border border-line bg-bg-elev shadow-[var(--shadow)] md:mt-20 md:h-[36rem]"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          style={{ cursor: "ew-resize" }}
        >
          {/* ---------- frontend layer */}
          <div className="absolute inset-0 grid place-items-center p-3 sm:p-5 md:p-10">
            <FrontMock dict={dict} locale={locale} step={step} />
          </div>

          {/* ---------- backend layer */}
          <div
            className="absolute inset-0 grid place-items-center bg-bg-sunk p-3 sm:p-5 md:p-10"
            style={{ clipPath: clip }}
          >
            <BackMock step={step} />
          </div>

          {/* corner tags */}
          <span className="label pointer-events-none absolute start-5 top-5 rounded-full border border-line bg-bg/70 px-3 py-1.5 backdrop-blur md:start-6 md:top-6">
            {s.front}
          </span>
          <span className="label pointer-events-none absolute end-5 top-5 rounded-full border border-line bg-bg/70 px-3 py-1.5 backdrop-blur md:end-6 md:top-6">
            {s.back}
          </span>

          {/* divider + handle */}
          <div
            className="pointer-events-none absolute inset-y-0 w-px bg-accent"
            style={{ insetInlineStart: `${pos}%` }}
          >
            <button
              type="button"
              role="slider"
              aria-label={s.handle}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(pos)}
              aria-valuetext={`${s.front} ${Math.round(pos)}%`}
              onKeyDown={onKey}
              className="pointer-events-auto absolute top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-accent text-accent-ink shadow-[0_0_0_6px_var(--accent-soft),0_10px_30px_-8px_var(--accent-glow)] transition-transform duration-300 hover:scale-105 rtl:translate-x-1/2"
              style={{ insetInlineStart: 0 }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M7 6 3 10l4 4M13 6l4 4-4 4" />
              </svg>
            </button>
            <span
              className={`label pointer-events-none absolute top-[calc(50%+2.5rem)] -translate-x-1/2 whitespace-nowrap rounded-full bg-bg/80 px-3 py-1 text-text backdrop-blur transition-opacity duration-500 rtl:translate-x-1/2 ${touched ? "opacity-0" : "opacity-100"}`}
            >
              {s.hint}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function FrontMock({
  dict,
  locale,
  step,
}: {
  dict: Dict;
  locale: Locale;
  step: number;
}) {
  const m = dict.sides.mock;
  const syncing = step > 0 && step < 7;
  return (
    <div
      className="flex min-h-[25rem] w-full max-w-[34rem] flex-col rounded-2xl border border-line bg-bg p-4 shadow-[var(--shadow)] sm:min-h-[23.5rem] sm:p-5 md:p-7"
      aria-hidden="true"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-body font-semibold text-text">{m.title}</p>
          <p className="mt-1 text-small text-muted">{m.subtitle}</p>
        </div>
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-soft text-accent">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <rect x="3.5" y="5" width="17" height="15" rx="2" />
            <path d="M3.5 10h17M8 3v4M16 3v4" />
          </svg>
        </span>
      </div>

      <div className="mt-6 grid grid-cols-7 gap-1.5 md:gap-2">
        {PRICES.map((p, i) => (
          <div
            key={i}
            className={`rounded-lg border px-1 py-2.5 text-center transition-colors duration-500 ${i >= 4 && i <= 5 ? "border-accent/40 bg-accent-soft" : "border-line"}`}
          >
            <p className="truncate text-[0.6875rem] leading-4 text-muted">
              {m.days[i]}
            </p>
            <p className="mt-1 text-small font-semibold tabular-nums text-text">
              {digits(p.toFixed(1), locale)}
              <span className="text-[0.625rem] font-normal text-muted">
                {m.currency}
              </span>
            </p>
          </div>
        ))}
      </div>

      <div className="mb-6 mt-6 flex flex-wrap gap-1.5">
        {m.platforms.map((name, i) => {
          const done = step > i;
          return (
            <span
              key={name}
              className={`inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-[0.75rem] transition-all duration-500 ${
                done
                  ? "border-ok/40 bg-ok/10 text-text"
                  : "border-line text-muted"
              }`}
            >
              <span
                className={`grid size-3.5 place-items-center rounded-full transition-all duration-500 ${done ? "bg-ok text-bg" : "bg-line"}`}
              >
                {done && <Check width={10} height={10} strokeWidth={3} />}
              </span>
              {name}
            </span>
          );
        })}
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-5">
        <p className="text-small tabular-nums text-muted">
          {step === 7
            ? m.synced
            : `${digits(step, locale)} / ${digits(7, locale)}`}
        </p>
        <span
          className={`inline-flex h-10 items-center gap-2 rounded-full px-4 text-small font-semibold transition-colors duration-500 ${
            step === 7 ? "bg-ok/15 text-ok" : "bg-accent text-accent-ink"
          }`}
        >
          {syncing && (
            <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
          )}
          {step === 7 ? <Check width={16} height={16} /> : null}
          {step === 7 ? m.synced : m.button}
        </span>
      </div>
    </div>
  );
}

/** Same footprint as the UI card, so dragging compares the two area by area. Lines stay ≤ 34 columns so the card fits a 375px phone. */
function BackMock({ step }: { step: number }) {
  return (
    <div
      className="code flex min-h-[25rem] w-full max-w-[34rem] flex-col justify-center overflow-hidden rounded-2xl border border-line bg-bg-elev p-4 text-[0.6875rem] leading-[1.6] text-muted sm:grid sm:min-h-[23.5rem] sm:grid-cols-[auto_1fr] sm:content-center sm:gap-x-6 sm:p-5 sm:text-[0.75rem] md:p-7"
      aria-hidden="true"
    >
      {/* phones: stacked; wider screens: code on the left, delivery log on the right */}
      <div>
        <pre className="whitespace-pre">
          <span className="f">PUT</span> /v3/listings/
          <span className="n">1042</span>/calendar{"\n"}
          {"{ "}
          <span className="k">&quot;from&quot;</span>:{" "}
          <span className="s">&quot;2026-12-07&quot;</span>,{"\n"}
          {"  "}
          <span className="k">&quot;nights&quot;</span>:{" "}
          <span className="n">7</span>,{"\n"}
          {"  "}
          <span className="k">&quot;prices&quot;</span>: [
          <span className="n">4.2</span>, <span className="n">4.2</span>,{" "}
          <span className="n">4.6</span>,{"\n"}
          {"    "}
          <span className="n">5.1</span>, <span className="n">6.8</span>,{" "}
          <span className="n">6.8</span>, <span className="n">4.4</span>] {"}"}
        </pre>
        <pre className="mt-3 whitespace-pre border-t border-line pt-3 sm:mt-4 sm:pt-4">
          <span className="c">{"// one task per platform, retried"}</span>
          {"\n"}
          <span className="k">for</span> _, p :={" "}
          <span className="k">range</span> adapters {"{"}
          {"\n"}
          {"  "}t := tasks.<span className="f">UpdateCalendar</span>(p, req)
          {"\n"}
          {"  "}q.<span className="f">Enqueue</span>(t, asynq.
          <span className="f">MaxRetry</span>(<span className="n">5</span>))
          {"\n"}
          {"}"}
        </pre>
      </div>
      <ul className="mt-3 grid grid-cols-2 content-start gap-x-4 border-t border-line pt-3 sm:mt-0 sm:grid-cols-1 sm:gap-y-1 sm:border-s sm:border-t-0 sm:ps-6 sm:pt-0">
        {SLUGS.map((slug, i) => (
          <li
            key={slug}
            className={`flex gap-2 tabular-nums transition-all duration-500 ${step > i ? "opacity-100" : "opacity-25"}`}
          >
            <span className={step > i ? "text-ok" : "text-faint"}>
              {step > i ? "✓" : "·"}
            </span>
            <span className="text-text">{slug}</span>
            <span className="ms-auto">
              {step > i ? `${LATENCY[i]}ms` : "…"}
            </span>
          </li>
        ))}
        <li
          className={`flex gap-2 transition-opacity duration-500 ${step === 7 ? "opacity-100" : "opacity-0"}`}
        >
          <span className="k">synced</span> <span className="n">7</span>/
          <span className="n">7</span>
        </li>
      </ul>
    </div>
  );
}
