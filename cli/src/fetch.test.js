import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { c as tarCreate } from "tar";
import { cleanupFetchedPack, fetchPack } from "./fetch.js";

test("fetchPack extracts the requested pack from a GitHub-style tarball", async (t) => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "skill-market-fetch-test-"));
  t.after(() => fs.rm(root, { recursive: true, force: true }));

  const archiveRoot = path.join(root, "skill-market-main");
  const packRoot = path.join(archiveRoot, "packs", "demo-pack");
  await fs.mkdir(packRoot, { recursive: true });
  await fs.writeFile(path.join(packRoot, "pack.yaml"), 'id: "demo-pack"\n', "utf8");

  const archive = path.join(root, "archive.tgz");
  await tarCreate({ gzip: true, file: archive, cwd: root }, ["skill-market-main"]);
  const tarball = await fs.readFile(archive);

  const originalFetch = globalThis.fetch;
  let requestedUrl = "";
  t.after(() => {
    globalThis.fetch = originalFetch;
  });
  globalThis.fetch = async (url) => {
    requestedUrl = String(url);
    return new Response(tarball, { status: 200 });
  };

  const fetched = await fetchPack("demo-pack", {
    repo: "owner/repo",
    ref: "release/v1",
  });
  t.after(() => cleanupFetchedPack(fetched.tmpDir));

  assert.match(requestedUrl, /\/repos\/owner\/repo\/tarball\/release%2Fv1$/);
  assert.equal(
    await fs.readFile(path.join(fetched.packDir, "pack.yaml"), "utf8"),
    'id: "demo-pack"\n',
  );
});
