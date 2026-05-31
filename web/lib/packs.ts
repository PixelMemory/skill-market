/**
 * Server-side module that reads skill packs from the filesystem.
 *
 * V1: the marketplace's "database" is the packs/ directory at the repo root.
 * Every subdirectory containing a pack.yaml is a pack. We parse the YAML and
 * expose typed accessors for the rest of the app.
 *
 * This module is server-only (filesystem access). Do not import from client
 * components.
 */

import fs from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";
import type { Locale } from "./i18n";

// ─────────────────────────────────────────────────────────────────────
// Types (mirror spec/manifest.schema.json)
// ─────────────────────────────────────────────────────────────────────

export interface PackAuthor {
  name: string;
  handle: string;
  url?: string;
  contact?: string;
}

export interface PackPlatform {
  id: string;
  tested: boolean;
  status?: "supported" | "planned" | "unsupported";
  recommended_model?: string;
  minimum_model?: string;
  notes?: string;
}

export interface PackTool {
  id: string;
  reason: string;
}

export interface PackMcpServer {
  name: string;
  package?: string;
  reason: string;
}

export interface PackAgent {
  id: string;
  role: "manager" | "worker" | "solo";
  file: string;
  description: string;
}

export interface PackInput {
  name: string;
  type: "text" | "number" | "file" | "choice" | "boolean";
  required: boolean;
  description: string;
  default?: unknown;
  example?: unknown;
  choices?: string[];
}

export interface PackOutput {
  name: string;
  type: "text" | "file" | "files" | "data";
  format?: string;
  description: string;
}

export interface PackInstall {
  type: "subagents" | "skills" | "extension" | "manual-paste";
  destination: string;
  files: Array<{ source: string; dest: string }>;
  /** Only present when type is "manual-paste". */
  paste_target?: string;
  /** Only present when type is "manual-paste". */
  paste_url?: string;
}

export interface PackExample {
  input?: string;
  output?: string;
}

export interface PackMediaItem {
  /** Public URL, served from /pack-media/<id>/. */
  src: string;
  type: "image" | "video";
  caption?: string;
}

/**
 * Optional machine-assisted translations for a pack, loaded from
 * packs/<id>/i18n/<locale>.yaml. Keys must match the manifest's identifiers
 * exactly (agent ids, input/output names, media filenames). Every field is
 * optional — the loader falls back to the authoritative English per-field.
 */
export interface PackI18n {
  description?: string;
  workflow_description?: string;
  /** agent id → translated description */
  agents?: Record<string, string>;
  /** input name → translated description */
  inputs?: Record<string, string>;
  /** output name → translated description */
  outputs?: Record<string, string>;
  /** media filename (the `src` basename) → translated caption */
  media_captions?: Record<string, string>;
}

export interface Pack {
  /** Filesystem directory name (kebab-case). Same as `id` for valid packs. */
  dir: string;
  schema_version: string;
  id: string;
  name: string;
  version: string;
  description: string;
  author: PackAuthor;
  role: string;
  category: string;
  audience: string[];
  tags?: string[];
  compatibility: {
    platforms: PackPlatform[];
    required_tools: PackTool[];
    required_mcp_servers?: PackMcpServer[];
  };
  agents: PackAgent[];
  workflow: {
    entry_point: string;
    description: string;
    checkpoints?: string[];
  };
  inputs?: PackInput[];
  outputs?: PackOutput[];
  install: Record<string, PackInstall>;
  /** Contents of the pack's README.md, if present. */
  readme?: string;
  /** Contents of the pack's README.zh.md, if present (machine-assisted zh-CN). */
  readmeZh?: string;
  /** Parsed packs/<id>/i18n/zh.yaml, if present. */
  i18nZh?: PackI18n;
  /** Contents of examples/input.md and examples/output.md, if present. */
  examples?: PackExample;
  /** Contents of platforms/assistant/instructions.md, if present — a phone/chat-app-ready single prompt. */
  assistantVariant?: string;
  /** Media gallery items (screenshots / diagrams / preview clips) from packs/<id>/media/. */
  media?: PackMediaItem[];
}

// ─────────────────────────────────────────────────────────────────────
// Filesystem location
// ─────────────────────────────────────────────────────────────────────

/**
 * Absolute path to the packs/ directory at the repo root.
 *
 * The web app lives at <repo>/web; packs live at <repo>/packs. We resolve
 * relative to process.cwd(), which is <repo>/web during `next dev` or
 * `next build`.
 */
function packsRoot(): string {
  return path.resolve(process.cwd(), "..", "packs");
}

// ─────────────────────────────────────────────────────────────────────
// Loaders
// ─────────────────────────────────────────────────────────────────────

/**
 * List every pack on disk, sorted by name. Caches per process.
 */
let cachedPacks: Pack[] | null = null;

