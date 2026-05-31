"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, localeHref, stripLocale, type Locale } from "@/lib/i18n";

const LABELS: Record<Locale, string> = { en: "EN", zh: "中文" };

/** Language switcher: links to the current path under each locale. */
export default function LangToggle({ locale }: { locale: Locale }) {
  const pathname = usePathname() || `/${locale}`;
  const rest = stripLocale(pathname);

  return (
    <div
      className="flex items-center text-sm"
      role="group"
      aria-label="Language / 语言"
    >
      {locales.map((l, i) => (
        <span key={l} className="flex items-center">
          {i > 0 && <span className="text-stone-300 mx-1.5">·</span>}
          <Link
            href={localeHref(l, rest)}
            aria-current={l === locale ? "true" : undefined}
            className={
              l === locale
                ? "font-semibold text-stone-900"
                : "text-stone-500 hover:text-stone-800"
            }
          >
            {LABELS[l]}
          </Link>
        </span>
      ))}
    </div>
  );
}
