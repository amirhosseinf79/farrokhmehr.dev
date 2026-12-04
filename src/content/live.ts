// Projects that are running in production, with a screenshot for the preview card.
// Screenshots: `node scripts/previews.mjs` then convert (see README). Keys match resume names.

export type Live = { url: string; domain: string; image: string };

const live = (domain: string, image: string, enabled = true): Live | null =>
  enabled ? { url: `https://${domain}/`, domain, image } : null;

/** By English project name (resume `projects[].name`) or company name (experience). */
export const LIVE: Record<string, Live | null> = {
  Reelvo: live("reelvo.ir", "reelvo"),
  ADA: live("talkada.ir", "ada"),
  Echtile: live("echtile.com", "echtile"),
  AtticBV: live("attic.ir", "attic"),
  Rona: live("ronastoree.com", "rona"),
};

export const liveFor = (englishName: string) => LIVE[englishName] ?? null;
