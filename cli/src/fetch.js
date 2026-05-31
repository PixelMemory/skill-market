import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";
import { x as tarExtract } from "tar";
import { info, ok, UserError } from "./util.js";

/**
 * Download a Skill Market pack from a GitHub repo to a local temp directory.
 * Returns the absolute path to the extracted pack directory.
 *
 * Strategy: fetch the repo's tarball, extract only the packs/<id>/ subtree
 * to a temp directory, return its path. Caller is responsible for cleanup
 * via cleanupFetchedPack().
 */
export async function fetchPack(packId, { repo, ref }) {
  if (!/^[a-z][a-z0-9-]*$/.test(packId)) {
    throw new UserError(`Invalid pack id: ${packId}`);
  }
  if (!/^[\w./-]+\/[\w./-]+$/.test(repo)) {
    throw new UserError(`Invalid repo "${repo}". Expected "owner/name".`);
  }

  const tarballUrl = `https://api.github.com/repos/${repo}/tarball/${encodeURIComponent(ref)}`;
  info(`Fetching ${repo}@${ref} ...`);

  const res = await fetch(tarballUrl, {
    headers: { "User-Agent": "skillmarket-cli" },
  });
  if (!res.ok) {
    throw new UserError(
      `Failed to fetch ${tarballUrl}: HTTP ${res.status}. ` +
        `Check the repo and ref exist and are public.`,
    );
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "skill-market-"));

  // GitHub tarballs nest everything under <repo-name>-<ref>/. We strip one
  // path component, then filter to packs/<id>/.
  const wantPrefix = `packs/${packId}/`;
  let matchedAnyFile = false;

  await pipeline(
    Readable.fromWeb(res.body),
    tarExtract({
      cwd: tmpDir,
      strip: 1,
      filter: (filepath) => {
        // tar paths from GitHub look like "<repo>-<ref>/packs/<id>/..."
        // The filter sees the original path, so mirror strip: 1 before matching.
        const stripped = stripFirstPathComponent(filepath);
        if (stripped.startsWith(wantPrefix) || stripped === wantPrefix.slice(0, -1)) {
          matchedAnyFile = true;
          return true;
        }
        return false;
      },
    }),
  );

  const extracted = path.join(tmpDir, "packs", packId);
  if (!matchedAnyFile || !fs.existsSync(extracted)) {
    fs.rmSync(tmpDir, { recursive: true, force: true });
    throw new UserError(
      `Pack "${packId}" not found in ${repo}@${ref}. ` +
        `Run \`skillmarket list\` to see available packs.`,
    );
  }

  ok(`Fetched to ${extracted}`);
  return { packDir: extracted, tmpDir };
}

export function cleanupFetchedPack(tmpDir) {
  if (tmpDir && fs.existsSync(tmpDir)) {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function stripFirstPathComponent(filepath) {
  const parts = filepath.split("/");
  if (parts.length <= 1) return "";
  return parts.slice(1).join("/");
}

/**
 * List available pack IDs by reading the repo's packs/ directory listing
 * via the GitHub API.
 */
export async function listAvailablePacks({ repo, ref }) {
  const apiUrl = `https://api.github.com/repos/${repo}/contents/packs?ref=${ref}`;
  const res = await fetch(apiUrl, {
    headers: { "User-Agent": "skillmarket-cli" },
  });
  if (!res.ok) {
    throw new UserError(`Failed to list packs from ${repo}@${ref}: HTTP ${res.status}`);
  }
  const entries = await res.json();
  if (!Array.isArray(entries)) {
    throw new UserError(`Unexpected response from GitHub: ${JSON.stringify(entries).slice(0, 200)}`);
  }
  return entries.filter((e) => e.type === "dir").map((e) => e.name);
}
