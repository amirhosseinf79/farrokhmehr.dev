// Renders the link-preview images (public/og-en.png, public/og-fa.png) from HTML with the
// site's own fonts, so they match the site and Persian letters join correctly.
//
//   node scripts/og.mjs            (uses the installed Google Chrome)
//   CHROME_PATH=/path/to/chrome node scripts/og.mjs
import { chromium } from "playwright-core";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const nm = (p) => join(root, "node_modules", p);
const font = (p) => `data:font/woff2;base64,${readFileSync(nm(p)).toString("base64")}`;

const fonts = `
@font-face{font-family:Geist;src:url(${font("geist/dist/fonts/geist-sans/Geist-SemiBold.woff2")});font-weight:600}
@font-face{font-family:Geist;src:url(${font("geist/dist/fonts/geist-sans/Geist-Medium.woff2")});font-weight:500}
@font-face{font-family:GeistMono;src:url(${font("geist/dist/fonts/geist-mono/GeistMono-Regular.woff2")})}
@font-face{font-family:Serif;font-style:italic;src:url(${font("@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2")})}
@font-face{font-family:Estedad;src:url(${font("@fontsource-variable/estedad/files/estedad-arabic-wght-normal.woff2")});font-weight:100 900}`;

// A quiet network, like the hero: deterministic points on a jittered grid.
function network() {
  let seed = 1379;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pts = [];
  for (let y = -20; y < 700; y += 70) for (let x = -20; x < 1260; x += 70) pts.push([x + (rand() - 0.5) * 34, y + (rand() - 0.5) * 34]);
  const cols = Math.ceil(1280 / 70);
  let lines = "";
  pts.forEach(([x, y], i) => {
    const r = pts[i + 1];
    const d = pts[i + cols];
    if (r && i % cols !== cols - 1 && rand() < 0.4) lines += `<line x1="${x}" y1="${y}" x2="${r[0]}" y2="${r[1]}"/>`;
    if (d && rand() < 0.4) lines += `<line x1="${x}" y1="${y}" x2="${d[0]}" y2="${d[1]}"/>`;
  });
  const dots = pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6"/>`).join("");
  return `<svg width="1200" height="630" style="position:absolute;inset:0;-webkit-mask-image:radial-gradient(90% 90% at 85% 20%,#000 20%,transparent 75%)">
    <g stroke="rgba(238,230,216,.09)" stroke-width="1">${lines}</g><g fill="rgba(238,230,216,.25)">${dots}</g>
    <circle cx="${pts[60][0]}" cy="${pts[60][1]}" r="4" fill="#f2b65e"/><circle cx="${pts[130][0]}" cy="${pts[130][1]}" r="4" fill="#f2b65e"/></svg>`;
}

const page = (lang) => {
  const fa = lang === "fa";
  return `<!doctype html><html lang="${lang}"><meta charset="utf-8"><style>${fonts}
  *{margin:0;box-sizing:border-box}
  body{width:1200px;height:630px;background:#0e0c0a;color:#eee6d8;font-family:${fa ? "Estedad, Geist" : "Geist"};position:relative;overflow:hidden}
  .glow{position:absolute;width:900px;height:900px;border-radius:50%;background:#f2b65e;opacity:.08;filter:blur(140px);top:-420px;${fa ? "left" : "right"}:-260px}
  .wrap{position:absolute;inset:72px 80px;display:flex;flex-direction:column;direction:${fa ? "rtl" : "ltr"}}
  html{overflow:hidden}
  .label{font:500 18px/1 ${fa ? "Estedad" : "GeistMono"};letter-spacing:${fa ? 0 : ".08em"};text-transform:uppercase;color:#a89b88;display:flex;align-items:center;gap:14px}
  .dot{width:12px;height:12px;border-radius:50%;background:#8fcf9a;box-shadow:0 0 0 6px rgba(143,207,154,.15)}
  h1{margin-top:auto;font-weight:${fa ? 700 : 600};font-size:${fa ? 120 : 124}px;line-height:${fa ? 1.12 : 0.92};letter-spacing:${fa ? 0 : "-.045em"}}
  h1 em{display:block;color:#f2b65e;font-style:${fa ? "normal" : "italic"};font-family:${fa ? "Estedad" : "Serif"};font-weight:${fa ? 700 : 400};letter-spacing:${fa ? 0 : "-.02em"}}
  .rule{height:1px;background:rgba(238,230,216,.2);margin:40px 0 26px}
  .row{display:flex;justify-content:space-between;align-items:center;font:500 26px/1.4 ${fa ? "Estedad, Geist" : "Geist"};color:#eee6d8}
  .row span:last-child{font-family:GeistMono;font-size:22px;color:#f2b65e;direction:ltr}
  </style><body><div class="glow"></div>${network()}
  <div class="wrap">
    <div class="label"><span class="dot"></span>${fa ? "برنامه‌نویس فول‌استک · آماده همکاری" : "Full-stack developer · Open to work"}</div>
    <h1>${fa ? "امیرحسین<em>فرخ‌مهر</em>" : "Amirhossein<em>Farrokhmehr</em>"}</h1>
    <div class="rule"></div>
    <div class="row"><span>Python / Django · Go · React / Next.js</span><span>farrokhmehr.dev</span></div>
  </div></body></html>`;
};

const executablePath =
  process.env.CHROME_PATH ||
  ["C:/Program Files/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find(existsSync);

const browser = await chromium.launch({ executablePath, headless: true });
const tab = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
for (const lang of ["en", "fa"]) {
  await tab.setContent(page(lang), { waitUntil: "load" });
  await tab.evaluate(() => document.fonts.ready);
  const out = join(root, "public", `og-${lang}.png`);
  writeFileSync(out, await tab.screenshot({ type: "png" }));
  console.log("wrote", out);
}
// Home-screen / bookmark icon (iOS rounds the corners itself).
await tab.setViewportSize({ width: 180, height: 180 });
await tab.setContent(`<body style="margin:0;width:180px;height:180px;background:#0e0c0a;display:grid;place-items:center">
  <svg width="104" height="104" viewBox="0 0 20 20" fill="none" stroke="#f2b65e" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
  <path d="M2.5 16.5 7 3.5l4.5 13M4.3 11.5h9.2M11.5 3.5h6M11.5 3.5v13M11.5 9.5h4.5"/></svg></body>`);
writeFileSync(join(root, "public", "apple-touch-icon.png"), await tab.screenshot({ type: "png" }));
console.log("wrote apple-touch-icon.png");
await browser.close();