export function getAllPacks(): Pack[] {
  if (cachedPacks) return cachedPacks;

  const root = packsRoot();
  if (!fs.existsSync(root)) {
    cachedPacks = [];
    return cachedPacks;
  }

  const dirs = fs
    .readdirSync(root, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name);

  const packs: Pack[] = [];
  for (const dir of dirs) {
    const packPath = path.join(root, dir);
    const manifestPath = path.join(packPath, "pack.yaml");
    if (!fs.existsSync(manifestPath)) continue;
    try {
      const raw = fs.readFileSync(manifestPath, "utf8");
      const parsed = parseYaml(raw) as Omit<Pack, "dir">;
      const readme = readIfExists(path.join(packPath, "README.md"));
      const readmeZh = readIfExists(path.join(packPath, "README.zh.md"));
      const i18nZh = readPackI18n(path.join(packPath, "i18n", "zh.yaml"));
      const inputEx = readIfExists(path.join(packPath, "examples", "input.md"));
      const outputEx = readIfExists(path.join(packPath, "examples", "output.md"));
      const examples =
        inputEx || outputEx ? { input: inputEx, output: outputEx } : undefined;
      const assistantVariant = readIfExists(
        path.join(packPath, "platforms", "assistant", "instructions.md"),
      );
      const media = loadPackMedia(packPath, dir);
      packs.push({
        ...parsed,
        dir,
        readme,
        readmeZh,
        i18nZh,
        examples,
        assistantVariant,
        media,
      });
    } catch (err) {
      console.error(`Failed to parse ${manifestPath}:`, err);
    }
  }

  packs.sort((a, b) => a.name.localeCompare(b.name));
  cachedPacks = packs;
  return packs;
}

/**
 * Fetch a single pack by its id. Returns null if not found.
 */
export function getPackById(id: string): Pack | null {
  return getAllPacks().find((p) => p.id === id) ?? null;
}

/**
 * Return every distinct pack id (for static generation).
 */
export function getAllPackIds(): string[] {
  return getAllPacks().map((p) => p.id);
}

function readIfExists(filepath: string): string | undefined {
  try {
    return fs.readFileSync(filepath, "utf8");
  } catch {
    return undefined;
  }
}

/** Parse an optional i18n YAML file (packs/<id>/i18n/<locale>.yaml). */
function readPackI18n(filepath: string): PackI18n | undefined {
  const raw = readIfExists(filepath);
  if (!raw) return undefined;
  try {
    const parsed = parseYaml(raw) as PackI18n;
    return parsed && typeof parsed === "object" ? parsed : undefined;
  } catch (err) {
    console.error(`Failed to parse ${filepath}:`, err);
    return undefined;
  }
}

const IMG_EXT = new Set([".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg"]);
const VID_EXT = new Set([".mp4", ".webm"]);

/**
 * Load a pack's media gallery from packs/<id>/media/. Prefers an ordered,
 * captioned manifest.json; otherwise globs every media file (sorted by name).
 * Paths are returned as public URLs under /pack-media/<id>/ (synced there at
 * build time by scripts/sync-pack-media.mjs).
 */
function loadPackMedia(packDir: string, id: string): PackMediaItem[] | undefined {
  const mediaDir = path.join(packDir, "media");
  if (!fs.existsSync(mediaDir)) return undefined;
  const base = `/pack-media/${id}`;
  const toItem = (file: string, caption?: string): PackMediaItem | null => {
    const ext = path.extname(file).toLowerCase();
    const type = VID_EXT.has(ext) ? "video" : IMG_EXT.has(ext) ? "image" : null;
    if (!type) return null;
    return { src: `${base}/${file}`, type, caption };
  };

  const manifestPath = path.join(mediaDir, "manifest.json");
  if (fs.existsSync(manifestPath)) {
    try {
      const m = JSON.parse(fs.readFileSync(manifestPath, "utf8")) as {
        items?: Array<{ src: string; caption?: string }>;
      };
      const items = (m.items ?? [])
        .map((it) => toItem(it.src, it.caption))
        .filter((x): x is PackMediaItem => x !== null);
      if (items.length) return items;
    } catch {
      /* fall through to glob */
    }
  }

  const items = fs
    .readdirSync(mediaDir)
    .sort()
    .map((f) => toItem(f))
    .filter((x): x is PackMediaItem => x !== null);
  return items.length ? items : undefined;
}

/**
 * Build the primary (npx) install command and the fallback shell command.
 */
export function getInstallCommands(
  pack: Pack,
  platform: string,
  target = "<your-project>",
): { primary: string; fallback: string } {
  const platformFlag =
    platform === "claude-code" ? "" : ` --platform ${platform}`;
  return {
    primary: `npx skillmarket install ${pack.id} ${target}${platformFlag}`,
    fallback: `./install/install-pack.sh packs/${pack.dir} ${target}${platformFlag}`,
  };
}

