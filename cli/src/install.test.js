import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { install } from "./install.js";

test("install creates nested destination directories", async (t) => {
  const { packDir, targetDir } = await createPackFixture(t, {
    destination: ".claude/agents",
    dest: "nested/fixture-agent.md",
  });

  const result = await install({
    packIdOrDir: packDir,
    target: targetDir,
    local: true,
    platform: "claude-code",
    dryRun: false,
    force: false,
    noTelemetry: true,
  });

  assert.equal(result.written, 1);
  const installed = await fs.readFile(
    path.join(targetDir, ".claude", "agents", "nested", "fixture-agent.md"),
    "utf8",
  );
  assert.match(installed, /Fixture Agent/);
});

test("install rejects paths that escape the target directory", async (t) => {
  const { packDir, targetDir } = await createPackFixture(t, {
    destination: ".claude/agents",
    dest: "../escape.md",
  });

  await assert.rejects(
    () =>
      install({
        packIdOrDir: packDir,
        target: targetDir,
        local: true,
        platform: "claude-code",
        dryRun: true,
        force: false,
        noTelemetry: true,
      }),
    /Refusing to install an invalid pack|escapes its install root/,
  );
});

async function createPackFixture(t, { destination, source = "agents/fixture-agent.md", dest }) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "skill-market-cli-test-"));
  t.after(() => fs.rm(root, { recursive: true, force: true }));

  const packDir = path.join(root, "pack");
  const targetDir = path.join(root, "target");
  await fs.mkdir(path.join(packDir, "agents"), { recursive: true });
  await fs.mkdir(targetDir);

  await fs.writeFile(
    path.join(packDir, "agents", "fixture-agent.md"),
    `---
name: Fixture Agent
description: A fixture agent used by the installer tests.
tools: read_file
---

You are a fixture agent used by automated tests. This body is intentionally
long enough to look like a real agent prompt if the validator grows stricter
later. It does not need to do useful work; it only needs to be copied by the
installer into the requested target location.
`,
    "utf8",
  );

  await fs.writeFile(
    path.join(packDir, "pack.yaml"),
    `schema_version: "1.0"
id: "fixture-pack"
name: "Fixture Pack"
version: "0.1.0"
description: "A minimal pack fixture for installer regression tests."
author:
  name: "Skill Market"
  handle: "skill-market"
role: "test-agent"
category: "testing"
audience:
  - "developers"
compatibility:
  platforms:
    - id: "claude-code"
      tested: true
  required_tools: []
agents:
  - id: "fixture-agent"
    role: "solo"
    file: "agents/fixture-agent.md"
    description: "A fixture agent used by installer tests."
workflow:
  entry_point: "fixture-agent"
  description: "Install a single fixture agent for regression testing."
install:
  claude-code:
    type: "subagents"
    destination: "${destination}"
    files:
      - source: "${source}"
        dest: "${dest}"
`,
    "utf8",
  );

  return { packDir, targetDir };
}
