import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getAllPackIds,
  getPackById,
  getInstallCommands,
  localizePack,
  getReadme,
  type Pack,
} from "@/lib/packs";
import {
  getDict,
  isLocale,
  locales,
  localeHref,
  term,
  alternatesFor,
  type Locale,
} from "@/lib/i18n";
import Markdown from "../../Markdown";
import PhoneAssistant from "./PhoneAssistant";
import Gallery from "./Gallery";

interface Params {
  params: { locale: string; id: string };
}

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    getAllPackIds().map((id) => ({ locale, id })),
  );
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const locale: Locale = isLocale(params.locale) ? params.locale : "en";
  const t = getDict(locale);
  const base = getPackById(params.id);
  if (!base) return { title: t.meta.notFoundTitle };
  const { pack } = localizePack(base, locale);
  const title = `${pack.name}${t.meta.packTitleSuffix}`;
  return {
    title,
    description: pack.description,
    alternates: alternatesFor(locale, `/packs/${pack.id}`),
    openGraph: {
      type: "article",
      title,
      description: pack.description,
      url: localeHref(locale, `/packs/${pack.id}`),
      locale: t.meta.ogLocale,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: pack.description,
    },
  };
}

export default function PackDetailPage({ params }: Params) {
  const locale: Locale = isLocale(params.locale) ? params.locale : "en";
  const t = getDict(locale);
  const base = getPackById(params.id);
  if (!base) notFound();
  const { pack, translated } = localizePack(base, locale);

  const tested = pack.compatibility.platforms.some(
    (p) => p.id === "claude-code" && p.tested,
  );
  const platformKeys = Object.keys(pack.install);
  const primaryPlatform = platformKeys.includes("claude-code")
    ? "claude-code"
    : platformKeys[0];
  const primaryInstall = primaryPlatform
    ? getInstallCommands(pack, primaryPlatform).primary
    : null;
  const readme = getReadme(pack, locale);

  const roleLabel = (role: Pack["agents"][number]["role"]) =>
    role === "manager"
      ? t.pack.roleManager
      : role === "worker"
        ? t.pack.roleWorker
        : t.pack.roleSolo;

  return (
    <article className="space-y-10">
      {/* ── Header: name + plain pitch + friendly chips ─────────────── */}
      <header className="border-b border-stone-200 pb-8">
        <Link
          href={localeHref(locale, "/packs")}
          className="text-sm text-stone-500 hover:text-stone-700 mb-3 inline-block"
        >
          {t.common.backToPacks}
        </Link>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
          {pack.name}
        </h1>
        <p className="mt-4 text-lg text-stone-700 max-w-3xl leading-relaxed">
          {pack.description}
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <Chip>
            {pack.agents.length === 1
              ? t.pack.singleAgent
              : t.pack.agentTeam(pack.agents.length)}
          </Chip>
          {pack.audience[0] && (
            <Chip>{t.pack.forAudience(term(locale, pack.audience[0]))}</Chip>
          )}
          {tested ? (
            <span className="text-xs bg-emerald-50 text-emerald-700 px-2 py-1 rounded-full">
              {t.pack.testedChip}
            </span>
          ) : (
            <span className="text-xs bg-amber-50 text-amber-700 px-2 py-1 rounded-full">
              {t.pack.untestedChip}
            </span>
          )}
          <span className="text-xs text-stone-400 ml-1">
            v{pack.version} · @{pack.author.handle}
          </span>
        </div>
        {translated && t.pack.transNote && (
          <p className="mt-3 text-xs text-stone-400">{t.pack.transNote}</p>
        )}
      </header>

      {/* ── How it works: the visual gallery, up top ────────────────── */}
      {pack.media && pack.media.length > 0 && (
        <Section title={t.pack.howItWorks}>
          <Gallery items={pack.media} packName={pack.name} locale={locale} />
        </Section>
      )}

      {/* ── Get started: no-code path first, then the editor path ───── */}
      <Section title={t.pack.getStarted}>
        <div className="space-y-4">
          {pack.assistantVariant && (
            <div>
              <h3 className="font-medium mb-2">{t.pack.useNowNoCode}</h3>
              <PhoneAssistant instructions={pack.assistantVariant} locale={locale} />
            </div>
          )}

          <div>
            <h3 className="font-medium mb-2">
              {pack.assistantVariant ? t.pack.orInstall : t.pack.installInto}
            </h3>
            <div className="bg-white border border-stone-200 rounded-lg p-5">
              {!pack.assistantVariant && (
                <p className="text-sm text-stone-600 mb-3">{t.pack.devOnlyNote}</p>
              )}
              {primaryInstall && (
                <pre className="bg-stone-900 text-stone-100 text-sm rounded-lg p-4 overflow-x-auto">
                  <code>{primaryInstall}</code>
                </pre>
              )}
              <p className="mt-3 text-sm text-stone-500">
                {t.pack.thenOpenPre}
                <code className="text-xs bg-stone-100 px-1 py-0.5 rounded">
                  {pack.workflow.entry_point}
                </code>
                {t.pack.thenOpenPost}
              </p>
            </div>
          </div>
        </div>
      </Section>

      {/* ── What it does for you: plain inputs → outputs ────────────── */}
      {((pack.inputs && pack.inputs.length > 0) ||
        (pack.outputs && pack.outputs.length > 0)) && (
        <Section title={t.pack.whatItDoes}>
          <div className="grid md:grid-cols-2 gap-4">
            {pack.inputs && pack.inputs.length > 0 && (
              <div className="bg-white border border-stone-200 rounded-lg p-5">
                <div className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-3">
                  {t.pack.youGiveIt}
                </div>
                <ul className="space-y-2 text-sm">
                  {pack.inputs.map((input) => (
                    <li key={input.name} className="text-stone-700">
                      <span className="font-medium">
                        {input.name.replace(/_/g, " ")}
                      </span>
                      {input.required ? (
                        ""
                      ) : (
                        <span className="text-stone-400"> {t.pack.optional}</span>
                      )}{" "}
                      — {input.description}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {pack.outputs && pack.outputs.length > 0 && (
              <div className="bg-white border border-stone-200 rounded-lg p-5">
                <div className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-3">
                  {t.pack.youGetBack}
                </div>
                <ul className="space-y-2 text-sm">
                  {pack.outputs.map((output) => (
                    <li key={output.name} className="text-stone-700">
                      <span className="font-medium">
                        {output.name.replace(/_/g, " ")}
                      </span>
                      {output.format && (
                        <span className="text-xs bg-stone-100 text-stone-600 px-1.5 py-0.5 rounded ml-2">
                          {output.format}
                        </span>
                      )}
                      <span className="block text-stone-600">
                        {output.description}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </Section>
      )}

      {/* ── The team ────────────────────────────────────────────────── */}
      <Section title={pack.agents.length > 1 ? t.pack.team : t.pack.agent}>
        <ul className="space-y-3">
          {pack.agents.map((agent) => (
            <li
              key={agent.id}
              className="bg-white border border-stone-200 rounded-lg p-4"
            >
              <div className="flex items-baseline gap-3 mb-1">
                <span className="font-mono text-sm font-medium">{agent.id}</span>
                <RoleBadge role={agent.role} label={roleLabel(agent.role)} />
              </div>
              <p className="text-sm text-stone-600 whitespace-pre-line">
                {agent.description}
              </p>
            </li>
          ))}
        </ul>
        {pack.workflow.description && pack.agents.length > 1 && (
          <div className="mt-5 text-sm text-stone-700 bg-stone-100 rounded-lg p-4 whitespace-pre-line">
            <div className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">
              {t.pack.howTogether}
            </div>
            {pack.workflow.description}
          </div>
        )}
      </Section>

      {/* ── Example (a real run) — visible, it's persuasive ─────────── */}
      {pack.examples && (pack.examples.input || pack.examples.output) && (
        <Section title={t.pack.realRun}>
          <div className="grid md:grid-cols-2 gap-5">
            {pack.examples.input && (
              <ExampleBlock label={t.pack.exampleInput}>
                {pack.examples.input}
              </ExampleBlock>
            )}
            {pack.examples.output && (
              <ExampleBlock label={t.pack.exampleOutput}>
                {pack.examples.output}
              </ExampleBlock>
            )}
          </div>
        </Section>
      )}

      {/* ── Everything technical, tucked away for developers ────────── */}
      <Collapsible
        title={t.pack.devDetailsTitle}
        subtitle={t.pack.devDetailsSubtitle}
        showLabel={t.pack.show}
        hideLabel={t.pack.hide}
      >
        {/* Full install (all platforms + shell fallback) */}
        <Section title={t.pack.install}>
          <div className="space-y-5">
            {Object.entries(pack.install).map(([platformId, spec]) => {
              const { primary, fallback } = getInstallCommands(pack, platformId);
              return (
                <div key={platformId}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-medium">{platformId}</span>
                    <span className="text-xs bg-stone-100 text-stone-700 px-2 py-0.5 rounded">
                      {spec.type}
                    </span>
                  </div>
                  <pre className="bg-stone-900 text-stone-100 text-sm rounded-lg p-4 overflow-x-auto">
                    <code>{primary}</code>
                  </pre>
                  <details className="mt-2">
                    <summary className="text-xs text-stone-500 hover:text-stone-700 cursor-pointer">
                      {t.pack.shellInstaller}
                    </summary>
                    <pre className="bg-stone-100 text-stone-700 text-xs rounded p-3 mt-2 overflow-x-auto">
                      <code>{fallback}</code>
                    </pre>
                  </details>
                </div>
              );
            })}
          </div>
        </Section>

        {/* Compatibility */}
        <Section title={t.pack.compatibility}>
          <table className="w-full text-sm">
            <thead className="text-stone-500 text-xs uppercase tracking-wider">
              <tr className="border-b border-stone-200">
                <th className="text-left font-medium py-2">{t.pack.colPlatform}</th>
                <th className="text-left font-medium py-2">{t.pack.colStatus}</th>
                <th className="text-left font-medium py-2">{t.pack.colNotes}</th>
              </tr>
            </thead>
            <tbody>
              {pack.compatibility.platforms.map((p) => (
                <tr key={p.id} className="border-b border-stone-100">
                  <td className="py-3 font-medium">{p.id}</td>
                  <td className="py-3">
                    {p.tested ? (
                      <span className="text-emerald-700">
                        {t.pack.supported}
                        {p.recommended_model ? ` (${p.recommended_model})` : ""}
                      </span>
                    ) : p.status === "supported" ? (
                      <span className="text-amber-700">{t.pack.supportedUntested}</span>
                    ) : p.status === "planned" ? (
                      <span className="text-amber-700">{t.pack.planned}</span>
                    ) : (
                      <span className="text-stone-500">{t.pack.notSupported}</span>
                    )}
                  </td>
                  <td className="py-3 text-stone-600">{p.notes ?? ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>

        {/* Required tools */}
        <Section title={t.pack.requiredTools}>
          <ul className="space-y-2 text-sm">
            {pack.compatibility.required_tools.map((tool) => (
              <li key={tool.id}>
                <code className="text-xs bg-stone-100 px-1.5 py-0.5 rounded mr-2">
                  {tool.id}
                </code>
                <span className="text-stone-600">{tool.reason}</span>
              </li>
            ))}
          </ul>
          {pack.compatibility.required_mcp_servers &&
            pack.compatibility.required_mcp_servers.length > 0 && (
              <div className="mt-5">
                <div className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">
                  {t.pack.mcpServers}
                </div>
                <ul className="space-y-2 text-sm">
                  {pack.compatibility.required_mcp_servers.map((mcp) => (
                    <li key={mcp.name}>
                      <code className="text-xs bg-stone-100 px-1.5 py-0.5 rounded mr-2">
                        {mcp.name}
                      </code>
                      <span className="text-stone-600">{mcp.reason}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
        </Section>

        {/* README */}
        {readme.content && (
          <Section title={t.pack.readmeTitle}>
            <div className="bg-white border border-stone-200 rounded-lg p-6">
              {readme.isFallback && t.pack.readmeFallbackNote && (
                <p className="text-xs text-amber-700 bg-amber-50 rounded px-3 py-2 mb-4">
                  {t.pack.readmeFallbackNote}
                </p>
              )}
              <Markdown>{readme.content}</Markdown>
            </div>
          </Section>
        )}

        {/* Metadata */}
        <Section title={t.pack.metadata}>
          <dl className="grid sm:grid-cols-2 gap-3 text-sm">
            <MetaRow label={t.pack.metaId} value={pack.id} mono />
            <MetaRow label={t.pack.metaSchema} value={pack.schema_version} />
            <MetaRow label={t.pack.metaCategory} value={term(locale, pack.category)} />
            <MetaRow
              label={t.pack.metaAudience}
              value={pack.audience.map((a) => term(locale, a)).join(", ")}
            />
            {pack.tags && (
              <MetaRow label={t.pack.metaTags} value={pack.tags.join(", ")} />
            )}
          </dl>
        </Section>
      </Collapsible>
    </article>
  );
}

// ─────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-500 mb-3">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-xs bg-stone-100 text-stone-700 px-2 py-1 rounded-full">
      {children}
    </span>
  );
}

/** Native <details> disclosure — server-rendered, SEO-friendly, no client JS. */
function Collapsible({
  title,
  subtitle,
  showLabel,
  hideLabel,
  children,
}: {
  title: string;
  subtitle?: string;
  showLabel: string;
  hideLabel: string;
  children: React.ReactNode;
}) {
  return (
    <details className="group border border-stone-200 rounded-lg [&_summary::-webkit-details-marker]:hidden">
      <summary className="flex items-center justify-between gap-3 px-5 py-4 cursor-pointer hover:bg-stone-50 list-none">
        <span>
          <span className="font-medium">{title}</span>
          {subtitle && (
            <span className="block text-sm text-stone-500 font-normal">
              {subtitle}
            </span>
          )}
        </span>
        <span className="text-stone-400 text-sm shrink-0 group-open:hidden">
          {showLabel}
        </span>
        <span className="text-stone-400 text-sm shrink-0 hidden group-open:inline">
          {hideLabel}
        </span>
      </summary>
      <div className="px-5 pb-6 pt-2 space-y-8 border-t border-stone-100">
        {children}
      </div>
    </details>
  );
}

function RoleBadge({
  role,
  label,
}: {
  role: Pack["agents"][number]["role"];
  label: string;
}) {
  const styles: Record<Pack["agents"][number]["role"], string> = {
    manager: "bg-violet-50 text-violet-700",
    worker: "bg-sky-50 text-sky-700",
    solo: "bg-stone-100 text-stone-700",
  };
  return (
    <span className={`text-xs px-2 py-0.5 rounded ${styles[role] ?? styles.solo}`}>
      {label}
    </span>
  );
}

function MetaRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex gap-3 border-b border-stone-100 pb-2">
      <dt className="text-stone-500 w-32 shrink-0">{label}</dt>
      <dd className={mono ? "font-mono text-xs" : ""}>{value}</dd>
    </div>
  );
}

function ExampleBlock({
  label,
  children,
}: {
  label: string;
  children: string;
}) {
  return (
    <div className="bg-white border border-stone-200 rounded-lg p-5">
      <div className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-3">
        {label}
      </div>
      <Markdown>{children}</Markdown>
    </div>
  );
}
