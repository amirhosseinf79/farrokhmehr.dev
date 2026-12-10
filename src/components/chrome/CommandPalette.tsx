"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { otherLocale, type Locale } from "@/i18n";
import type { Dict } from "@/content/site";
import { pdf, resume, type VariantKey } from "@/content/resume";
import { toggleTheme } from "@/lib/theme";
import { revealEmail, useEmail } from "@/lib/email";
import { useLenis, useScrollTo } from "@/components/motion/SmoothScroll";
import { goToLocale } from "./LanguageTransition";
import { ArrowUpRight, Check, Copy, Download, Github, Linkedin, Mail } from "@/components/ui/Icons";

const EVENT = "palette:open";
export const openPalette = () => window.dispatchEvent(new Event(EVENT));

type Item = {
  id: string;
  group: keyof Dict["palette"]["groups"];
  label: string;
  hint?: string;
  keywords: string;
  icon?: React.ReactNode;
  run: () => void | "keep";
};

/** Keyboard shortcut label for this platform. */
export function useShortcutLabel() {
  const [label, setLabel] = useState("Ctrl K");
  useEffect(() => {
    const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
    const id = requestAnimationFrame(() => setLabel(mac ? "⌘K" : "Ctrl K"));
    return () => cancelAnimationFrame(id);
  }, []);
  return label;
}

/**
 * Ctrl/⌘ + K: every section, all four resumes, copy-email, language and theme in one
 * searchable list. Fully keyboard-driven (combobox + listbox pattern).
 */
