"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/i18n";

/** Live local time in Tehran. Renders a fixed-width placeholder until mounted, so there is no hydration mismatch or layout shift. */
export function TehranClock({ locale }: { locale: Locale }) {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : "en-GB", {
      timeZone: "Asia/Tehran",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const update = () => setTime(fmt.format(new Date()));
    update();
    const id = setInterval(update, 15_000);
    return () => clearInterval(id);
  }, [locale]);

  return (
    <time className="inline-block min-w-[5ch] tabular-nums" suppressHydrationWarning>
      {time ?? "--:--"}
    </time>
  );
}
