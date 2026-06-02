# Publishing the `skillmarket` CLI to npm

Estimated hand-on time: ~10 minutes.

---

## Before you publish

### 1. Package name — decided: `skillmarket`

The package name is **`skillmarket`** (unscoped, no hyphen), confirmed available on npm 2026-05-29. We did *not* use `skill-market` — that's taken by an unrelated package (`skill-market@0.1.2`). The codebase already uses `skillmarket` everywhere (package name, `bin`, all `npx skillmarket …` snippets in the web app, READMEs, and docs).

Verify it's still free right before publishing (someone could claim it in the meantime):

```bash
npm view skillmarket   # expect: npm ERR! 404  (free)
```

If it has been taken by then, the next free fallbacks (as of the same check) were `skillpacks`, `skill-packs`, `skillmart`, or the scoped `@skillmarket/cli`. If you switch, update `cli/package.json` `"name"` + `bin` key and re-run `grep -rn "npx skillmarket\|skillmarket install" .` to update snippets.

### 2. Verify the repo URL

`cli/package.json` currently lists `https://github.com/PixelMemory/skill-market`, and `cli/src/config.js` defaults to `PixelMemory/skill-market`. If you move the project to a different GitHub repo before publishing, update both values first — npm shows the package URL as a clickable link, and the CLI fetches packs from the default repo.

### 3. Bump the version (only after first publish)

Currently at `0.1.0`. Subsequent releases: `npm version patch | minor | major`.

## First publish

```bash
# Use the nvm Node (system Node is broken on libicu)
export PATH="/Users/felixhao/.nvm/versions/node/v19.6.0/bin:$PATH"

cd cli

# Log in to npm (one time, opens a browser)
npm login

# Verify what will be published
npm pack --dry-run
# Should list: bin/, src/, README.md, package.json. No node_modules, no .git.

# Publish (unscoped package — no --access flag needed)
npm publish
```

(`skillmarket` is unscoped, so a plain `npm publish` works. Only scoped names like `@you/cli` need `npm publish --access=public`.)

## After publish

Verify it actually works fresh, from a random directory:

```bash
cd /tmp
mkdir test-install && cd test-install
npx skillmarket@latest list
# → fetches packs from your configured GitHub repo
```

Note: `list` and `install` (non-`--local`) need the GitHub repo URL to be correct in the CLI defaults. If the repo moves away from `PixelMemory/skill-market` after publishing, edit `cli/src/config.js` `DEFAULTS.repo` and republish (`npm version patch && npm publish`).

## Updating the install snippet on the website

The web app shows `npx skillmarket install <pack-id>`. If you renamed the package, update `web/lib/packs.ts` → `getInstallCommands()` and redeploy.

## Unpublishing (only within 24h of publish)

```bash
npm unpublish <package>@<version>
```

After 24h, npm only allows deprecation, not unpublish:

```bash
npm deprecate <package>@<version> "Reason"
```

## Telemetry endpoint in production

By default the CLI POSTs to `https://skill-market-lilac.vercel.app/api/telemetry/install`. If you move the web app to a custom domain later, edit `cli/src/telemetry.js` `DEFAULT_ENDPOINT` to point at `https://<your-domain>/api/telemetry/install` and publish a patch release.
