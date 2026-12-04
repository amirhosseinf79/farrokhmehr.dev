import type { MetadataRoute } from "next";
import { SITE_URL } from "@/i18n";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = { en: `${SITE_URL}/en/`, fa: `${SITE_URL}/fa/` };
  return (["en", "fa"] as const).map((l) => ({
    url: `${SITE_URL}/${l}/`,
    changeFrequency: "monthly",
    priority: l === "en" ? 1 : 0.9,
    alternates: { languages },
  }));
}