export function CommandPalette({ locale, dict }: { locale: Locale; dict: Dict }) {
  const p = dict.palette;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const overlay = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const restoreFocus = useRef<HTMLElement | null>(null);
  const listId = useId();
  const scrollTo = useScrollTo();
  const lenis = useLenis();
  const email = useEmail();

  const close = useCallback(() => setOpen(false), []);

  const items = useMemo<Item[]>(() => {
    const go = (id: keyof Dict["nav"], section: string): Item => ({
      id: `go-${section}`,
      group: "go",
      label: dict.nav[id],
      keywords: `${section} ${dict.nav[id]}`,
      run: () => scrollTo(section),
    });
    const download = (v: VariantKey, l: Locale): Item => ({
      id: `cv-${v}-${l}`,
      group: "resume",
      label: `${dict.resumeMenu[v]} · ${dict.resumeMenu[l]}`,
      hint: "PDF",
      keywords: `resume cv pdf رزومه ${v} ${l} ${dict.resumeMenu[v]}`,
      icon: <Download width={16} height={16} />,
      run: () => {
        const a = document.createElement("a");
        a.href = pdf(v, l);
        a.download = "";
        a.click();
      },
    });
    return [
      go("work", "work"),
      go("experience", "experience"),
      go("about", "about"),
      go("contact", "contact"),
      download("frontend", "en"),
      download("frontend", "fa"),
      download("backend", "en"),
      download("backend", "fa"),
      {
        id: "copy-email",
        group: "actions",
        label: p.copyEmail,
        hint: email ?? undefined,
        keywords: "email mail copy ایمیل",
        icon: <Copy width={16} height={16} />,
        run: () => {
          navigator.clipboard?.writeText(revealEmail()).then(() => setCopied(true));
          return "keep";
        },
      },
      {
        id: "lang",
        group: "actions",
        label: p.switchLang,
        keywords: "language persian english farsi زبان فارسی انگلیسی",
        run: () => {
          const o = otherLocale(locale);
          goToLocale(`/${o}/`, o);
        },
      },
      {
        id: "theme",
        group: "actions",
        label: p.toggleTheme,
        keywords: "theme dark light mode تم تیره روشن",
        run: () => toggleTheme(),
      },
      {
        id: "mail",
        group: "links",
        label: "Email",
        hint: email ?? undefined,
        keywords: "email mail ایمیل",
        icon: <Mail width={16} height={16} />,
        run: () => void (window.location.href = `mailto:${revealEmail()}`),
      },
      {
        id: "github",
        group: "links",
        label: "GitHub",
        hint: "amirhosseinf79",
        keywords: "github code گیت‌هاب",
        icon: <Github width={16} height={16} />,
        run: () => void window.open(`https://${resume.contact.github}`, "_blank", "noopener"),
      },
      {
        id: "linkedin",
        group: "links",
        label: "LinkedIn",
        hint: "amirhosseinf79",
        keywords: "linkedin لینکدین",
        icon: <Linkedin width={16} height={16} />,
        run: () => void window.open(`https://www.${resume.contact.linkedin}`, "_blank", "noopener"),
      },
    ];
  }, [dict, p, locale, scrollTo, email]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? items.filter((i) => `${i.label} ${i.hint ?? ""} ${i.keywords}`.toLowerCase().includes(q)) : items;
  }, [items, query]);

  // open / close: shortcut, header button, Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener(EVENT, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(EVENT, onOpen);
    };
  }, []);

  useEffect(() => {
    const el = overlay.current;
    if (!el) return;
    if (open) {
      restoreFocus.current = document.activeElement as HTMLElement | null;
      lenis?.stop();
      gsap.set(el, { display: "flex" });
      if (!prefersReducedMotion()) {
        gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power2.out" });
        gsap.fromTo(panel.current, { y: -14, scale: 0.98 }, { y: 0, scale: 1, duration: 0.5, ease: "expo.out" });
      }
      requestAnimationFrame(() => input.current?.focus());
    } else {
      lenis?.start();
      gsap.to(el, {
        opacity: 0,
        duration: 0.2,
        ease: "power2.in",
        onComplete: () => {
          gsap.set(el, { display: "none" });
          setQuery("");
          setActive(0);
          setCopied(false);
        },
      });
      restoreFocus.current?.focus?.({ preventScroll: true });
    }
  }, [open, lenis]);

  const run = (item: Item | undefined) => {
    if (!item) return;
    const keep = item.run();
    if (keep !== "keep") close();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (filtered.length ? (a + 1) % filtered.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (filtered.length ? (a - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      run(filtered[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
  };

  // keep the active option in view
  useEffect(() => {
    document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, listId]);

  let lastGroup = "";
  return (
    <div
      ref={overlay}
      style={{ display: "none" }}
      className="fixed inset-0 z-[65] items-start justify-center bg-bg/60 px-4 pt-[14vh] backdrop-blur-md"
      onPointerDown={(e) => e.target === overlay.current && close()}
    >
      <div ref={panel} role="dialog" aria-modal="true" aria-label={p.open} className="w-full max-w-[36rem] overflow-hidden rounded-2xl border border-line bg-bg-elev shadow-[0_40px_100px_-30px_rgb(0_0_0/0.6)]">
        <div className="flex items-center gap-3 border-b border-line px-5">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="shrink-0 text-muted" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" />
            <path d="m20 20-4.2-4.2" />
          </svg>
          <input
            ref={input}
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={filtered[active] ? `${listId}-${active}` : undefined}
            aria-autocomplete="list"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder={p.placeholder}
            className="h-14 min-w-0 flex-1 bg-transparent text-body text-text outline-none placeholder:text-faint"
          />
          <kbd className="label rounded-md border border-line px-1.5 py-0.5">Esc</kbd>
        </div>

        <ul id={listId} role="listbox" aria-label={p.open} className="max-h-[min(26rem,55vh)] overflow-y-auto p-2" data-lenis-prevent>
          {filtered.length === 0 && <li className="px-3 py-8 text-center text-small text-muted">{p.empty}</li>}
          {filtered.map((item, i) => {
            const header = item.group !== lastGroup ? p.groups[item.group] : null;
            lastGroup = item.group;
            const isActive = i === active;
            const done = item.id === "copy-email" && copied;
            return (
              <li key={item.id} role="presentation">
                {header && <p className="label px-3 pb-1.5 pt-3">{header}</p>}
                <div
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={isActive}
                  onPointerMove={() => setActive(i)}
                  onClick={() => run(item)}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-small transition-colors duration-150 ${
                    isActive ? "bg-accent-soft text-text" : "text-muted"
                  }`}
                >
                  <span className={`grid size-7 shrink-0 place-items-center rounded-lg border ${isActive ? "border-accent/40 text-accent" : "border-line"}`}>
                    {done ? <Check width={16} height={16} /> : item.icon ?? <ArrowUpRight width={16} height={16} className="rtl:-scale-x-100" />}
                  </span>
                  <span className="min-w-0 flex-1 truncate font-medium text-text">{done ? p.copied : item.label}</span>
                  {item.hint && (
                    <span className="truncate font-mono text-micro text-faint" dir="ltr">
                      {item.hint}
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-5 border-t border-line px-5 py-3 text-micro text-faint">
          <span>
            <kbd className="font-mono">↑↓</kbd> {p.hint.move}
          </span>
          <span>
            <kbd className="font-mono">↵</kbd> {p.hint.run}
          </span>
          <span>
            <kbd className="font-mono">Esc</kbd> {p.hint.close}
          </span>
        </div>
      </div>
    </div>
  );
}
