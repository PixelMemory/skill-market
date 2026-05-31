import fs from "node:fs";
import path from "node:path";
import { info, ok, warn, err, dim, UserError } from "./util.js";

/**
 * Validate a pack's evals/cases.jsonl file.
 *
 * v0.1: validates the case file's structure only. Execution against a real
 * model is deferred to a future version (see spec/PACK_FORMAT.md §10).
 *
 * args: { packDir: string, strict: boolean }
 */
export async function evalCmd(args) {
  const packDir = path.resolve(args.packDir);
  if (!fs.existsSync(packDir)) {
    throw new UserError(`Pack directory not found: ${packDir}`, { exitCode: 2 });
  }

  const casesPath = path.join(packDir, "evals", "cases.jsonl");
  if (!fs.existsSync(casesPath)) {
    warn(`No evals/cases.jsonl in ${packDir} — pack ships no eval cases.`);
    dim("To add evals, create evals/cases.jsonl. See spec/PACK_FORMAT.md §10.");
    return 0;
  }

  info(`Reading ${path.relative(packDir, casesPath)}`);
  const raw = fs.readFileSync(casesPath, "utf8");
  const lines = raw.split("\n").map((l, i) => ({ text: l, lineNum: i + 1 }))
    .filter((l) => l.text.trim().length > 0);

  let errors = 0;
  let warnings = 0;
  const valid = [];

  for (const { text, lineNum } of lines) {
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch (e) {
      err(`line ${lineNum}: not valid JSON — ${e.message}`);
      errors++;
      continue;
    }
    const issues = validateCase(parsed);
    if (issues.errors.length > 0) {
      err(`case "${parsed?.name ?? `(line ${lineNum})`}":`);
      for (const i of issues.errors) err(`  ${i}`);
      errors++;
      continue;
    }
    if (issues.warnings.length > 0) {
      for (const w of issues.warnings) {
        warn(`case "${parsed.name}": ${w}`);
        warnings++;
      }
    }
    ok(`case "${parsed.name}" — ${parsed.assertions.length} assertion(s)`);
    valid.push(parsed);
  }

  // Check for duplicate names
  const names = new Set();
  for (const c of valid) {
    if (names.has(c.name)) {
      err(`duplicate case name: "${c.name}"`);
      errors++;
    }
    names.add(c.name);
  }

  console.log();
  if (errors === 0 && warnings === 0) {
    info(`Eval file is valid. ${valid.length} case(s), 0 issue(s).`);
    info(`Note: case execution is not yet implemented (v0.1 validates structure only).`);
    return 0;
  }
  if (errors === 0) {
    info(`Eval file passes with ${warnings} warning(s).`);
    if (args.strict) {
      err(`--strict: treating warnings as errors`);
      return 2;
    }
    return 0;
  }
  info(`Eval file is invalid: ${errors} error(s), ${warnings} warning(s).`);
  return 2;
}

function validateCase(c) {
  const errors = [];
  const warnings = [];

  if (typeof c !== "object" || c === null) {
    errors.push("case must be a JSON object");
    return { errors, warnings };
  }
  if (typeof c.name !== "string" || !/^[a-z][a-z0-9_]*$/.test(c.name)) {
    errors.push("`name` must be a snake_case string starting with a letter");
  }
  if (typeof c.description !== "string" || c.description.length < 10) {
    errors.push("`description` must be a string ≥ 10 chars");
  }
  if (typeof c.setup !== "object" || c.setup === null) {
    errors.push("`setup` is required (object)");
  } else {
    const validTypes = ["git_repo", "files", "none"];
    if (!validTypes.includes(c.setup.type)) {
      errors.push(
        `setup.type must be one of: ${validTypes.join(", ")}`,
      );
    }
  }
  if (typeof c.invocation !== "string" || c.invocation.length < 5) {
    errors.push("`invocation` must be a non-empty string");
  }
  if (!Array.isArray(c.assertions) || c.assertions.length === 0) {
    errors.push("`assertions` must be a non-empty array");
  } else {
    const validAssertionTypes = [
      "report_contains",
      "report_not_contains",
      "report_matches",
      "file_created",
      "file_contains",
      "severity_count",
    ];
    c.assertions.forEach((a, i) => {
      if (typeof a !== "object" || a === null) {
        errors.push(`assertion[${i}] must be an object`);
        return;
      }
      if (!validAssertionTypes.includes(a.type)) {
        errors.push(
          `assertion[${i}].type must be one of: ${validAssertionTypes.join(", ")}`,
        );
      }
    });
  }

  return { errors, warnings };
}
