"use client";

import { useState } from "react";
import Link from "next/link";
import { getDict, localeHref, type Locale } from "@/lib/i18n";

/** Minimal, serializable pack shape the quiz needs (passed from the server page). */
export interface QuizPack {
  id: string;
  name: string;
  description: string;
  role: string;
  category: string;
  audience: string[];
  agents: number;
  tested: boolean;
}

type JobKey = "code" | "research" | "users" | "data" | "win" | "learn" | "media";

// Job-to-be-done buckets mapped to pack categories (kept correct as the catalog
// grows). Labels/blurbs come from the dictionary; a bucket shows only if a pack
// matches it.
const JOBS: { key: JobKey; categories: string[] }[] = [
  { key: "code", categories: ["developer-tools"] },
  { key: "research", categories: ["academic-research"] },
  { key: "users", categories: ["office-automation"] },
  { key: "data", categories: ["data"] },
  { key: "win", categories: ["writing", "sales-and-marketing"] },
  { key: "learn", categories: ["education"] },
  { key: "media", categories: ["creative"] },
];

function matchPacks(packs: QuizPack[], categories: string[]): QuizPack[] {
  return packs
    .filter((p) => categories.includes(p.category))
    .sort((a, b) => {
      // Prefer tested, then multi-agent ("team") packs, then alphabetical.
      if (a.tested !== b.tested) return a.tested ? -1 : 1;
      if ((a.agents > 1) !== (b.agents > 1)) return a.agents > 1 ? -1 : 1;
      return a.name.localeCompare(b.name);
    })
    .slice(0, 3);
}

export default function StartHere({
  packs,
  locale,
}: {
  packs: QuizPack[];
  locale: Locale;
}) {
  const t = getDict(locale);
  const [active, setActive] = useState<JobKey | null>(null);

  // Only offer jobs that actually have a matching pack today.
  const jobs = JOBS.filter((j) =>
    packs.some((p) => j.categories.includes(p.category)),
  );
  const activeJob = jobs.find((j) => j.key === active) ?? null;
  const results = activeJob ? matchPacks(packs, activeJob.categories) : [];

  return (
    <section className="bg-stone-100/70 border border-stone-200 rounded-xl p-6">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-500 mb-1">
        {t.quiz.title}
      </h2>
      <p className="text-stone-600 text-sm mb-4">{t.quiz.subtitle}</p>

      <div className="flex flex-wrap gap-2">
        {jobs.map((job) => {
          const selected = job.key === active;
          return (
            <button
              key={job.key}
              type="button"
              onClick={() => setActive(selected ? null : job.key)}
              aria-pressed={selected}
              className={`text-sm rounded-full px-3.5 py-1.5 border transition-colors ${
                selected
                  ? "bg-stone-900 text-white border-stone-900"
                  : "bg-white text-stone-700 border-stone-300 hover:border-stone-400"
              }`}
            >
              {t.quiz.jobs[job.key].label}
            </button>
          );
        })}
      </div>

      {activeJob && (
        <div className="mt-5">
          <p className="text-sm text-stone-500 mb-3">
            {t.quiz.jobs[activeJob.key].blurb} —{" "}
            {results.length === 1 ? t.quiz.bestMatch : t.quiz.topMatches(results.length)}
          </p>
          <div className="grid sm:grid-cols-3 gap-3">
            {results.map((pack) => (
              <Link
                key={pack.id}
                href={localeHref(locale, `/packs/${pack.id}`)}
                className="bg-white border border-stone-200 rounded-lg p-4 hover:border-stone-400 transition-colors block group"
              >
                <h3 className="font-medium leading-tight mb-1 group-hover:text-stone-700">
                  {pack.name}
                </h3>
                <p className="text-xs text-stone-600 line-clamp-2 mb-2">
                  {pack.description}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <span className="text-[11px] bg-stone-100 text-stone-700 px-1.5 py-0.5 rounded">
                    {t.common.agentCount(pack.agents)}
                  </span>
                  {pack.tested && (
                    <span className="text-[11px] bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded">
                      {t.common.tested}
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
