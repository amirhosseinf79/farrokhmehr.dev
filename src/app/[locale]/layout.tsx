import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { fontVariables } from "@/lib/fonts";
import "../globals.css";
import { dir, isLocale, locales, SITE_URL, type Locale } from "@/i18n";
import { t } from "@/content/site";
import { resume } from "@/content/resume";
import { initScript } from "@/lib/initScript";
import { structuredData } from "@/lib/seo";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { LanguageTransition } from "@/components/chrome/LanguageTransition";
import { Clarity } from "@/components/chrome/Clarity";

export const dynamicParams = false;
export const generateStaticParams = () => locales.map((locale) => ({ locale }));

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = t(locale).meta;
  return {
    metadataBase: new URL(SITE_URL),
    title: m.title,
    description: m.description,
    keywords: m.keywords,
    applicationName: "farrokhmehr.dev",
    creator: resume.name.en,
    publisher: resume.name.en,
    category: "technology",
    formatDetection: { telephone: false, email: false, address: false },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    },
    alternates: {
      canonical: `/${locale}/`,
      languages: { en: "/en/", fa: "/fa/", "x-default": "/en/" },
    },
    openGraph: {
      type: "profile",
      url: `/${locale}/`,
      title: m.title,
      description: m.description,
      siteName: "farrokhmehr.dev",
      locale: locale === "fa" ? "fa_IR" : "en_US",
      alternateLocale: locale === "fa" ? ["en_US"] : ["fa_IR"],
      firstName: "Amirhossein",
      lastName: "Farrokhmehr",
      // Square portrait: social apps show it as the link's thumbnail.
      images: [{ url: "/og-portrait.jpg", width: 800, height: 800, alt: resume.name[locale], type: "image/jpeg" }],
    },
    twitter: { card: "summary", title: m.title, description: m.description, images: ["/og-portrait.jpg"] },
    authors: [{ name: resume.name[locale], url: SITE_URL }],
    icons: { icon: "/icon.svg", apple: "/apple-touch-icon.png" },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // dark is the default theme; syncThemeColor() switches it when a visitor picks light
  themeColor: "#0e0c0a",
};

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;


  return (
    <html lang={locale} dir={dir(locale)} data-theme="dark" className={fontVariables} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: initScript }} />
        {/* First in the document, so a page arriving from the other language is covered
            from its very first paint, before the rest of the HTML has even been parsed. */}
        <LanguageTransition locale={locale} />
        <SmoothScroll>{children}</SmoothScroll>
        <div className="grain" aria-hidden="true" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData(locale)) }} />
        <Clarity />
      </body>
    </html>
  );
}
