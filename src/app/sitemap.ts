import type { MetadataRoute } from "next";
import { SITE_URL } from "@/i18n";

export const dynamic = "force-static";

// Both languages, each pointing at the other (hreflang), dated by the build that is live.
export default function sitemap(): MetadataRoute.Sitemap {
  const languages = { en: `${SITE_URL}/en/`, fa: `${SITE_URL}/fa/`, "x-default": `${SITE_URL}/en/` };
  const lastModified = new Date();
  return (["en", "fa"] as const).map((l) => ({
    url: `${SITE_URL}/${l}/`,
    lastModified,
    changeFrequency: "monthly",
    priority: l === "en" ? 1 : 0.9,
    alternates: { languages },
    images: [`${SITE_URL}/og-portrait.jpg`],
  }));
}
