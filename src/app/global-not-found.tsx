import type { Metadata } from "next";
import { fontVariables } from "@/lib/fonts";
import "./globals.css";
import { initScript } from "@/lib/initScript";
import { NotFoundBody } from "@/components/NotFoundBody";

export const metadata: Metadata = {
  title: "404 — Amirhossein Farrokhmehr",
  robots: { index: false },
  icons: { icon: "/icon.svg" },
};

/**
 * One static 404 for every unknown URL, in both languages. The page cannot know the
 * visitor's language at build time, so it reads it from the requested path in the browser.
 */
export default function GlobalNotFound() {
  return (
    <html lang="en" data-theme="dark" className={fontVariables} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: initScript }} />
        <NotFoundBody />
      </body>
    </html>
  );
}
