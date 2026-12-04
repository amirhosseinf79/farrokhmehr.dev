"use client";

import { useEffect, useState } from "react";
import { SignalField } from "@/components/hero/SignalField";

const copy = {
  en: {
    title: "Nothing lives at this address.",
    body: "The link may be old, or there was a typo. Everything I have is on the home page.",
    home: "Go to the home page",
    other: "نسخه فارسی",
  },
  fa: {
    title: "این آدرس صفحه‌ای ندارد.",
    body: "شاید لینک قدیمی باشد یا آدرس اشتباه تایپ شده. همه‌چیز در صفحه اصلی هست.",
    home: "رفتن به صفحه اصلی",
    other: "English version",
  },
};

/** 404 told as the HTTP exchange it is: the request that was made, the answer it got. */
export function NotFoundBody() {
  const [path, setPath] = useState("/");
  const [lang, setLang] = useState<"en" | "fa">("en");

  useEffect(() => {
    const p = window.location.pathname;
    const fa = p.startsWith("/fa");
    // Sync the document with the language of the URL that was requested.
    document.documentElement.lang = fa ? "fa" : "en";
    document.documentElement.dir = fa ? "rtl" : "ltr";
    const id = requestAnimationFrame(() => {
      setPath(p);
      setLang(fa ? "fa" : "en");
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const c = copy[lang];
  const home = `/${lang}/`;
  const other = `/${lang === "fa" ? "en" : "fa"}/`;

  return (
    <main className="relative isolate grid min-h-[100dvh] place-items-center overflow-clip px-5 py-24">
      <div className="absolute inset-0 -z-10 opacity-70 [mask-image:radial-gradient(70%_60%_at_50%_50%,#000_10%,transparent_75%)]">
        <SignalField className="size-full" />
      </div>
      <div className="w-full max-w-[40rem]">
        <div className="code overflow-hidden rounded-2xl border border-line bg-bg-elev/80 p-5 text-[0.8125rem] shadow-[var(--shadow)] backdrop-blur md:p-6">
          <p>
            <span className="f">GET</span> <span className="text-text">{path}</span>
          </p>
          <p className="mt-1">
            HTTP/2 <span className="n">404</span> <span className="text-danger">Not Found</span>
          </p>
        </div>
        <h1 className="mt-12 text-[clamp(2.25rem,1.6rem+2.8vw,3.75rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-text rtl:leading-[1.4] rtl:tracking-normal">
          {c.title}
        </h1>
        <p className="text-flow mt-5 max-w-[32rem] text-lead text-muted">{c.body}</p>
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <a href={home} className="inline-flex h-12 items-center rounded-full bg-accent px-6 text-small font-semibold text-accent-ink transition-transform duration-500 hover:-translate-y-0.5">
            {c.home}
          </a>
          <a href={other} lang={lang === "fa" ? "en" : "fa"} className="inline-flex h-12 items-center rounded-full border border-line-strong px-6 text-small font-medium text-text transition-colors hover:border-accent hover:text-accent">
            {c.other}
          </a>
        </div>
      </div>
    </main>
  );
}
