import assert from "node:assert/strict";
import test from "node:test";
import { parseArgs } from "./cli.js";
import { UserError } from "./util.js";

test("parseArgs keeps positional target after options", () => {
  const args = parseArgs([
    "install",
    "./packs/meeting-notes-processor",
    "--local",
    "/tmp/project",
    "--dry-run",
  ]);

  assert.equal(args.command, "install");
  assert.equal(args.local, true);
  assert.equal(args.dryRun, true);
  assert.deepEqual(args.positional, [
    "./packs/meeting-notes-processor",
    "/tmp/project",
  ]);
});

test("parseArgs rejects missing option values", () => {
  assert.throws(() => parseArgs(["install", "pack", "--platform"]), UserError);
  assert.throws(() => parseArgs(["install", "pack", "--repo", "--dry-run"]), {
    message: "--repo requires an argument.",
  });
});