/**
 * Pick featured packs to maximize audience diversity. One pack per role,
 * preferring tested packs on claude-code, falling back to alphabetical.
 */
export function getFeaturedPacks(limit = 4): Pack[] {
  const all = getAllPacks();
  const seenRoles = new Set<string>();
  const picked: Pack[] = [];
  const isTestedOnClaude = (p: Pack) =>
    p.compatibility.platforms.some(
      (pl) => pl.id === "claude-code" && pl.tested,
    );
  // First pass: one per role, tested-on-claude preferred
  const sorted = [...all].sort((a, b) => {
    const aTested = isTestedOnClaude(a) ? 0 : 1;
    const bTested = isTestedOnClaude(b) ? 0 : 1;
    if (aTested !== bTested) return aTested - bTested;
    return a.name.localeCompare(b.name);
  });
  for (const p of sorted) {
    if (picked.length >= limit) break;
    if (seenRoles.has(p.role)) continue;
    seenRoles.add(p.role);
    picked.push(p);
  }
  // Fill remaining slots with whatever's left, alphabetical
  if (picked.length < limit) {
    for (const p of sorted) {
      if (picked.length >= limit) break;
      if (!picked.includes(p)) picked.push(p);
    }
  }
  return picked;
}

/**
 * Pick one pack per audience for showcase. Returns the n most diverse packs by
 * audience and role, prioritizing tested + multi-agent demos.
 */
export function getShowcasePacks(limit = 3): Pack[] {
  const all = getAllPacks();
  const seenAudiences = new Set<string>();
  const seenRoles = new Set<string>();
  const sorted = [...all].sort((a, b) => {
    const aMulti = a.agents.length > 1 ? 0 : 1;
    const bMulti = b.agents.length > 1 ? 0 : 1;
    if (aMulti !== bMulti) return aMulti - bMulti;
    return a.name.localeCompare(b.name);
  });
  const picked: Pack[] = [];
  for (const p of sorted) {
    if (picked.length >= limit) break;
    if (seenRoles.has(p.role)) continue;
    const primaryAudience = p.audience[0];
    if (seenAudiences.has(primaryAudience)) continue;
    seenAudiences.add(primaryAudience);
    seenRoles.add(p.role);
    picked.push(p);
  }
  // Fill if under-filled
  if (picked.length < limit) {
    for (const p of sorted) {
      if (picked.length >= limit) break;
      if (!picked.includes(p) && !seenRoles.has(p.role)) {
        picked.push(p);
        seenRoles.add(p.role);
      }
    }
  }
  return picked;
}

// ─────────────────────────────────────────────────────────────────────
// Localization
// ─────────────────────────────────────────────────────────────────────

/**
 * Return a view of the pack with user-facing prose swapped to `locale` where a
 * translation exists, falling back to the authoritative English per-field. Pure
 * (returns a new object; never mutates the cached pack). `translated` is true if
 * any field was actually swapped — used to show the machine-assisted notice.
 */
export function localizePack(
  pack: Pack,
  locale: Locale,
): { pack: Pack; translated: boolean } {
  if (locale === "en" || !pack.i18nZh) return { pack, translated: false };
  const t = pack.i18nZh;
  let translated = false;
  const pick = (zh: string | undefined, en: string): string => {
    const v = zh?.trim();
    if (v) {
      translated = true;
      return v;
    }
    return en;
  };

  const description = pick(t.description, pack.description);
  const workflow = {
    ...pack.workflow,
    description: pick(t.workflow_description, pack.workflow.description),
  };
  const agents = pack.agents.map((a) => ({
    ...a,
    description: pick(t.agents?.[a.id], a.description),
  }));
  const inputs = pack.inputs?.map((i) => ({
    ...i,
    description: pick(t.inputs?.[i.name], i.description),
  }));
  const outputs = pack.outputs?.map((o) => ({
    ...o,
    description: pick(t.outputs?.[o.name], o.description),
  }));
  const media = pack.media?.map((m) => {
    const file = m.src.split("/").pop() ?? "";
    const caption = t.media_captions?.[file]?.trim();
    if (caption) {
      translated = true;
      return { ...m, caption };
    }
    return m;
  });

  return {
    pack: { ...pack, description, workflow, agents, inputs, outputs, media },
    translated,
  };
}

/**
 * Pick the README to render for a locale. For zh, prefer README.zh.md and flag
 * a fallback when only the English README exists.
 */
export function getReadme(
  pack: Pack,
  locale: Locale,
): { content?: string; isFallback: boolean } {
  if (locale === "zh") {
    if (pack.readmeZh) return { content: pack.readmeZh, isFallback: false };
    return { content: pack.readme, isFallback: true };
  }
  return { content: pack.readme, isFallback: false };
}
