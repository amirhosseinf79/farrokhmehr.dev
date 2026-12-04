/**
 * farrokhmehr.dev runs on Cloudflare Workers static assets. Every file under out/
 * is served straight from the edge without invoking this script; the Worker only
 * runs for "/" (see run_worker_first in wrangler.jsonc), where it picks a language.
 */

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

type Locale = "en" | "fa";

function pickLocale(request: Request): Locale {
  // An explicit earlier choice wins (set when the visitor switches language).
  const cookie = request.headers.get("Cookie") ?? "";
  const saved = /(?:^|;\s*)lang=(en|fa)\b/.exec(cookie)?.[1];
  if (saved === "en" || saved === "fa") return saved;

  // Otherwise follow the browser: Persian first only if it is preferred over English.
  const header = (request.headers.get("Accept-Language") ?? "").toLowerCase();
  const ranked = header
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { lang: tag.split("-")[0], q: q ? Number(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);
  for (const { lang } of ranked) {
    if (lang === "fa") return "fa";
    if (lang === "en") return "en";
  }
  return "en";
}

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/") {
      const locale = pickLocale(request);
      return new Response(null, {
        status: 302,
        headers: {
          Location: `/${locale}/${url.search}`,
          Vary: "Accept-Language, Cookie",
          "Cache-Control": "private, no-store",
        },
      });
    }
    return env.ASSETS.fetch(request);
  },
};

export default worker;
