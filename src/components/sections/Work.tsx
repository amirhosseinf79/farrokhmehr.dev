import type { ReactNode } from "react";
import { index, type Locale } from "@/i18n";
import type { Dict } from "@/content/site";
import { project, type Project } from "@/content/resume";
import { Accent, RichText, splitLead } from "@/components/ui/Accent";
import { ArrowUpRight } from "@/components/ui/Icons";
import { LivePreview } from "@/components/ui/LivePreview";
import { liveFor, type Live } from "@/content/live";
import { frameClass } from "@/components/diagrams/frame";
import { IkiiDiagram } from "@/components/diagrams/IkiiDiagram";
import { RentHubDiagram } from "@/components/diagrams/RentHubDiagram";
import { RokhDiagram } from "@/components/diagrams/RokhDiagram";
import { AdaDiagram } from "@/components/diagrams/AdaDiagram";
import { RonaDiagram } from "@/components/diagrams/RonaDiagram";
import { ReelvoDiagram } from "@/components/diagrams/ReelvoDiagram";

type Key = keyof Dict["work"]["role"];

/** Featured case studies, each told with its own system diagram. */
export function Work({ locale, dict }: { locale: Locale; dict: Dict }) {
  const w = dict.work;
  const reelvoFront = project(locale, "Reelvo", "frontend");
  const reelvoBack = project(locale, "Reelvo", "backend");

  const cases: { key: Key; name: string; p: Project; bullets: string[]; diagram: ReactNode }[] = [
    {
      key: "ikii",
      name: "ikii",
      p: project(locale, "ikii"),
      bullets: [...project(locale, "ikii").bullets.slice(0, 2), project(locale, "ikii", "frontend").bullets[0]],
      diagram: <IkiiDiagram dict={dict} rtl={locale === "fa"} />,
    },
    {
      key: "renthub",
      name: "RentHub",
      p: project(locale, "RentHub"),
      bullets: project(locale, "RentHub").bullets,
      diagram: <RentHubDiagram dict={dict} platforms={dict.sides.mock.platforms} rtl={locale === "fa"} />,
    },
    {
      key: "rokh",
      name: "Rokh",
      p: project(locale, "Rokh", "frontend"),
      bullets: project(locale, "Rokh", "frontend").bullets,
      diagram: <RokhDiagram dict={dict} rtl={locale === "fa"} />,
    },
    {
      key: "ada",
      name: "ADA",
      p: project(locale, "ADA"),
      bullets: project(locale, "ADA").bullets.slice(0, 2),
      diagram: <AdaDiagram dict={dict} locale={locale} />,
    },
    {
      key: "rona",
      name: "Rona",
      p: project(locale, "Rona"),
      bullets: project(locale, "Rona").bullets.slice(0, 2),
      diagram: <RonaDiagram dict={dict} rtl={locale === "fa"} />,
    },
    {
      key: "reelvo",
      name: "Reelvo",
      p: reelvoBack,
      bullets: [...reelvoFront.bullets, ...reelvoBack.bullets],
      diagram: <ReelvoDiagram dict={dict} locale={locale} />,
    },
  ];

  return (
    <section id="work" className="section-pad relative border-t border-line">
      <div className="shell">
        <div className="grid gap-8 md:grid-cols-12 md:gap-6">
          <div className="md:col-span-7">
            <p className="label mb-6" data-reveal="up">
              {index(2, locale)} — {w.eyebrow}
            </p>
            <h2 data-split className="text-h2 font-semibold tracking-[-0.035em] text-text rtl:tracking-normal">
              <Accent text={w.title} />
            </h2>
          </div>
          <p data-reveal="up" data-delay="0.15" className="text-flow text-lead text-muted md:col-span-4 md:col-start-9 md:self-end">
            {w.intro}
          </p>
        </div>

        <ol className="mt-20 space-y-28 md:mt-28 md:space-y-40">
          {cases.map((c, i) => (
            <li key={c.key}>
              <CaseStudy
                n={i + 1}
                locale={locale}
                dict={dict}
                role={w.role[c.key]}
                project={c.p}
                bullets={c.bullets}
                live={liveFor(c.name)}
                flip={i % 2 === 1}
                tall={c.key === "ada"}
              >
                {c.diagram}
              </CaseStudy>
            </li>
          ))}
        </ol>

        <MoreProjects locale={locale} dict={dict} />
      </div>
    </section>
  );
}

