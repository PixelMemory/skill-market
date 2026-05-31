import type { Metadata } from "next";
import Link from "next/link";
import {
  getDict,
  isLocale,
  localeHref,
  alternatesFor,
  type Locale,
} from "@/lib/i18n";
import Markdown from "../Markdown";

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale: Locale = isLocale(params.locale) ? params.locale : "en";
  const t = getDict(locale);
  return {
    title: t.meta.aboutTitle,
    description: t.meta.aboutDescription,
    alternates: alternatesFor(locale, "/about"),
  };
}

export default function AboutPage({ params }: { params: { locale: string } }) {
  const locale: Locale = isLocale(params.locale) ? params.locale : "en";
  const t = getDict(locale);

  return (
    <article className="max-w-2xl mx-auto space-y-8">
      <header className="border-b border-stone-200 pb-6 mb-4">
        <Link
          href={localeHref(locale, "/")}
          className="text-sm text-stone-500 hover:text-stone-700 mb-3 inline-block"
        >
          {t.common.backHome}
        </Link>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-stone-900">
          {t.about.title}
        </h1>
        <p className="mt-3 text-stone-600">{t.about.subtitle}</p>
      </header>

      <Markdown>{t.about.body}</Markdown>

      <footer className="border-t border-stone-200 pt-6 text-sm text-stone-500">
        <Markdown>{t.about.footer}</Markdown>
      </footer>
    </article>
  );
}
