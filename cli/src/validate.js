import fs from "node:fs";
import path from "node:path";
import { loadManifest, validateManifest } from "./manifest.js";
import { ok, warn, err, info, UserError } from "./util.js";

/**
 * Validate a local pack directory.
 *
 * args: { packDir: string, strict: boolean }
 */
export async function validate(args) {
  const packDir = path.resolve(args.packDir);
  if (!fs.existsSync(packDir)) {
    throw new UserError(`Pack directory not found: ${packDir}`, { exitCode: 2 });
  }

  info(`Validating pack at ${packDir}`);

  let errors = 0;
  let warnings = 0;

  const manifest = loadManifest(packDir);
  ok(`pack.yaml parses as valid YAML`);

  const result = validateManifest(manifest);
  if (!result.valid) {
    for (const msg of result.errors) {
      err(`schema: ${msg}`);
      errors++;
    }
  } else {
    ok(`Schema validation passed`);
  }

  // README check
  if (fs.existsSync(path.join(packDir, "README.md"))) {
    ok(`README.md exists`);
  } else {
    warn(`README.md is missing — the marketplace listing will be sparse without it`);
    warnings++;
  }

  // Agent file checks
  for (const agent of manifest.agents ?? []) {
    const agentPath = path.join(packDir, agent.file);
    if (!fs.existsSync(agentPath)) {
      err(`agent ${agent.id}: file not found: ${agent.file}`);
      errors++;
      continue;
    }
    const content = fs.readFileSync(agentPath, "utf8");
    const fmMatch = content.match(/^---\n([\s\S]*?)\n---\n/);
    if (!fmMatch) {
      err(`agent ${agent.id}: file ${agent.file} has no YAML frontmatter`);
      errors++;
      continue;
    }
    const fm = fmMatch[1];
    if (!/^name:/m.test(fm)) {
      err(`agent ${agent.id}: frontmatter missing \`name\``);
      errors++;
    }
    if (!/^description:/m.test(fm)) {
      err(`agent ${agent.id}: frontmatter missing \`description\``);
      errors++;
    }
    if (!/^tools:/m.test(fm)) {
      warn(`agent ${agent.id}: frontmatter missing \`tools\` (will inherit default tool set)`);
      warnings++;
    }
    const body = content.slice(fmMatch[0].length).trim();
    if (body.length < 200) {
      warn(`agent ${agent.id}: prompt body is very short (${body.length} chars) — likely incomplete`);
      warnings++;
    }
    if (errors === 0) ok(`agent ${agent.id} (${agent.file})`);
  }

  // Install file checks
  for (const [platform, block] of Object.entries(manifest.install ?? {})) {
    for (const f of block.files ?? []) {
      const src = path.join(packDir, f.source);
      if (!fs.existsSync(src)) {
        err(`install[${platform}] source missing: ${f.source}`);
        errors++;
      } else {
        ok(`install[${platform}] source ok: ${f.source}`);
      }
    }
  }

  const platformIds = new Set(
    (manifest.compatibility?.platforms ?? []).map((platform) => platform.id),
  );
  for (const platform of Object.keys(manifest.install ?? {})) {
    if (!platformIds.has(platform)) {
      err(`install.${platform} exists but compatibility.platforms does not declare '${platform}'`);
      errors++;
    }
  }
  for (const platform of manifest.compatibility?.platforms ?? []) {
    const shouldInstall = platform.tested || platform.status === "supported";
    if (shouldInstall && !manifest.install?.[platform.id]) {
      err(
        `compatibility.platforms '${platform.id}' is supported/tested but install.${platform.id} is missing`,
      );
      errors++;
    }
  }

  // entry_point matches an agent id
  const entry = manifest.workflow?.entry_point;
  if (entry) {
    const agentIds = (manifest.agents ?? []).map((a) => a.id);
    if (!agentIds.includes(entry)) {
      err(`workflow.entry_point '${entry}' does not match any agent id`);
      errors++;
    } else {
      ok(`workflow.entry_point '${entry}' matches an agent`);
    }
  }

  console.log();
  if (errors === 0 && warnings === 0) {
    info(`Pack is valid. No errors, no warnings.`);
    return 0;
  }
  if (errors === 0) {
    info(`Pack passes with ${warnings} warning(s).`);
    if (args.strict) {
      err(`--strict: treating warnings as errors`);
      return 2;
    }
    return 0;
  }
  info(`Pack is invalid: ${errors} error(s), ${warnings} warning(s).`);
  return 2;
}
