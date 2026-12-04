import { Fragment } from "react";

/** Renders "Text with *accent words*" — the starred span gets the accent treatment. */
export function Accent({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*[^*]+\*)/g).map((part, i) =>
        part.startsWith("*") && part.endsWith("*") ? (
          <span key={i} className="accent-word">
            {part.slice(1, -1)}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

/**
 * Resume bullets allow <b>lead:</b> and <bdi dir="ltr">…</bdi>. Parse those two
 * tags into elements; everything else is plain text (no HTML injection).
 */
export function RichText({ text }: { text: string }) {
  const parts = text.split(/(<b>.*?<\/b>|<bdi dir=['"]ltr['"]>.*?<\/bdi>)/g);
  return (
    <>
      {parts.map((part, i) => {
        const b = part.match(/^<b>(.*?)<\/b>$/);
        if (b) return <strong key={i} className="font-semibold text-text">{b[1]}</strong>;
        const bdi = part.match(/^<bdi dir=['"]ltr['"]>(.*?)<\/bdi>$/);
        if (bdi) return <bdi key={i} dir="ltr">{bdi[1]}</bdi>;
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}

/** Split a bullet into its bold lead ("Live market data") and the rest. */
export function splitLead(text: string): { lead: string | null; rest: string } {
  const m = text.match(/^<b>(.*?):?<\/b>\s*(.*)$/s);
  if (!m) return { lead: null, rest: text };
  // In the PDF the lead runs into the sentence; on the site it becomes a heading,
  // so the sentence that follows needs its own capital letter.
  const rest = m[2].charAt(0).toUpperCase() + m[2].slice(1);
  return { lead: m[1].replace(/:$/, ""), rest };
}
