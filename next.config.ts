import type { NextConfig } from "next";

// Fully static site: `next build` writes plain HTML/CSS/JS to out/, which
// Cloudflare Workers serves as static assets (see wrangler.jsonc).
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  // One designed 404 for every unknown URL (the root layout lives under [locale]).
  experimental: { globalNotFound: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
