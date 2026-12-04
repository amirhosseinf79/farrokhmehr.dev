// Captures the live projects for the preview cards on the site.
//   node scripts/previews.mjs        → public/previews/<key>.png (converted to WebP by the Python step)
// Re-run whenever one of the live sites changes noticeably.
import { chromium } from "playwright-core";
import { existsSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";

export const SITES = {
  reelvo: "https://reelvo.ir/",
  rona: "https://ronastoree.com/",
  ada: "https://talkada.ir/",
  echtile: "https://echtile.com/",
  attic: "https://attic.ir/",
};

const WAIT = { rona: 10000 };

const root = resolve(import.meta.dirname, "..");
const out = join(root, "public", "previews");
mkdirSync(out, { recursive: true });

const executablePath =
  process.env.CHROME_PATH ||
  ["C:/Program Files/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find(existsSync);

const only = process.argv.slice(2);
const browser = await chromium.launch({ executablePath, headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1,
  colorScheme: "light",
  userAgent:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
});
for (const [key, url] of Object.entries(SITES)) {
  if (only.length && !only.includes(key)) continue;
  const page = await context.newPage();
  try {
    await page.goto(url, { waitUntil: "networkidle", timeout: 60_000 });
  } catch {
    // some sites keep a socket open; the page is usually ready anyway
  }
  // let entrance animations and splash screens settle (Rona shows an animated logo first)
  await page.waitForTimeout(WAIT[key] ?? 3500);
  await page.screenshot({ path: join(out, `${key}.png`), type: "png" });
  console.log("captured", key);
  await page.close();
}
await browser.close();
