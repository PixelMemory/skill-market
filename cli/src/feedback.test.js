import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { feedback } from "./feedback.js";

test("feedback builds an anonymous event and does not send with --no-telemetry", async () => {
  const result = await feedback({
    pack: "demo-pack",
    used: "few",
    worked: true,
    note: "  worked   great\nthanks  ",
    noTelemetry: true,
  });

  assert.equal(result.sent, false);
  assert.equal(result.event.event, "feedback");
  assert.equal(result.event.pack_id, "demo-pack");
  assert.equal(result.event.used, "few"); // the retention signal
  assert.equal(result.event.worked, true);
  assert.equal(result.event.note, "worked great thanks"); // whitespace collapsed
  assert.equal(result.event.platform, "claude-code"); // default when no install log
  // No identifiers / paths leak into the payload.
  assert.deepEqual(
    Object.keys(result.event).sort(),
    ["event", "note", "pack_id", "platform", "ts", "used", "worked"],
  );
});

test("feedback posts a feedback event to the feedback endpoint when sending", async (t) => {
  const calls = [];
  const originalFetch = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = originalFetch;
  });
  globalThis.fetch = async (url, opts) => {
    calls.push({ url: String(url), body: JSON.parse(opts.body) });
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  };

  const result = await feedback({
    pack: "demo-pack",
    used: "regular",
    worked: false,
    yes: true, // skip the confirmation prompt
  });

  assert.equal(result.sent, true);
  assert.equal(calls.length, 1);
  assert.match(calls[0].url, /\/feedback$/);
  assert.equal(calls[0].body.event, "feedback");
  assert.equal(calls[0].body.used, "regular");
  assert.equal(calls[0].body.worked, false);
});

test("feedback reads the version + platform from the install log", async (t) => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "skill-market-feedback-test-"));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  const logDir = path.join(root, ".skill-market", "installed");
  await fs.mkdir(logDir, { recursive: true });
  await fs.writeFile(
    path.join(logDir, "demo-pack.log"),
    [
      "# Skill Market install log",
      "# Pack: Demo Pack (demo-pack v1.2.3)",
      "# Platform: gpt (type: manual-paste)",
      "# Installed: 2026-05-29T00:00:00.000Z",
      "# Files (one per line; delete these to uninstall):",
      "/somewhere/file.md",
    ].join("\n") + "\n",
    "utf8",
  );

  const result = await feedback({
    pack: "demo-pack",
    target: root,
    used: "once",
    worked: true,
    noTelemetry: true,
  });

  assert.equal(result.event.pack_version, "1.2.3");
  assert.equal(result.event.platform, "gpt");
});

test("feedback requires a usage answer when it cannot prompt", async () => {
  await assert.rejects(
    () => feedback({ pack: "demo-pack", worked: true, noTelemetry: true }),
    /usage answer/,
  );
});
