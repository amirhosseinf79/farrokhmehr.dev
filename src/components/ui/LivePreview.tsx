import type { Live } from "@/content/live";
import { ArrowUpRight } from "./Icons";

/**
 * A running product, shown as a small browser window with a real screenshot.
 * The whole card links to the live site.
 */
export function LivePreview({ live, label, alt }: { live: Live; label: string; alt: string }) {
  return (
    <a
      href={live.url}
      target="_blank"
      rel="noopener"
      className="group block overflow-hidden rounded-2xl border border-line bg-bg-elev shadow-[var(--shadow)] transition-[border-color,transform] duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:border-line-strong"
    >
      <div className="flex h-10 items-center gap-3 border-b border-line px-4" dir="ltr">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
        </span>
        <span className="flex h-6 min-w-0 flex-1 items-center gap-2 rounded-md bg-bg px-2.5 font-mono text-[0.6875rem] text-muted">
          <span className="relative grid size-1.5 shrink-0 place-items-center" aria-hidden="true">
            <span className="absolute inset-0 animate-ping rounded-full bg-ok opacity-60" />
            <span className="relative size-1.5 rounded-full bg-ok" />
          </span>
          <span className="truncate">{live.domain}</span>
        </span>
        <ArrowUpRight width={16} height={16} className="shrink-0 text-muted transition-[transform,color] duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
      </div>
      <div className="relative aspect-[16/10] overflow-hidden bg-bg">
        {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-sized WebP */}
        <img
          src={`/previews/${live.image}-1200.webp`}
          srcSet={`/previews/${live.image}-720.webp 720w, /previews/${live.image}-1200.webp 1200w`}
          sizes="(min-width: 1024px) 40vw, 92vw"
          width={1200}
          height={750}
          loading="lazy"
          decoding="async"
          alt={alt}
          className="size-full object-cover object-top transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-[1.025]"
        />
        <span className="absolute bottom-3 end-3 inline-flex h-8 translate-y-1 items-center gap-1.5 rounded-full bg-accent px-3.5 text-micro font-semibold text-accent-ink opacity-0 shadow-lg transition-all duration-500 ease-[var(--ease-out-expo)] group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
          {label}
          <ArrowUpRight width={14} height={14} className="rtl:-scale-x-100" />
        </span>
      </div>
    </a>
  );
}
