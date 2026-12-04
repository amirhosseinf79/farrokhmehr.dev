"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { index, otherLocale, type Locale } from "@/i18n";
import type { Dict } from "@/content/site";
import { useLenis, useScrollTo } from "@/components/motion/SmoothScroll";
import { ThemeToggle } from "./ThemeToggle";
import { ResumeMenu } from "./ResumeMenu";
import { openPalette, useShortcutLabel } from "./CommandPalette";
import { pdf } from "@/content/resume";
import { goToLocale } from "./LanguageTransition";
import { Close, Download, Menu } from "@/components/ui/Icons";

const SECTIONS = ["work", "experience", "about", "contact"] as const;

/** id of the section currently under the middle of the viewport, to keep the reader's place across languages */
function currentSection(): string {
  let current = "";
  document.querySelectorAll<HTMLElement>("main section[id]").forEach((s) => {
    if (s.getBoundingClientRect().top < innerHeight / 2) current = s.id === "top" ? "" : s.id;
  });
  return current;
}

export function Header({ locale, dict }: { locale: Locale; dict: Dict }) {
  const bar = useRef<HTMLElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const scrollTo = useScrollTo();
  const lenis = useLenis();
  const other = otherLocale(locale);
  const shortcut = useShortcutLabel();
  const [active, setActive] = useState<string>("");
  const nav = useRef<HTMLElement>(null);
  const pill = useRef<HTMLSpanElement>(null);

  // Which section is being read: the one crossing the middle of the viewport.
  useGSAP(() => {
    const triggers = SECTIONS.map((id) =>
      ScrollTrigger.create({
        trigger: `#${id}`,
        start: "top 50%",
        end: "bottom 50%",
        onToggle: (self) => {
          if (self.isActive) setActive(id);
          else setActive((a) => (a === id ? "" : a));
        },
      }),
    );
    return () => triggers.forEach((t) => t.kill());
  }, []);

  // A pill slides to the active link.
  useEffect(() => {
    const el = nav.current?.querySelector<HTMLElement>(`[data-nav="${active}"]`);
    if (!pill.current) return;
    if (!el) {
      gsap.to(pill.current, { opacity: 0, duration: 0.3 });
      return;
    }
    gsap.to(pill.current, { x: el.offsetLeft, width: el.offsetWidth, opacity: 1, duration: 0.6, ease: "expo.out" });
  }, [active]);

  // Hide while reading down, return on the slightest scroll up.
  useGSAP(() => {
    const st = ScrollTrigger.create({
      start: 0,
      end: "max",
      onRefresh: (self) => setScrolled(self.scroll() > 24),
      onUpdate(self) {
        setScrolled(self.scroll() > 24);
        if (open) return;
        const hide = self.direction === 1 && self.scroll() > 320;
        gsap.to(bar.current, { yPercent: hide ? -110 : 0, duration: 0.6, ease: "expo.out", overwrite: true });
        gsap.set(progress.current, { scaleX: self.progress });
      },
    });
    return () => st.kill();
  }, [open]);

  // Mobile sheet: staggered links, scroll locked while open.
  useEffect(() => {
    if (!sheet.current) return;
    if (open) {
      lenis?.stop();
      gsap.set(sheet.current, { visibility: "visible" });
      gsap.fromTo(sheet.current, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: "expo.inOut" });
      gsap.fromTo(sheet.current.querySelectorAll("[data-item]"), { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.06, duration: 0.9, delay: 0.3, ease: "expo.out" });
    } else {
      lenis?.start();
      gsap.to(sheet.current, {
        clipPath: "inset(0% 0% 100% 0%)",
        duration: 0.6,
        ease: "expo.inOut",
        onComplete: () => {
          if (sheet.current) gsap.set(sheet.current, { visibility: "hidden" });
        },
      });
    }
  }, [open, lenis]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    history.replaceState(null, "", `#${id}`);
    scrollTo(id);
  };

  const switchLang = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const section = currentSection();
    goToLocale(`/${other}/${section ? `#${section}` : ""}`, other);
  };

  return (
    <>
      <a href="#main" className="sr-only z-[80] rounded-full bg-accent px-4 py-2 text-accent-ink focus:not-sr-only focus:fixed focus:start-4 focus:top-4">
        {dict.skip}
      </a>

      <header ref={bar} className="fixed inset-x-0 top-0 z-50">
        <div
          className={`absolute inset-0 border-b transition-[background-color,border-color,backdrop-filter] duration-500 ${
            scrolled ? "border-line bg-bg/75 backdrop-blur-xl" : "border-transparent"
          }`}
        />
        <div className="shell relative flex h-16 items-center justify-between gap-4 md:h-20">
          <a href={`/${locale}/`} onClick={go("top")} className="group flex items-center gap-3" aria-label={dict.ui.backToTop}>
            <Monogram />
            <span className="hidden text-small font-medium tracking-tight text-text sm:inline">
              {locale === "fa" ? "امیرحسین فرخ‌مهر" : "Amirhossein Farrokhmehr"}
            </span>
          </a>

          {/* the pill is placed with offsetLeft, which counts from the left in both reading directions */}
          <nav ref={nav} aria-label="Primary" className="relative hidden items-center gap-1 md:flex">
            <span ref={pill} aria-hidden="true" className="absolute left-0 top-0 h-full w-0 rounded-full bg-accent-soft opacity-0" />
            {SECTIONS.map((id) => (
              <a
                key={id}
                data-nav={id}
                href={`#${id}`}
                onClick={go(id)}
                aria-current={active === id ? "location" : undefined}
                className={`relative rounded-full px-4 py-2 text-small transition-colors duration-300 hover:text-text ${active === id ? "text-text" : "text-muted"}`}
              >
                {dict.nav[id]}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={openPalette}
              aria-label={dict.palette.open}
              className="me-1 hidden h-9 items-center gap-2 rounded-full border border-line px-3 text-micro text-muted transition-colors duration-300 hover:border-line-strong hover:text-text lg:inline-flex"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                <circle cx="11" cy="11" r="6.5" />
                <path d="m20 20-4.2-4.2" />
              </svg>
              <kbd className="font-mono" dir="ltr">{shortcut}</kbd>
            </button>
            <a
              href={`/${other}/`}
              hrefLang={other}
              lang={other}
              onClick={switchLang}
              aria-label={dict.ui.langSwitchLabel}
              className={`grid h-11 min-w-11 place-items-center rounded-full px-3 text-small font-medium text-text transition-colors duration-300 hover:bg-accent-soft hover:text-accent ${other === "fa" ? "font-fa" : "font-sans"}`}
            >
              {other === "fa" ? "FA" : "EN"}
            </a>
            <ThemeToggle labels={{ toDark: dict.ui.themeToDark, toLight: dict.ui.themeToLight }} />
            <ResumeMenu
              locale={locale}
              dict={dict}
              className="ms-2 hidden md:block"
              trigger={
                <span className="inline-flex h-11 items-center rounded-full border border-line-strong px-5 text-small font-medium text-text transition-colors duration-300 hover:border-accent hover:bg-accent hover:text-accent-ink">
                  {dict.nav.resume}
                </span>
              }
            />
            <button
              type="button"
              className="grid size-11 place-items-center rounded-full text-text md:hidden"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? dict.ui.close : dict.ui.menu}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <Close /> : <Menu />}
            </button>
          </div>
        </div>
        <div ref={progress} className="absolute inset-x-0 bottom-0 h-px origin-[0%_50%] scale-x-0 bg-accent rtl:origin-[100%_50%]" aria-hidden="true" />
      </header>

      <div ref={sheet} id="mobile-nav" className="fixed inset-0 z-40 bg-bg md:hidden" style={{ visibility: "hidden" }} aria-hidden={!open}>
        <nav aria-label="Mobile" className="shell flex h-full flex-col justify-center gap-2 pb-16 pt-24">
          {SECTIONS.map((id, i) => (
            <div key={id} className="overflow-hidden">
              <a data-item href={`#${id}`} onClick={go(id)} tabIndex={open ? 0 : -1} className="flex items-baseline gap-4 py-2 text-[2.75rem] font-semibold leading-tight tracking-tight text-text">
                <span className="label">{index(i + 1, locale)}</span>
                {dict.nav[id]}
              </a>
            </div>
          ))}
          <div data-item className="mt-10 border-t border-line pt-6">
            <p className="label mb-3">{dict.resumeMenu.title}</p>
            <div className="grid grid-cols-2 gap-2">
              {(["frontend", "backend"] as const).flatMap((v) =>
                (["en", "fa"] as const).map((l) => (
                  <a
                    key={`${v}-${l}`}
                    href={pdf(v, l)}
                    download
                    tabIndex={open ? 0 : -1}
                    className="flex h-12 items-center gap-2 rounded-xl border border-line px-3 text-small text-text"
                  >
                    <Download width={16} height={16} className="shrink-0 text-accent" />
                    <span className="truncate">
                      {dict.resumeMenu[v]} · {l === "en" ? "EN" : locale === "fa" ? "فا" : "FA"}
                    </span>
                  </a>
                )),
              )}
            </div>
          </div>
        </nav>
      </div>
    </>
  );
}

/** AF monogram: two strokes that share a crossbar. */
function Monogram() {
  return (
    <span className="grid size-10 place-items-center rounded-full border border-line-strong text-text transition-colors duration-500 group-hover:border-accent group-hover:text-accent">
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M2.5 16.5 7 3.5l4.5 13M4.3 11.5h9.2M11.5 3.5h6M11.5 3.5v13M11.5 9.5h4.5" />
      </svg>
    </span>
  );
}
