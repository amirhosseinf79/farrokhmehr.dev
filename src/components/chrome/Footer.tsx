"use client";

import type { Locale } from "@/i18n";
import type { Dict } from "@/content/site";
import { resume } from "@/content/resume";
import { openMail, useEmail } from "@/lib/email";
import { TehranClock } from "@/components/hero/TehranClock";
import { useScrollTo } from "@/components/motion/SmoothScroll";

export function Footer({ locale, dict }: { locale: Locale; dict: Dict }) {
  const f = dict.footer;
  const scrollTo = useScrollTo();
  const email = useEmail();
  const links = [
    { href: email ? `mailto:${email}` : "#contact", label: "Email" },
    { href: `https://${resume.contact.github}`, label: "GitHub" },
    { href: `https://www.${resume.contact.linkedin}`, label: "LinkedIn" },
  ];
  return (
    <footer className="border-t border-line">
      <div className="shell grid gap-6 py-10 text-small text-muted md:grid-cols-3 md:items-center">
        <p>{f.rights}</p>
        <ul className="flex gap-6 md:justify-center">
          {links.map((l) => (
            <li key={l.label}>
              <a
                href={l.href}
                {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener me" } : { onClick: openMail })}
                className="transition-colors hover:text-accent">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between gap-6 md:justify-end">
          <p className="label">
            {f.time} · <TehranClock locale={locale} />
          </p>
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              scrollTo(0);
            }}
            className="transition-colors hover:text-accent"
          >
            {f.top} ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
