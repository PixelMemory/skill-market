import type { MetadataRoute } from "next";
import { getAllPackIds } from "@/lib/packs";
import { SITE_URL } from "@/lib/site";
import { locales, localeHref } from "@/lib/i18n";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/packs",
    "/about",
    ...getAllPackIds().map((id) => `/packs/${id}`),
  ];

  const priorityFor = (p: string): number => {
    if (p === "/") return 1;
    if (p === "/packs") return 0.9;
    if (p.startsWith("/packs/")) return 0.8;
    return 0.6;
  };

  const entries: MetadataRoute.Sitemap = [];
  for (const p of paths) {
    const languages = {
      en: `${SITE_URL}${localeHref("en", p)}`,
      zh: `${SITE_URL}${localeHref("zh", p)}`,
    };
    for (const locale of locales) {
      entries.push({
        url: `${SITE_URL}${localeHref(locale, p)}`,
        changeFrequency: p === "/about" ? "monthly" : "weekly",
        priority: priorityFor(p),
        alternates: { languages },
      });
    }
  }
  return entries;
}
