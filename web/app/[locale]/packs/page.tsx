import type { Metadata } from "next";
import { getAllPacks, localizePack } from "@/lib/packs";
import { getDict, isLocale, alternatesFor, type Locale } from "@/lib/i18n";
import PacksBrowser from "./PacksBrowser";

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale: Locale = isLocale(params.locale) ? params.locale : "en";
  const t = getDict(locale);
  return {
    title: t.meta.browseTitle,
    alternates: alternatesFor(locale, "/packs"),
  };
}

export default function PacksIndexPage({
  params,
}: {
  params: { locale: string };
}) {
  const locale: Locale = isLocale(params.locale) ? params.locale : "en";
  const packs = getAllPacks().map((p) => localizePack(p, locale).pack);
  return <PacksBrowser packs={packs} locale={locale} />;
}
