export const locales = ["en", "fa"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

export const dir = (locale: Locale) => (locale === "fa" ? "rtl" : "ltr");

export const isLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);

export const otherLocale = (locale: Locale): Locale => (locale === "fa" ? "en" : "fa");

const faDigits = "۰۱۲۳۴۵۶۷۸۹";

/** Render ASCII digits in the locale's numerals. */
export function digits(value: string | number, locale: Locale): string {
  const s = String(value);
  return locale === "fa" ? s.replace(/\d/g, (d) => faDigits[Number(d)]) : s;
}

/** Two-digit section index, e.g. 01 / ۰۱. */
export const index = (n: number, locale: Locale) => digits(String(n).padStart(2, "0"), locale);

export const SITE_URL = "https://farrokhmehr.dev";
