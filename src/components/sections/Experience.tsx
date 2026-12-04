"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { index, type Locale } from "@/i18n";
import type { Dict } from "@/content/site";
import { resume, resumeFor } from "@/content/resume";
import { liveFor } from "@/content/live";
import { ArrowUpRight } from "@/components/ui/Icons";
import { Accent } from "@/components/ui/Accent";

/** Timeline whose spine draws itself as you read down it. */
export function Experience({ locale, dict }: { locale: Locale; dict: Dict }) {
  const e = dict.experience;
  const r = resumeFor(locale);
  const jobs = r.variants.frontend.experience;
  const list = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-spine]",
          { scaleY: 0 },
          { scaleY: 1, ease: "none", scrollTrigger: { trigger: list.current, start: "top 70%", end: "bottom 70%", scrub: 0.6 } },
        );
        gsap.utils.toArray<HTMLElement>("[data-dot]").forEach((dot) =>
          gsap.fromTo(dot, { scale: 0.3, opacity: 0.4 }, {
            scale: 1,
            opacity: 1,
            duration: 0.5,
            ease: "back.out(3)",
            scrollTrigger: { trigger: dot, start: "top 70%", toggleActions: "play none none reverse" },
          }),
        );
      });
      return () => mm.revert();
    },
    { scope: list, dependencies: [locale] },
  );

  // Toolkit: frontend and backend skill groups side by side
  const groups = (["frontend", "backend"] as const).map((k) => ({ key: k, skills: r.variants[k].skills }));

  return (
    <section id="experience" className="section-pad relative border-t border-line">
      <div className="shell">
        <div className="grid gap-8 md:grid-cols-12 md:gap-6">
          <div className="md:col-span-7">
            <p className="label mb-6" data-reveal="up">
              {index(3, locale)} — {e.eyebrow}
            </p>
            <h2 data-split className="text-h2 font-semibold tracking-[-0.035em] text-text rtl:tracking-normal">
              <Accent text={e.title} />
            </h2>
          </div>
        </div>

        <ol ref={list} className="relative mt-16 md:mt-24">
          {/* spine */}
          <span aria-hidden="true" className="absolute inset-y-0 start-[5px] w-px bg-line md:start-[calc(25%+5px)]" />
          <span data-spine aria-hidden="true" className="absolute inset-y-0 start-[5px] w-px origin-top bg-accent md:start-[calc(25%+5px)]" />

          {jobs.map((job, i) => (
            <li key={i} className="relative grid gap-2 pb-12 ps-8 last:pb-0 md:grid-cols-4 md:gap-0 md:ps-0">
              <p className="label pt-1.5 md:pe-10 md:text-end" data-reveal="fade">
                {job.date}
              </p>
              <span data-dot aria-hidden="true" className="absolute start-0 top-2.5 size-[11px] rounded-full border-2 border-bg bg-accent md:start-[25%]" />
              <div className="md:col-span-3 md:ps-12" data-reveal="up">
                <h3 className="text-h3 font-semibold tracking-tight text-text">
                  {job.title} <span className="font-normal text-muted">·</span>{" "}
                  {(() => {
                    // companies whose product is live link to it (matched by the English name)
                    const live = liveFor(resume.locales.en.variants.frontend.experience[i].company);
                    return live ? (
                      <a href={live.url} target="_blank" rel="noopener" className="group/co inline-flex items-baseline gap-1 text-accent underline decoration-accent/30 underline-offset-[6px] transition-colors hover:decoration-accent">
                        {job.company}
                        <ArrowUpRight width={18} height={18} className="self-center transition-transform group-hover/co:-translate-y-0.5 rtl:-scale-x-100" />
                      </a>
                    ) : (
                      <span className="text-accent">{job.company}</span>
                    );
                  })()}
                </h3>
                <p className="mt-1 text-small text-faint">{job.type}</p>
                <p className="text-flow mt-3 max-w-[40rem] text-body text-muted">{job.scope}</p>
              </div>
            </li>
          ))}
        </ol>

        <p data-reveal="up" className="mt-14 border-t border-line pt-8 text-small text-muted md:ms-[25%] md:ps-12">
          <span className="font-semibold text-text">{e.earlier}:</span> {r.earlier}
        </p>

        {/* toolkit */}
        <div className="mt-28 md:mt-40">
          <div className="flex items-end justify-between gap-6 border-b border-line pb-6">
            <h3 data-split className="text-h3 font-semibold tracking-tight text-text">{e.toolkit}</h3>
          </div>
          <div className="grid gap-x-6 md:grid-cols-2">
            {groups.map((g) => (
              <dl key={g.key} className="divide-y divide-line" data-reveal="up" data-reveal-stagger>
                <div className="pb-4 pt-8">
                  <dt className="label text-accent">{e.toolkitGroups[g.key]}</dt>
                </div>
                {g.skills.map((s) => (
                  <div key={s.group} className="grid gap-1 py-5 sm:grid-cols-3 sm:gap-6">
                    <dt className="text-small font-semibold text-text">{s.group}</dt>
                    <dd className="text-small text-muted sm:col-span-2">{s.items}</dd>
                  </div>
                ))}
              </dl>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