function CaseStudy({
  n,
  locale,
  dict,
  role,
  project: p,
  bullets,
  live,
  flip,
  tall,
  children,
}: {
  n: number;
  locale: Locale;
  dict: Dict;
  role: string;
  project: Project;
  bullets: string[];
  live: Live | null;
  flip: boolean;
  tall?: boolean;
  children: ReactNode;
}) {
  return (
    <article className="grid items-start gap-10 lg:grid-cols-12 lg:gap-6">
      <div className={`lg:col-span-5 ${flip ? "lg:order-2 lg:col-start-8" : ""}`}>
        <div className="flex items-center gap-4" data-reveal="up">
          <span className="label text-accent">{index(n, locale)}</span>
          <span className="h-px w-8 bg-line-strong" aria-hidden="true" />
          <span className="label">{role}</span>
          {live && (
            <span className="label inline-flex items-center gap-1.5 text-ok">
              <span className="size-1.5 rounded-full bg-ok" aria-hidden="true" />
              {dict.work.liveTag}
            </span>
          )}
        </div>
        <h3 data-split className="mt-6 text-[clamp(2rem,1.55rem+1.9vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-text rtl:leading-[1.45] rtl:tracking-normal">
          {p.name}
        </h3>
        <p data-reveal="up" className="text-flow mt-4 text-lead text-muted">
          {p.what}
        </p>

        <ul className="mt-10 space-y-6" data-reveal="up" data-reveal-stagger>
          {bullets.map((b, i) => {
            const { lead, rest } = splitLead(b);
            return (
              <li key={i} className="border-s border-line-strong ps-5">
                {lead && <p className="mb-1.5 text-body font-semibold text-text">{lead}</p>}
                <p className="text-flow text-body text-muted">
                  <RichText text={rest} />
                </p>
              </li>
            );
          })}
        </ul>

        <div data-reveal="up" className="mt-10">
          <p className="label mb-3">{dict.work.stack}</p>
          <p className="code !text-[0.8125rem] !leading-6 text-muted [text-align:inherit]" dir="ltr">
            {p.stack}
          </p>
        </div>

        {live && (
          <div data-reveal="up" className="mt-10">
            <LivePreview live={live} label={dict.work.live} alt={`${p.name} — ${live.domain}`} />
          </div>
        )}
      </div>

      <div className={`lg:sticky lg:top-28 lg:col-span-7 ${flip ? "lg:order-1 lg:col-start-1 lg:row-start-1" : "lg:col-start-6"}`}>
        <div
          data-reveal="clip"
          className={`${frameClass} ${
            tall
              ? "aspect-[4/5] sm:aspect-[4/3]"
              : // SVG diagrams go edge to edge on phones so their labels keep a readable size
                "-mx-[clamp(1.25rem,0.5rem+3.2vw,3.5rem)] aspect-[4/3] rounded-none border-x-0 sm:mx-0 sm:rounded-[1.75rem] sm:border-x"
          }`}
        >
          {tall ? (
            // HTML diagram: fills the frame and keeps real text sizes on phones
            <div className="absolute inset-0">{children}</div>
          ) : (
            <div className="absolute inset-0 grid place-items-center p-1 sm:p-6">
              <div className="w-full">{children}</div>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

function MoreProjects({ locale, dict }: { locale: Locale; dict: Dict }) {
  const items: { name: string; prefer: "frontend" | "backend"; code?: string }[] = [
    { name: "Vendora", prefer: "frontend" },
    { name: "Goldsaz", prefer: "frontend" },
    { name: "Echtile", prefer: "frontend" },
    { name: "Jahesh", prefer: "frontend" },
    { name: "Comix", prefer: "frontend" },
    { name: "Persian Receipt OCR", prefer: "backend", code: "https://github.com/amirhosseinf79/LLM-receipt-vision" },
    { name: "LangChain Provider", prefer: "backend" },
    { name: "Trader Bot", prefer: "backend" },
    { name: "Open source (Go)", prefer: "backend", code: "https://github.com/amirhosseinf79?tab=repositories&language=go" },
  ];

  return (
    <div className="mt-36 md:mt-48">
      <div className="flex items-end justify-between gap-6 border-b border-line pb-6">
        <h3 data-split className="text-h3 font-semibold tracking-tight text-text">{dict.work.moreTitle}</h3>
        <span className="label" data-reveal="fade">{`${index(items.length, locale)}`}</span>
      </div>
      <ul data-reveal="up" data-reveal-stagger>
        {items.map(({ name, prefer, code }) => {
          const p = project(locale, name, prefer);
          const live = liveFor(name);
          const href = live?.url ?? code;
          const Row = href ? "a" : "div";
          return (
            // Each row is its own stacking context (the reveal animates it), so the hovered
            // row must be lifted for its floating preview to sit above the rows below.
            <li key={name} className="relative z-0 border-b border-line hover:z-20 focus-within:z-20">
              <Row
                {...(href ? { href, target: "_blank", rel: "noopener" } : {})}
                className={`group relative grid gap-2 py-6 md:grid-cols-12 md:items-baseline md:gap-6 ${href ? "cursor-pointer" : ""}`}
              >
                <span className="text-body font-semibold text-text transition-colors duration-300 group-hover:text-accent md:col-span-3">
                  {p.name}
                </span>
                <span className="text-body text-muted md:col-span-5">{p.what}</span>
                <span className="code !text-[0.75rem] text-faint md:col-span-3 [text-align:inherit]" dir="ltr">
                  {p.stack.split(" · ").slice(0, 3).join(" · ")}
                </span>
                <span className="hidden justify-end md:col-span-1 md:flex">
                  {href && (
                    <span
                      {...(live ? { "data-live": "" } : {})}
                      className={`-m-2 inline-flex items-center gap-1.5 p-2 text-small transition-colors group-hover:text-accent ${live ? "text-ok" : "text-muted"}`}
                    >
                      {live && <span className="size-1.5 rounded-full bg-ok" aria-hidden="true" />}
                      {live ? dict.work.liveTag : dict.work.source}
                      <ArrowUpRight width={16} height={16} className="rtl:-scale-x-100" />
                    </span>
                  )}
                </span>
                {live && (
                  // Desktop: a glimpse of the live site floats in while the "live" tag is hovered
                  // (or the row has keyboard focus), not on any hover of the row
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute end-[9%] top-1/2 z-10 hidden w-80 -translate-y-1/2 rotate-[-2deg] rounded-[14px] border border-line-strong bg-bg-elev p-1.5 opacity-0 shadow-[0_30px_70px_-20px_rgb(0_0_0/0.55),inset_0_1px_0_rgb(255_255_255/0.06)] transition-all duration-500 ease-[var(--ease-out-expo)] group-focus-visible:-translate-y-[55%] group-focus-visible:rotate-0 group-focus-visible:opacity-100 group-has-[[data-live]:hover]:-translate-y-[55%] group-has-[[data-live]:hover]:rotate-0 group-has-[[data-live]:hover]:opacity-100 lg:block rtl:rotate-[2deg] rtl:group-focus-visible:rotate-0 rtl:group-has-[[data-live]:hover]:rotate-0"
                  >
                    {/* a small browser bar, the same language as the case-study preview cards */}
                    <span className="flex h-7 items-center gap-2.5 px-1.5 pb-1.5" dir="ltr">
                      <span className="flex gap-1">
                        <span className="size-1.5 rounded-full bg-line-strong" />
                        <span className="size-1.5 rounded-full bg-line-strong" />
                        <span className="size-1.5 rounded-full bg-line-strong" />
                      </span>
                      <span className="flex h-5 min-w-0 flex-1 items-center gap-1.5 rounded-md bg-bg px-2 font-mono text-[0.625rem] text-muted">
                        <span className="size-1 shrink-0 rounded-full bg-ok" />
                        <span className="truncate">{live.domain}</span>
                      </span>
                    </span>
                    <span className="block overflow-hidden rounded-[9px] ring-1 ring-line">
                      {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-sized WebP */}
                      <img src={`/previews/${live.image}-720.webp`} width={720} height={450} alt="" loading="lazy" decoding="async" className="block aspect-[16/10] w-full object-cover object-top" />
                    </span>
                  </span>
                )}
              </Row>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
