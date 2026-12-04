import localFont from "next/font/local";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";

/**
 * Persian: Estedad (OFL), Arabic-script subset only. Latin words inside Persian text
 * fall through to Geist, so technical terms (API, Next.js) look the same in both
 * languages and match the code samples.
 */
const estedad = localFont({
  src: "../../node_modules/@fontsource-variable/estedad/files/estedad-arabic-wght-normal.woff2",
  variable: "--font-estedad",
  weight: "100 900",
  display: "swap",
  preload: true,
  adjustFontFallback: false,
});

export const fontVariables = `${GeistSans.variable} ${GeistMono.variable} ${estedad.variable}`;
