/**
 * Site-wide constants. The canonical origin is a placeholder until deploy —
 * set NEXT_PUBLIC_SITE_URL at build/deploy time and everything (OG images,
 * sitemap, robots, canonical URLs) resolves against it. `.example` is a
 * reserved TLD, so an un-overridden build is obviously-not-real, not broken.
 */
export const SITE_NAME = "Skill Market";

export const SITE_DESCRIPTION =
  "A marketplace for specialized agent skill packs. Install a pre-built team of agents that does a specific job, instead of tuning your own from scratch.";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://skill-market.example"
).replace(/\/+$/, "");
