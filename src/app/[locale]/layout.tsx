import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { fontVariables } from "@/lib/fonts";
import "../globals.css";
import { dir, isLocale, locales, SITE_URL, type Locale } from "@/i18n";
import { t } from "@/content/site";
import { resume } from "@/content/resume";
import { initScript } from "@/lib/initScript";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { LanguageTransition } from "@/components/chrome/LanguageTransition";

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
      firstName: "Amirhossein",
      lastName: "Farrokhmehr",
      images: [{ url: `/og-${locale}.png`, width: 1200, height: 630, alt: m.title }],
    },
    twitter: { card: "summary_large_image", title: m.title, description: m.description, images: [`/og-${locale}.png`] },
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

  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: resume.name.en,
    alternateName: resume.name.fa,
    url: SITE_URL,
    jobTitle: "Full-stack developer",
    email: `mailto:${resume.contact.email}`,
    address: { "@type": "PostalAddress", addressLocality: "Tehran", addressCountry: "IR" },
    sameAs: [`https://${resume.contact.github}`, `https://www.${resume.contact.linkedin}`],
    knowsAbout: ["Python", "Django", "Go", "React", "Next.js", "TypeScript", "PostgreSQL"],
  };

  return (
    <html lang={locale} dir={dir(locale)} data-theme="dark" className={fontVariables} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: initScript }} />
        {/* First in the document, so a page arriving from the other language is covered
            from its very first paint, before the rest of the HTML has even been parsed. */}
        <LanguageTransition locale={locale} />
        <SmoothScroll>{children}</SmoothScroll>
        <div className="grain" aria-hidden="true" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      </body>
    </html>
  );
}
