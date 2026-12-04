"use client";

import { useRef } from "react";
import { gsap, useGSAP, EASE } from "@/lib/gsap";
import type { Locale } from "@/i18n";
import type { Dict } from "@/content/site";
import { resume } from "@/content/resume";
import { useScrollTo } from "@/components/motion/SmoothScroll";
import { ResumeMenu } from "@/components/chrome/ResumeMenu";
import { ArrowDown, Download, Github, Linkedin } from "@/components/ui/Icons";
import { SignalField } from "./SignalField";
import { TehranClock } from "./TehranClock";

/**
 * Latin names rise letter by letter; Persian rises as whole words so letters stay
 * joined. The mask is taller for Persian: its ascenders, dots and descenders reach
 * well beyond a Latin line box.
 */
function Glyphs({ text, locale }: { text: string; locale: Locale }) {
  const fa = locale === "fa";
  const units = fa ? text.split(" ") : Array.from(text);
  return (
    <span
      aria-hidden="true"
      // The mask reaches past the line box (clip-path insets are negative) instead of
      // padding it, so line spacing stays exactly the font's leading.
      className={`block ${fa ? "[clip-path:inset(-0.6em_-0.2em_-0.34em_-0.2em)]" : "[clip-path:inset(-0.3em_-0.1em_-0.14em_-0.1em)]"}`}
    >
      {units.map((u, i) => (
        <span key={i} data-glyph className="inline-block align-top will-change-transform">
          {u === " " ? " " : u}
          {fa && i < units.length - 1 ? " " : null}
        </span>
      ))}
    </span>
  );
}

