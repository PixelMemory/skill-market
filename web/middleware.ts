import { NextResponse, type NextRequest } from "next/server";
import { locales, defaultLocale } from "@/lib/i18n";

/** Pick a locale from Accept-Language; only zh is non-default. */
function pickLocale(req: NextRequest): string {
  const accept = (req.headers.get("accept-language") ?? "").toLowerCase();
  if (accept.includes("zh")) return "zh";
  return defaultLocale;
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const seg = pathname.split("/")[1];

  // Already locale-prefixed → let it through.
  if ((locales as readonly string[]).includes(seg)) {
    return NextResponse.next();
  }

  // No locale prefix → redirect to the preferred locale, preserving the path.
  const locale = pickLocale(req);
  const url = req.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Run on everything except Next internals, API routes, served media, the
  // metadata files, and any path with a file extension (static assets).
  matcher: [
    "/((?!_next/|api/|pack-media/|favicon.ico|robots.txt|sitemap.xml|.*\\.[\\w]+$).*)",
  ],
};
