import type { Metadata, Viewport } from "next";
import { fontVariables } from "@/lib/fonts";
import "../globals.css";
import { initScript } from "@/lib/initScript";
import { SITE_URL } from "@/i18n";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Amirhossein Farrokhmehr — امیرحسین فرخ‌مهر",
  description: "Full-stack developer · Python/Django, Go, React/Next.js",
  alternates: { canonical: "/en/", languages: { en: "/en/", fa: "/fa/", "x-default": "/en/" } },
  icons: { icon: "/icon.svg", apple: "/apple-touch-icon.png" },
  openGraph: { images: [{ url: "/og-portrait.jpg", width: 800, height: 800, type: "image/jpeg" }] },
  twitter: { card: "summary", images: ["/og-portrait.jpg"] },
};

export const viewport: Viewport = {
  // dark is the default theme; syncThemeColor() switches it when a visitor picks light
  themeColor: "#0e0c0a",
};

/** Root layout for "/" only: a static language gate that works on any web server. */
export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" className={fontVariables} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: initScript }} />
        {children}
      </body>
    </html>
  );
}