export function Hero({ locale, dict }: { locale: Locale; dict: Dict }) {
  const root = useRef<HTMLElement>(null);
  const scrollTo = useScrollTo();
  const h = dict.hero;
  const fa = locale === "fa";

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(root);
        const tl = gsap.timeline({ delay: 0.2, defaults: { ease: EASE.out } });
        tl.set(q("[data-hero-hide]"), { visibility: "visible" })
          .fromTo(q("[data-field]"), { opacity: 0 }, { opacity: 1, duration: 2.4, ease: "power2.out" }, 0)
          .from(q("[data-name-1] [data-glyph]"), { yPercent: 120, duration: 1.3, stagger: 0.035 }, 0.1)
          .from(q("[data-name-2] [data-glyph]"), { yPercent: 120, duration: 1.3, stagger: 0.035 }, 0.28)
          .from(q("[data-hero-line]"), { scaleX: 0, duration: 1.6, ease: EASE.inOut }, 0.5)
          .from(q("[data-hero-in]"), { opacity: 0, y: 20, duration: 1.1, stagger: 0.07 }, 0.85);

        // On scroll the name drifts up and the field dims: depth without a parallax gimmick.
        gsap.to(q("[data-name]"), {
          yPercent: -14,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
        // Its own layer: the intro fades [data-field] in, scrolling dims this one. Two tweens
        // on one element's opacity would capture each other's start values.
        gsap.fromTo(
          q("[data-field-dim]"),
          { opacity: 1 },
          {
            opacity: 0.35,
            ease: "none",
            immediateRender: false,
            scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [locale] },
  );

  // Animated wrappers never carry CSS transitions themselves (GSAP and a CSS
  // transition on the same transform fight, leaving buttons misaligned).
  return (
    <section ref={root} id="top" className="relative isolate flex min-h-[100svh] flex-col overflow-clip pt-16 md:pt-20">
      {/* The network is strongest away from the name: right in English, left in Persian. */}
      <div data-field className="absolute inset-0 -z-10 [mask-image:radial-gradient(120%_90%_at_70%_35%,#000_30%,transparent_80%)] rtl:[mask-image:radial-gradient(120%_90%_at_30%_35%,#000_30%,transparent_80%)]">
        <div data-field-dim className="size-full">
          <SignalField className="size-full" />
        </div>
      </div>
      {/* soft warm light, echoing the bokeh in the portrait */}
      <div aria-hidden="true" className="pointer-events-none absolute -z-10 end-[-10%] top-[-20%] size-[60vmax] rounded-full bg-accent opacity-[0.07] blur-[120px]" />

      <div data-hero-hide className="shell flex flex-1 flex-col pb-8 md:pb-10">
        <div className="mt-6 flex items-center justify-between gap-4 md:mt-10">
          <div data-hero-in>
            <p className="inline-flex items-center gap-3 rounded-full border border-line bg-bg-elev/60 py-2 pe-4 ps-3 text-small text-text backdrop-blur">
              <span className="relative grid size-2.5 place-items-center" aria-hidden="true">
                <span className="absolute inset-0 animate-ping rounded-full bg-ok opacity-60" />
                <span className="relative size-2 rounded-full bg-ok" />
              </span>
              {h.status}
            </p>
          </div>
          <div data-hero-in className="hidden items-center gap-5 sm:flex">
            <p className="label">
              {dict.footer.time} · <TehranClock locale={locale} />
            </p>
            <span className="h-4 w-px bg-line-strong" aria-hidden="true" />
            <a href={`https://${resume.contact.github}`} target="_blank" rel="noopener me" aria-label="GitHub" className="text-muted transition-colors hover:text-accent">
              <Github />
            </a>
            <a href={`https://www.${resume.contact.linkedin}`} target="_blank" rel="noopener me" aria-label="LinkedIn" className="text-muted transition-colors hover:text-accent">
              <Linkedin />
            </a>
          </div>
        </div>

        <div className="mt-auto pt-12">
          <p data-hero-in className="label mb-5 md:mb-7">
            {h.eyebrow}
          </p>

          <h1
            data-name
            aria-label={`${h.first} ${h.last}`}
            className={`text-display text-text ${fa ? "font-bold leading-[1.06] tracking-normal" : "font-semibold tracking-[-0.045em]"}`}
          >
            <span data-name-1 className="block">
              <Glyphs text={h.first} locale={locale} />
            </span>
            <span data-name-2 className={`block text-accent ${fa ? "" : "font-serif font-normal italic tracking-[-0.02em]"}`}>
              <Glyphs text={h.last} locale={locale} />
            </span>
          </h1>

          <div data-hero-line className="mt-8 h-px origin-[0%_50%] bg-line-strong md:mt-10 rtl:origin-[100%_50%]" />

          <div className="mt-7 grid gap-7 md:mt-8 md:grid-cols-12 md:items-end md:gap-6">
            <div className="md:col-span-7 lg:col-span-6">
              <p data-hero-in className="text-flow max-w-[36rem] text-lead text-text">
                {h.lead}
              </p>
              <p data-hero-in className="text-flow mt-3 max-w-[36rem] text-body text-muted">
                {h.sub}
              </p>
            </div>
            <div className="relative z-20 flex flex-wrap items-center gap-3 md:col-span-5 md:justify-end lg:col-span-6">
              <div data-hero-in>
                <a
                  href="#work"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo("work");
                  }}
                  className="group inline-flex h-12 items-center gap-3 rounded-full bg-accent px-6 text-small font-semibold text-accent-ink transition-transform duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-0.5"
                >
                  {h.ctaWork}
                  <ArrowDown className="transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-y-0.5" />
                </a>
              </div>
              <div data-hero-in>
                <ResumeMenu
                  locale={locale}
                  dict={dict}
                  align="end"
                  side="top"
                  trigger={
                    <span className="inline-flex h-12 items-center gap-2.5 rounded-full border border-line-strong bg-bg/40 px-6 text-small font-medium text-text backdrop-blur transition-colors duration-300 hover:border-accent hover:text-accent">
                      <Download width={18} height={18} />
                      {h.ctaResume}
                    </span>
                  }
                />
              </div>
            </div>
          </div>

          {/* At a glance: what a recruiter checks first, before reading anything else */}
          <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-line pt-6 sm:grid-cols-3 md:mt-10 lg:grid-cols-5">
            {dict.facts.map((f) => (
              <div key={f.k} data-hero-in>
                <dt className="label">{f.k}</dt>
                <dd className="mt-1.5 text-small font-medium text-text">{f.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
