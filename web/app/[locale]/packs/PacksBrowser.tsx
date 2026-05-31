"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Pack } from "@/lib/packs";
import { getDict, localeHref, term, type Locale } from "@/lib/i18n";

interface Props {
  packs: Pack[];
  locale: Locale;
}

type AgentSizeFilter = "all" | "solo" | "team";

export default function PacksBrowser({ packs, locale }: Props) {
  const t = getDict(locale);
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<string | null>(null);
  const [platform, setPlatform] = useState<string | null>(null);
  const [audience, setAudience] = useState<string | null>(null);
  const [size, setSize] = useState<AgentSizeFilter>("all");

  const roles = useMemo(() => unique(packs.map((p) => p.role)).sort(), [packs]);

  const platforms = useMemo(
    () =>
      unique(
        packs.flatMap((p) =>
          p.compatibility.platforms
            .filter((pl) => pl.tested || pl.status === "supported")
            .map((pl) => pl.id),
        ),
      ).sort(),
    [packs],
  );

  const audiences = useMemo(
    () => unique(packs.flatMap((p) => p.audience)).sort(),
    [packs],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return packs.filter((p) => {
      if (role && p.role !== role) return false;
      if (audience && !p.audience.includes(audience)) return false;
      if (platform) {
        const has = p.compatibility.platforms.some(
          (pl) => pl.id === platform && (pl.tested || pl.status === "supported"),
        );
        if (!has) return false;
      }
      if (size === "solo" && p.agents.length !== 1) return false;
      if (size === "team" && p.agents.length === 1) return false;
      if (q) {
        const hay = [
          p.name,
          p.description,
          p.role,
          p.category,
          ...p.audience,
          ...(p.tags ?? []),
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [packs, query, role, audience, platform, size]);

  const anyFilter =
    query !== "" ||
    role !== null ||
    audience !== null ||
    platform !== null ||
    size !== "all";

  return (
    <div>
      <header className="mb-6">
        <h1 className="text-3xl font-semibold tracking-tight">{t.browse.title}</h1>
        <p className="mt-2 text-stone-600">{t.browse.subtitle(packs.length)}</p>
      </header>

      {/* Search + filters */}
      <div className="mb-6 space-y-3">
        <input
          type="search"
          placeholder={t.browse.searchPlaceholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full sm:max-w-md px-3 py-2 text-sm border border-stone-300 rounded-md focus:outline-none focus:border-stone-500"
        />

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <FilterGroup label={t.browse.filterBuiltFor}>
            <Chip active={audience === null} onClick={() => setAudience(null)}>
              {t.browse.filterAll}
            </Chip>
            {audiences.map((a) => (
              <Chip
                key={a}
                active={audience === a}
                onClick={() => setAudience(a)}
              >
                {term(locale, a)}
              </Chip>
            ))}
          </FilterGroup>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <FilterGroup label={t.browse.filterRole}>
            <Chip active={role === null} onClick={() => setRole(null)}>
              {t.browse.filterAll}
            </Chip>
            {roles.map((r) => (
              <Chip key={r} active={role === r} onClick={() => setRole(r)}>
                {term(locale, r)}
              </Chip>
            ))}
          </FilterGroup>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <FilterGroup label={t.browse.filterPlatform}>
            <Chip active={platform === null} onClick={() => setPlatform(null)}>
              {t.browse.filterAll}
            </Chip>
            {platforms.map((pl) => (
              <Chip
                key={pl}
                active={platform === pl}
                onClick={() => setPlatform(pl)}
              >
                {pl}
              </Chip>
            ))}
          </FilterGroup>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <FilterGroup label={t.browse.filterSize}>
            <Chip active={size === "all"} onClick={() => setSize("all")}>
              {t.browse.filterAll}
            </Chip>
            <Chip active={size === "solo"} onClick={() => setSize("solo")}>
              {t.browse.filterSolo}
            </Chip>
            <Chip active={size === "team"} onClick={() => setSize("team")}>
              {t.browse.filterTeam}
            </Chip>
          </FilterGroup>
        </div>

        {anyFilter && (
          <div className="flex items-center gap-3 text-xs text-stone-500">
            <span>{t.browse.showing(filtered.length, packs.length)}</span>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setRole(null);
                setAudience(null);
                setPlatform(null);
                setSize("all");
              }}
              className="underline hover:text-stone-700"
            >
              {t.browse.clearFilters}
            </button>
          </div>
        )}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 text-stone-500">
          {packs.length === 0 ? (
            <p>{t.browse.noneInDir}</p>
          ) : (
            <p>{t.browse.noneMatch}</p>
          )}
        </div>
      ) : (
        <ul className="grid sm:grid-cols-2 gap-5">
          {filtered.map((pack) => (
            <li key={pack.id}>
              <Link
                href={localeHref(locale, `/packs/${pack.id}`)}
                className="block bg-white border border-stone-200 rounded-lg p-5 hover:border-stone-400 transition-colors h-full"
              >
                <div className="flex items-start justify-between mb-2 gap-3">
                  <h2 className="font-medium text-lg leading-tight">{pack.name}</h2>
                  <span className="text-xs text-stone-400 shrink-0 mt-1">
                    v{pack.version}
                  </span>
                </div>
                <p className="text-xs text-stone-500 mb-3">
                  {t.browse.by(pack.author.handle)}
                </p>
                <p className="text-sm text-stone-600 line-clamp-3 mb-4">
                  {pack.description}
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="text-xs bg-stone-100 text-stone-700 px-2 py-0.5 rounded">
                    {term(locale, pack.role)}
                  </span>
                  <span className="text-xs bg-stone-100 text-stone-700 px-2 py-0.5 rounded">
                    {term(locale, pack.category)}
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
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function FilterGroup({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <span className="text-stone-500 uppercase tracking-wider mr-1 shrink-0">
        {label}
      </span>
      {children}
    </>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-2.5 py-1 rounded-full border transition-colors ${
        active
          ? "bg-stone-900 text-white border-stone-900"
          : "bg-white text-stone-700 border-stone-300 hover:border-stone-500"
      }`}
    >
      {children}
    </button>
  );
}

function unique<T>(arr: T[]): T[] {
  return Array.from(new Set(arr));
}
