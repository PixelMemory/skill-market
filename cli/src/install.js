import fs from "node:fs";
import path from "node:path";
import { loadManifest, validateManifest, getInstallBlock } from "./manifest.js";
import { fetchPack, cleanupFetchedPack } from "./fetch.js";
import { ensureTelemetryConsent, sendInstallEvent } from "./telemetry.js";
import { loadConfig } from "./config.js";
import { info, ok, warn, err, dim, bold, line, prompt, UserError } from "./util.js";

/**
 * Install a pack into a target project.
 *
 * args: {
 *   packIdOrDir: string,
 *   target: string,
 *   local: boolean,
 *   platform: string,
 *   dryRun: boolean,
 *   force: boolean,
 *   noTelemetry: boolean,
 *   repo?: string,
 *   ref?: string,
 * }
 */
export async function install(args) {
  const cfg = loadConfig();
  const repo = args.repo ?? cfg.repo;
  const ref = args.ref ?? cfg.ref;

  let packDir;
  let tmpDir = null;

  try {
    if (args.local) {
      packDir = path.resolve(args.packIdOrDir);
      if (!fs.existsSync(packDir)) {
        throw new UserError(`Local pack directory not found: ${packDir}`);
      }
    } else {
      const fetched = await fetchPack(args.packIdOrDir, { repo, ref });
      packDir = fetched.packDir;
      tmpDir = fetched.tmpDir;
    }

    // Parse and validate manifest
    const manifest = loadManifest(packDir);
    const { valid, errors } = validateManifest(manifest);
    if (!valid) {
      err(`Pack manifest is invalid:`);
      for (const e of errors) err(`  ${e}`);
      throw new UserError("Refusing to install an invalid pack.", { exitCode: 2 });
    }
    ok(`pack.yaml validates against schema v1.0`);

    const block = getInstallBlock(manifest, args.platform);
    const targetDir = path.resolve(args.target);
    if (!fs.existsSync(targetDir)) {
      throw new UserError(`Target directory not found: ${targetDir}`, { exitCode: 3 });
    }

    const destDir = resolveWithinTarget(
      targetDir,
      stripTrailingSlash(block.destination),
      "install destination",
      { allowEmpty: true },
    );
    info(`Pack:   ${bold(manifest.name)} (${manifest.id}, v${manifest.version})`);
    dim(`  platform:    ${args.platform} (type: ${block.type})`);
    info(`Target: ${targetDir}`);
    dim(`  install dir: ${destDir}`);

    if (args.dryRun) warn("DRY RUN — no files will be written.");

    // Plan + conflict check
    const plan = [];
    let conflicts = 0;
    for (const f of block.files) {
      const src = resolveWithinTarget(packDir, f.source, `source path ${f.source}`);
      const dst = resolveWithinTarget(destDir, f.dest, `destination path ${f.dest}`);
      if (!fs.existsSync(src)) {
        throw new UserError(`Source file missing from pack: ${f.source}`, { exitCode: 2 });
      }
      plan.push({ src, dst });
      if (fs.existsSync(dst)) {
        warn(`Conflict: ${dst} already exists`);
        conflicts++;
      } else {
        ok(`Will install: ${f.dest}`);
      }
    }

    if (conflicts > 0 && !args.force && !args.dryRun) {
      const proceed = await prompt(
        `${conflicts} file(s) already exist. Overwrite?`,
      );
      if (!proceed) {
        throw new UserError(`Aborted. Rerun with --force to overwrite.`, { exitCode: 4 });
      }
    }

    if (args.dryRun) {
      info(`Dry run complete. ${plan.length} file(s) would be written.`);
      return { manifest, written: 0 };
    }

    // Execute
    fs.mkdirSync(destDir, { recursive: true });
    const logDir = path.join(targetDir, ".skill-market", "installed");
    fs.mkdirSync(logDir, { recursive: true });
    const logFile = path.join(logDir, `${manifest.id}.log`);
    const logLines = [
      `# Skill Market install log`,
      `# Pack: ${manifest.name} (${manifest.id} v${manifest.version})`,
      `# Platform: ${args.platform} (type: ${block.type})`,
      `# Installed: ${new Date().toISOString()}`,
      `# Files (one per line; delete these to uninstall):`,
    ];

    for (const { src, dst } of plan) {
      fs.mkdirSync(path.dirname(dst), { recursive: true });
      fs.copyFileSync(src, dst);
      logLines.push(dst);
      ok(`Installed: ${path.relative(targetDir, dst)}`);
    }

    fs.writeFileSync(logFile, logLines.join("\n") + "\n", "utf8");

    line();
    info(`Done.`);
    line(`  Installed ${plan.length} file(s) into ${destDir}`);
    line(`  Install log: ${logFile}`);
    line();

    if (block.type === "manual-paste") {
      line(`${bold("Manual paste required.")}`);
      line(`  The exported file is NOT auto-loaded — paste it into:`);
      line(`    ${bold(block.paste_target ?? "(see pack README)")}`);
      if (block.paste_url) line(`    URL: ${block.paste_url}`);
    } else {
      line(`Next steps:`);
      line(`  1. Open ${targetDir} in the host platform`);
      line(`  2. Ask the entry-point agent to do its job (see the pack's README.md)`);
      line(`  3. To uninstall, delete the files listed in ${logFile}`);
    }

    line();
    dim(`Used it? Tell us if it worked:  skillmarket feedback ${manifest.id}`);

    // Telemetry (best-effort)
    if (!args.noTelemetry) {
      const consented = await ensureTelemetryConsent();
      if (consented) {
        await sendInstallEvent({
          event: "install",
          pack_id: manifest.id,
          pack_version: manifest.version,
          platform: args.platform,
          success: true,
          ts: new Date().toISOString(),
        });
      }
    }

    return { manifest, written: plan.length };
  } catch (e) {
    if (!args.noTelemetry) {
      const cfg2 = loadConfig();
      if (cfg2.telemetry === true) {
        await sendInstallEvent({
          event: "install",
          pack_id: args.packIdOrDir,
          platform: args.platform,
          success: false,
          error_class: e?.constructor?.name ?? "Error",
          ts: new Date().toISOString(),
        });
      }
    }
    throw e;
  } finally {
    if (tmpDir) cleanupFetchedPack(tmpDir);
  }
}

function stripTrailingSlash(value) {
  return typeof value === "string" ? value.replace(/\/+$/, "") : value;
}

function resolveWithinTarget(baseDir, relativePath, label, { allowEmpty = false } = {}) {
  if (typeof relativePath !== "string") {
    throw new UserError(`${label} must be a relative path string.`, { exitCode: 2 });
  }

  const normalizedInput = relativePath.trim();
  if (!normalizedInput) {
    if (!allowEmpty) {
      throw new UserError(`${label} must not be empty.`, { exitCode: 2 });
    }
    return path.resolve(baseDir);
  }
  if (path.isAbsolute(normalizedInput) || path.win32.isAbsolute(normalizedInput)) {
    throw new UserError(`${label} must be relative, got: ${relativePath}`, { exitCode: 2 });
  }

  const base = path.resolve(baseDir);
  const resolved = path.resolve(base, normalizedInput);
  const rel = path.relative(base, resolved);
  if (rel === "" && !allowEmpty) {
    throw new UserError(
      `${label} must point inside its install root: ${relativePath}`,
      { exitCode: 2 },
    );
  }
  if (rel === ".." || rel.startsWith(`..${path.sep}`) || path.isAbsolute(rel)) {
    throw new UserError(`${label} escapes its install root: ${relativePath}`, { exitCode: 2 });
  }

  return resolved;
}
