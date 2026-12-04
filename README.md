# farrokhmehr.dev

Personal site of Amirhossein Farrokhmehr: bilingual (English / فارسی), dark and light themes.

Next.js 16 (static export) · TypeScript · Tailwind CSS 4 · GSAP · Lenis

## Develop

```bash
pnpm install
pnpm dev            # http://localhost:3000  (redirects to /en/ or /fa/)
```

## Content

Resume facts (jobs, projects, skills, education) are **not edited here**. They come from the resume
builder's `content.py`, so the PDFs and the website always say the same thing:

```bash
pnpm sync:resume    # writes src/content/resume.json and copies the PDFs to public/resume/
```

Website-only copy (hero, section titles, diagram labels, palette) lives in `src/content/site.ts`, in both
languages. Link previews on social apps use the square portrait `public/og-portrait.jpg`; the
home-screen icon is rendered with:

```bash
pnpm og             # public/apple-touch-icon.png (uses installed Chrome)
```

## Build and host

`pnpm build` writes plain static files to `out/`. Any static host works; nothing depends on a
particular provider:

- `/` picks a language in the browser (saved choice, then browser language) and links to both without JavaScript.
- Unknown URLs get the designed 404 (`out/404.html`).

**Live site:** push to `main` and it is online within about two minutes.

1. GitHub Actions ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)) lints, builds and
   publishes the result to the branch `deploy`: `site/` is the web root, `server/` holds
   [`deploy/site.conf`](deploy/site.conf) (language redirect for `/`, caching, security headers).
2. The server checks that branch every minute. A new build is unpacked next to the current one,
   its nginx rules are tested with `nginx -t`, and only then does the site switch to it in one step.
   A build whose rules fail the test is skipped, and the previous one stays online.
3. To roll back, revert the commit on `main` (or re-run an older workflow run).

The server needs no Node.js and builds nothing; it only pulls the finished files with a read-only deploy key.

**Another nginx server:** copy `out/` over and use [`deploy/nginx.conf`](deploy/nginx.conf) with `deploy/site.conf`.

**Cloudflare Workers (optional):**

```bash
npx wrangler login   # once
pnpm preview         # build + run on the local Workers runtime
pnpm deploy          # build + deploy
```

For the custom domain, put `farrokhmehr.dev` on Cloudflare DNS, then uncomment `routes` in `wrangler.jsonc`.
`.dev` requires HTTPS on every host.

## Structure

```
src/app/[locale]/        page + layout per language (static params: en, fa)
src/app/(home)/          "/" — language gate
src/app/global-not-found bilingual 404
src/components/hero/     hero and the canvas signal network
src/components/sections/ both-sides compare, work, experience, about, contact
src/components/diagrams/ animated system diagram for each case study
src/components/chrome/   header, resume menu, command palette (Ctrl/⌘ K), language and theme switches
src/components/motion/   Lenis smooth scroll and data-attribute scroll reveals
src/content/             site copy (site.ts) and resume data (resume.json, generated)
scripts/                 resume sync, OG image renderer
deploy/                  nginx config
worker/                  optional Cloudflare edge script for "/"
```

## Rules the code follows

- Content is visible without JavaScript and under `prefers-reduced-motion`.
- Diagrams animate only while on screen, and only opacity/position: never colours, so both themes stay correct.
- Persian text is never split into letters (it would break joining) and gets its own line heights.
- Switching language is a real page load behind a transition panel: each language has its own `<html lang dir>`.
- Nothing of ours lives in `<head>`; browser extensions inject there and break hydration.
