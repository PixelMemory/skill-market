"use client";

import Link from "next/link";
import { useEffect } from "react";

// Rendered inside the localized chrome; bilingual because the error boundary
// can't read the [locale] route param.
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Surface in console / monitoring; never show internals to the user.
    console.error(error);
  }, [error]);

  return (
    <div className="py-20 text-center space-y-6">
      <p className="text-sm uppercase tracking-wider text-stone-500">
        出错了 · Something broke
      </p>
      <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
        事情没有按计划进行。· That didn&apos;t go as planned.
      </h1>
      <p className="text-stone-600 max-w-md mx-auto">
        渲染此页面时发生了意外错误。
        <br />
        An unexpected error occurred while rendering this page.
      </p>
      <div className="flex flex-wrap gap-3 justify-center pt-2">
        <button
          type="button"
          onClick={reset}
          className="rounded-md bg-stone-900 text-white text-sm font-medium px-4 py-2 hover:bg-stone-700 transition-colors"
        >
          重试 · Try again
        </button>
        <Link
          href="/zh/packs"
          className="rounded-md border border-stone-300 text-sm font-medium px-4 py-2 hover:bg-stone-100 transition-colors"
        >
          浏览技能包 / Browse packs
        </Link>
      </div>
    </div>
  );
}
