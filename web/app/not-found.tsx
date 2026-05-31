import Link from "next/link";

/**
 * Global 404 for paths outside any locale. Renders inside the root layout.
 * Middleware redirects locale-less paths into a locale, so this is a rare
 * fallback — it's bilingual and just routes the visitor to a locale home.
 */
export default function GlobalNotFound() {
  return (
    <main className="flex-1 flex items-center justify-center px-6 py-20">
      <div className="text-center space-y-6 max-w-md">
        <p className="text-sm uppercase tracking-wider text-stone-500">404</p>
        <h1 className="text-2xl font-semibold tracking-tight">
          页面走丢了 · Page not found
        </h1>
        <div className="flex flex-wrap gap-3 justify-center pt-2">
          <Link
            href="/zh"
            className="rounded-md bg-stone-900 text-white text-sm font-medium px-4 py-2 hover:bg-stone-700 transition-colors"
          >
            进入中文站 →
          </Link>
          <Link
            href="/en"
            className="rounded-md border border-stone-300 text-sm font-medium px-4 py-2 hover:bg-stone-100 transition-colors"
          >
            Go to English site →
          </Link>
        </div>
      </div>
    </main>
  );
}
