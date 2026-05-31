import Link from "next/link";

// Rendered inside the localized chrome. The body is bilingual because Next's
// not-found boundary can't read the [locale] route param.
export default function LocaleNotFound() {
  return (
    <div className="py-20 text-center space-y-6">
      <p className="text-sm uppercase tracking-wider text-stone-500">404</p>
      <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
        这个页面走丢了 · This page wandered off.
      </h1>
      <p className="text-stone-600 max-w-md mx-auto">
        你要找的技能包或页面不存在(或已移动)。
        <br />
        The pack or page you&apos;re looking for doesn&apos;t exist (or moved).
      </p>
      <div className="flex flex-wrap gap-3 justify-center pt-2">
        <Link
          href="/zh/packs"
          className="rounded-md bg-stone-900 text-white text-sm font-medium px-4 py-2 hover:bg-stone-700 transition-colors"
        >
          浏览技能包 →
        </Link>
        <Link
          href="/en/packs"
          className="rounded-md border border-stone-300 text-sm font-medium px-4 py-2 hover:bg-stone-100 transition-colors"
        >
          Browse packs →
        </Link>
      </div>
    </div>
  );
}
