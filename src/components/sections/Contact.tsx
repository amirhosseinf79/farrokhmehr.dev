"use client";

import { useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { index, type Locale } from "@/i18n";
import type { Dict } from "@/content/site";
import { pdf, resume, resumeFor } from "@/content/resume";
import { openMail, revealEmail, useEmail } from "@/lib/email";
import { Accent } from "@/components/ui/Accent";
import { ArrowUpRight, Check, Copy, Download, Github, Linkedin, Mail } from "@/components/ui/Icons";

export function Contact({ locale, dict }: { locale: Locale; dict: Dict }) {
  const c = dict.contact;
  const email = useEmail();
  const [copied, setCopied] = useState(false);
  const toast = useRef<HTMLSpanElement>(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(revealEmail());
      setCopied(true);
      if (toast.current) gsap.fromTo(toast.current, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "expo.out" });
      setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = `mailto:${revealEmail()}`;
    }
  };

  const links = [
    { href: `https://${resume.contact.github}`, label: "GitHub", handle: "amirhosseinf79", Icon: Github },
    { href: `https://www.${resume.contact.linkedin}`, label: "LinkedIn", handle: "amirhosseinf79", Icon: Linkedin },
  ];

  return (
    <section id="contact" className="section-pad relative overflow-clip border-t border-line">
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-1/3 start-1/2 -z-10 size-[70vmax] -translate-x-1/2 rounded-full bg-accent opacity-[0.06] blur-[140px] rtl:translate-x-1/2" />
      <div className="shell">
        <p className="label mb-6" data-reveal="up">
          {index(5, locale)} — {c.eyebrow}
        </p>
        <h2 data-split className="max-w-[16ch] text-[clamp(2.75rem,1.6rem+5vw,7rem)] font-semibold leading-[0.98] tracking-[-0.04em] text-text rtl:leading-[1.4] rtl:tracking-normal">
          <Accent text={c.title} />
        </h2>

        <div className="mt-14 grid gap-12 md:mt-20 md:grid-cols-12 md:gap-6">
          <div className="md:col-span-6">
            <p data-reveal="up" className="text-flow max-w-[32rem] text-lead text-muted">{c.body}</p>
            {c.overlap && (
              <p data-reveal="up" className="mt-3 max-w-[32rem] text-small text-faint">
                {c.overlap}
              </p>
            )}

            {/* The address is too long to share a line with the round copy button in a
                narrow column, so there the two stack and the copy button says what it does. */}
            <div data-reveal="up" className="@container mt-10">
              <div className="flex flex-col gap-3 @md:flex-row @md:flex-wrap @md:items-center">
                <a
                  href={email ? `mailto:${email}` : "#contact"}
                  onClick={openMail}
                  className="group inline-flex h-14 min-w-0 items-center justify-center gap-3 rounded-full bg-accent pe-6 ps-5 text-small font-semibold text-accent-ink transition-transform duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-0.5 @md:justify-start sm:text-body @max-md:gap-2.5 @max-md:px-4 @max-md:text-[0.8125rem]"
                >
                  <Mail className="shrink-0" />
                  {email ? (
                    <span className="truncate" dir="ltr">{email}</span>
                  ) : (
                    <span className="truncate">{c.emailCta}</span>
                  )}
                </a>
                <button
                  type="button"
                  onClick={copy}
                  aria-label={c.copy}
                  className="relative inline-flex h-12 items-center justify-center gap-2.5 rounded-full border border-line-strong px-6 text-small font-medium text-text transition-colors duration-300 hover:border-accent hover:text-accent @md:size-14 @md:px-0"
                >
                  {copied ? <Check /> : <Copy />}
                  <span className="@md:hidden">{copied ? c.copied : c.copy}</span>
                </button>
                <span ref={toast} role="status" aria-live="polite" className={`text-small text-ok ${copied ? "@max-md:sr-only" : "sr-only"}`}>
                  {copied ? c.copied : ""}
                </span>
              </div>
            </div>

            <ul className="mt-10 flex flex-wrap gap-3" data-reveal="up" data-reveal-stagger>
              {links.map(({ href, label, handle, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener me"
                    className="group inline-flex h-12 items-center gap-3 rounded-full border border-line-strong px-5 text-small text-text transition-colors duration-300 hover:border-accent hover:text-accent"
                  >
                    <Icon />
                    <span className="font-medium">{label}</span>
                    <span className="font-mono text-muted" dir="ltr">{handle}</span>
                    <ArrowUpRight width={16} height={16} className="text-muted transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div id="resumes" className="scroll-mt-28 md:col-span-5 md:col-start-8">
            <p className="label mb-4" data-reveal="up">{c.resumes}</p>
            <ul className="border-t border-line" data-reveal="up" data-reveal-stagger>
              {(["frontend", "backend"] as const).flatMap((v) =>
                (["en", "fa"] as const).map((l) => (
                  <li key={`${v}-${l}`} className="border-b border-line">
                    <a
                      href={pdf(v, l)}
                      download
                      className="group flex items-center justify-between gap-4 py-5 transition-colors duration-300"
                    >
                      <span>
                        <span className="block text-body font-semibold text-text transition-colors duration-300 group-hover:text-accent">
                          {c.variant[v]}
                        </span>
                        <span className="text-small text-muted">
                          {c.lang[l]} · <span dir="ltr">{resumeFor(locale).variants[v].tagline}</span>
                        </span>
                      </span>
                      <span className="grid size-11 shrink-0 place-items-center rounded-full border border-line-strong text-text transition-all duration-500 ease-[var(--ease-out-expo)] group-hover:border-accent group-hover:bg-accent group-hover:text-accent-ink">
                        <Download className="transition-transform duration-500 group-hover:translate-y-0.5" />
                      </span>
                    </a>
                  </li>
                )),
              )}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
