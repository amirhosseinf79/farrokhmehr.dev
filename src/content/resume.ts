// Typed access to resume.json, generated from the resume builder's content.py
// by scripts/sync-resume.py. Do not edit resume.json by hand.
import data from "./resume.json";
import type { Locale } from "@/i18n";

export type Experience = { title: string; company: string; type: string; date: string; scope: string };
export type Project = { name: string; what: string; stack: string; bullets: string[]; link?: string };
export type SkillGroup = { group: string; items: string };
export type Variant = {
  title: string;
  tagline: string;
  summary: string;
  skills: SkillGroup[];
  experience: Experience[];
  projects: Project[];
};
export type VariantKey = "frontend" | "backend";

type LocaleResume = {
  location: string;
  education: { degree: string; school: string; date: string }[];
  languages: string;
  earlier: string;
  variants: Record<VariantKey, Variant>;
};

type Resume = {
  /** emailCode: the address reversed and base64-encoded; read it through src/lib/email.ts. */
  contact: { emailCode: string; github: string; linkedin: string; website: string };
  name: Record<Locale, string>;
  locales: Record<Locale, LocaleResume>;
};

export const resume = data as Resume;

export const resumeFor = (locale: Locale) => resume.locales[locale];

/** Find a project by its English name in either variant. */
export function project(locale: Locale, englishName: string, prefer: VariantKey = "backend"): Project {
  const order: VariantKey[] = prefer === "backend" ? ["backend", "frontend"] : ["frontend", "backend"];
  for (const key of order) {
    const enList = resume.locales.en.variants[key].projects;
    const i = enList.findIndex((p) => p.name === englishName);
    if (i !== -1) return resume.locales[locale].variants[key].projects[i];
  }
  throw new Error(`Unknown project: ${englishName}`);
}

export const pdf = (variant: VariantKey, locale: Locale) =>
  `/resume/Amirhossein-Farrokhmehr-${variant === "frontend" ? "Frontend" : "Backend"}-${locale}.pdf`;
