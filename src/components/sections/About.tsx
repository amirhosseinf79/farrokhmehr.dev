"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { index, type Locale } from "@/i18n";
import type { Dict } from "@/content/site";
import { resumeFor } from "@/content/resume";
import { Accent } from "@/components/ui/Accent";

export function About({ locale, dict }: { locale: Locale; dict: Dict }) {
  const a = dict.about;
  const r = resumeFor(locale);
  const frame = useRef<HTMLDivElement>(null);

  // The portrait drifts slightly slower than the page: depth, kept subtle.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference) and (min-width: 768px)", () => {
        gsap.fromTo(
          "[data-portrait]",
          { yPercent: -6, scale: 1.12 },
          { yPercent: 6, scale: 1.12, ease: "none", scrollTrigger: { trigger: frame.current, start: "top bottom", end: "bottom top", scrub: true } },
        );
      });
      return () => mm.revert();
    },
    { scope: frame },
  );

  return (
    <section id="about" className="section-pad relative border-t border-line">
      <div className="shell grid gap-14 md:grid-cols-12 md:gap-6">
        <div className="md:col-span-5 lg:col-span-4">
          <div ref={frame} data-reveal="clip" className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] border border-line bg-bg-elev">
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-sized WebP */}
            <img
              data-portrait
              src="/images/portrait-600.webp"
              srcSet="/images/portrait-480.webp 480w, /images/portrait-600.webp 600w"
              sizes="(min-width: 1024px) 30vw, (min-width: 768px) 40vw, 90vw"
              width={600}
              height={750}
              alt={a.portraitAlt}
              loading="lazy"
              decoding="async"
              className="size-full object-cover"
            />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg/40 via-transparent to-transparent" />
          </div>
        </div>

        <div className="md:col-span-7 md:col-start-6 lg:col-span-6 lg:col-start-6">
          <p className="label mb-6" data-reveal="up">
            {index(4, locale)} — {a.eyebrow}
          </p>
          <h2 data-split className="text-h2 font-semibold tracking-[-0.035em] text-text rtl:tracking-normal">
            <Accent text={a.title} />
          </h2>
          <div className="mt-10 space-y-6" data-reveal="up" data-reveal-stagger>
            {a.body.map((p, i) => (
              <p key={i} className={`text-flow ${i === 0 ? "text-lead text-text" : "text-body text-muted"}`}>
                {p}
              </p>
            ))}
          </div>

          <dl className="mt-14 grid gap-x-6 gap-y-10 border-t border-line pt-10 sm:grid-cols-2" data-reveal="up" data-reveal-stagger>
            <div className="sm:col-span-2">
              <dt className="label mb-4">{a.education}</dt>
              {r.education.map((e) => (
                <dd key={e.degree} className="mb-4 last:mb-0">
                  <p className="text-body font-semibold text-text">{e.degree}</p>
                  <p className="text-small text-muted">
                    {e.school} · {e.date}
                  </p>
                </dd>
              ))}
            </div>
            <div>
              <dt className="label mb-4">{a.languages}</dt>
              <dd className="text-small text-text">{r.languages}</dd>
            </div>
            <div>
              <dt className="label mb-4">{a.based}</dt>
              <dd className="text-small text-text">{r.location}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
