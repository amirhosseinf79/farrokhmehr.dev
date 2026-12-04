// Renders the home-screen / bookmark icon (public/apple-touch-icon.png) with the installed Chrome.
//   node scripts/og.mjs            (or CHROME_PATH=/path/to/chrome node scripts/og.mjs)
//
// The link preview for social networks is the square portrait, public/og-portrait.jpg
// (800×800 JPEG, copied from the resume builder's assets/portrait.png).
import { chromium } from "playwright-core";
import { existsSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const executablePath =
  process.env.CHROME_PATH ||
  ["C:/Program Files/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find(existsSync);

const browser = await chromium.launch({ executablePath, headless: true });
const tab = await browser.newPage({ viewport: { width: 180, height: 180 }, deviceScaleFactor: 1 });
// iOS rounds the corners itself.
await tab.setContent(`<body style="margin:0;width:180px;height:180px;background:#0e0c0a;display:grid;place-items:center">
  <svg width="104" height="104" viewBox="0 0 20 20" fill="none" stroke="#f2b65e" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
  <path d="M2.5 16.5 7 3.5l4.5 13M4.3 11.5h9.2M11.5 3.5h6M11.5 3.5v13M11.5 9.5h4.5"/></svg></body>`);
writeFileSync(join(root, "public", "apple-touch-icon.png"), await tab.screenshot({ type: "png" }));
console.log("wrote apple-touch-icon.png");
await browser.close();
