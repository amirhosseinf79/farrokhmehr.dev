import type { MetadataRoute } from "next";
import { SITE_URL } from "@/i18n";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  // Everything is public; the sitemap lists both languages.
  return { rules: [{ userAgent: "*", allow: "/" }], sitemap: `${SITE_URL}/sitemap.xml` };
}
