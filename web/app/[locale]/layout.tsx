import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import {
  type Locale,
  locales,
  isLocale,
  getDict,
  localeHref,
  alternatesFor,
} from "@/lib/i18n";
import LangToggle from "./LangToggle";

// Only the locales we ship are generated; anything else 404s.
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale: Locale = isLocale(params.locale) ? params.locale : "en";
  const t = getDict(locale);
  return {
    metadataBase: new URL(SITE_URL),
    title: t.meta.siteTitle,
    description: t.meta.siteDescription,
    applicationName: SITE_NAME,
    alternates: alternatesFor(locale, "/"),
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title: t.meta.siteTitle,
      description: t.meta.siteDescription,
      url: localeHref(locale, "/"),
      locale: t.meta.ogLocale,
    },
    twitter: {
      card: "summary_large_image",
      title: t.meta.siteTitle,
      description: t.meta.siteDescription,
    },
  };
}

// No <html>/<body> here (those live in the root layout). The `display: contents`
// wrapper lets header/main/footer be the body's flex children while still
// tagging the subtree with the right `lang`.
export default function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: { locale: string };
}>) {
  if (!isLocale(params.locale)) notFound();
  const locale = params.locale;
  const t = getDict(locale);

  return (
    <div className="contents" lang={t.meta.htmlLang}>
      <header className="border-b border-stone-200 bg-white">
        <nav className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <Link
            href={localeHref(locale, "/")}
            className="font-semibold text-lg tracking-tight hover:text-stone-700"
          >
            {t.common.brand}
          </Link>
          <div className="flex items-center gap-5 sm:gap-6 text-sm">
            <ul className="flex gap-5 sm:gap-6">
              <li>
                <Link
                  href={localeHref(locale, "/packs")}
                  className="text-stone-600 hover:text-stone-900"
                >
                  {t.common.browsePacks}
                </Link>
              </li>
              <li>
                <Link
                  href={localeHref(locale, "/about")}
                  className="text-stone-600 hover:text-stone-900"
                >
                  {t.common.about}
                </Link>
              </li>
              <li className="hidden sm:block">
                <a
                  href="https://github.com/PixelMemory/skill-market"
                  className="text-stone-600 hover:text-stone-900"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t.common.github}
                </a>
              </li>
            </ul>
            <LangToggle locale={locale} />
          </div>
        </nav>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-10">
        {children}
      </main>

      <footer className="border-t border-stone-200 bg-white">
        <div className="max-w-5xl mx-auto px-6 py-6 text-sm text-stone-500 flex flex-col sm:flex-row gap-2 sm:gap-6 sm:justify-between">
          <span>{t.common.footerTagline}</span>
          <span>
            {t.common.footerPackFormat}{" "}
            <a
              href="https://github.com/PixelMemory/skill-market"
              className="underline hover:text-stone-700"
            >
              v1.0
            </a>
          </span>
        </div>
      </footer>
    </div>
  );
}
