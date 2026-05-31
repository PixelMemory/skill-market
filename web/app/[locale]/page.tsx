import Link from "next/link";
import {
  getAllPacks,
  getFeaturedPacks,
  getShowcasePacks,
  localizePack,
  type Pack,
} from "@/lib/packs";
import { getDict, isLocale, localeHref, term, type Locale } from "@/lib/i18n";
import StartHere, { type QuizPack } from "./StartHere";

export default function HomePage({ params }: { params: { locale: string } }) {
  const locale: Locale = isLocale(params.locale) ? params.locale : "en";
  const t = getDict(locale);
  const loc = (p: Pack) => localizePack(p, locale).pack;

  const allPacks = getAllPacks();
  const showcase = getShowcasePacks(3).map(loc);
  const featured = getFeaturedPacks(4).map(loc);
  const quizPacks: QuizPack[] = allPacks.map((p) => {
    const lp = loc(p);
    return {
      id: lp.id,
      name: lp.name,
      description: lp.description,
      role: lp.role,
      category: lp.category,
      audience: lp.audience,
      agents: lp.agents.length,
      tested: lp.compatibility.platforms.some(
        (pl) => pl.id === "claude-code" && pl.tested,
      ),
    };
  });

  const stepLabel = (n: number) => (locale === "zh" ? `第 ${n} 步` : `Step ${n}`);

  return (
    <div className="space-y-16">
      {/* Hero */}
      <section className="pt-8 pb-4">
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-balance max-w-3xl">
          {t.home.heroTitle}
        </h1>
        <p className="mt-5 text-lg text-stone-600 max-w-2xl text-balance">
          {t.home.heroSubtitle}
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            href={localeHref(locale, "/packs")}
            className="rounded-md bg-stone-900 text-white text-sm font-medium px-4 py-2 hover:bg-stone-700 transition-colors"
          >
            {t.home.heroBrowse(allPacks.length)}
          </Link>
          <Link
            href={localeHref(locale, "/about")}
            className="rounded-md border border-stone-300 text-sm font-medium px-4 py-2 hover:bg-stone-100 transition-colors"
          >
            {t.home.heroHowItWorks}
          </Link>
        </div>
      </section>

      {/* Cold-start: job-to-be-done picker */}
      <StartHere packs={quizPacks} locale={locale} />

      {/* Showcase — one role pitch per audience */}
      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-500 mb-4">
          {t.home.builtFor}
        </h2>
        <div className="grid md:grid-cols-3 gap-4">
          {showcase.map((pack) => (
            <Link
              key={pack.id}
              href={localeHref(locale, `/packs/${pack.id}`)}
              className="bg-white border border-stone-200 rounded-lg p-5 hover:border-stone-400 transition-colors block group"
            >
              <div className="text-xs uppercase tracking-wider text-stone-500 mb-1">
                {pack.audience[0] ? term(locale, pack.audience[0]) : ""}
              </div>
              <h3 className="font-medium text-lg leading-tight mb-2 group-hover:text-stone-700">
                {pack.name}
              </h3>
              <p className="text-sm text-stone-600 line-clamp-3 mb-3">
                {pack.description}
              </p>
              <div className="text-sm text-stone-900 font-medium">
                {t.home.seePack}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* How it works — compressed */}
      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-500 mb-4">
          {t.home.howItWorksTitle}
        </h2>
        <ol className="grid sm:grid-cols-3 gap-6">
          <li className="bg-white border border-stone-200 rounded-lg p-5">
            <div className="text-stone-400 text-sm mb-2">{stepLabel(1)}</div>
            <h3 className="font-medium mb-1">{t.home.step1Title}</h3>
            <p className="text-sm text-stone-600">{t.home.step1Body}</p>
          </li>
          <li className="bg-white border border-stone-200 rounded-lg p-5">
            <div className="text-stone-400 text-sm mb-2">{stepLabel(2)}</div>
            <h3 className="font-medium mb-1">{t.home.step2Title}</h3>
            <p className="text-sm text-stone-600">
              {t.home.step2BodyPre}
              <code className="text-xs bg-stone-100 px-1 py-0.5 rounded">
                npx skillmarket install
              </code>
              {t.home.step2BodyPost}
            </p>
          </li>
          <li className="bg-white border border-stone-200 rounded-lg p-5">
            <div className="text-stone-400 text-sm mb-2">{stepLabel(3)}</div>
            <h3 className="font-medium mb-1">{t.home.step3Title}</h3>
            <p className="text-sm text-stone-600">{t.home.step3Body}</p>
          </li>
        </ol>
      </section>

      {/* Featured packs — diverse selection */}
      <section>
        <div className="flex items-baseline justify-between mb-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-500">
            {t.home.featuredTitle}
          </h2>
          <Link
            href={localeHref(locale, "/packs")}
            className="text-sm text-stone-600 hover:text-stone-900"
          >
            {t.home.featuredSeeAll}
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 gap-5">
          {featured.map((pack) => (
            <Link
              key={pack.id}
              href={localeHref(locale, `/packs/${pack.id}`)}
              className="bg-white border border-stone-200 rounded-lg p-5 hover:border-stone-400 transition-colors block"
            >
              <div className="flex items-start justify-between mb-2 gap-3">
                <h3 className="font-medium text-lg leading-tight">
                  {pack.name}
                </h3>
                <span className="text-xs text-stone-400 shrink-0 mt-1">
                  v{pack.version}
                </span>
              </div>
              <p className="text-sm text-stone-600 line-clamp-3 mb-3">
                {pack.description}
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="text-xs bg-stone-100 text-stone-700 px-2 py-0.5 rounded">
                  {term(locale, pack.role)}
                </span>
                <span className="text-xs bg-stone-100 text-stone-700 px-2 py-0.5 rounded">
                  {t.common.agentCount(pack.agents.length)}
                </span>
                {pack.compatibility.platforms
                  .filter((p) => p.tested || p.status === "supported")
                  .map((p) => (
                    <span
                      key={p.id}
                      className={`text-xs px-2 py-0.5 rounded ${
                        p.tested
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {p.id}
                      {p.tested ? "" : ` ${t.common.untested}`}
                    </span>
                  ))}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Why specialized packs */}
      <section className="border-t border-stone-200 pt-12">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-500 mb-4">
          {t.home.whyTitle}
        </h2>
        <div className="prose prose-stone max-w-none text-stone-700 leading-relaxed">
          <p>{t.home.whyBody}</p>
          <p className="mt-3 text-sm">
            <Link
              href={localeHref(locale, "/about")}
              className="underline hover:text-stone-900"
            >
              {t.home.whyLink}
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
