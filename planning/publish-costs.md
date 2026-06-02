# Publishing Skill Market — cost, network, and risk check

> **What this is**: an honest pre-flight on what it takes to go live — every account, every
> cost, every network/rate-limit reality, and the gotchas that will bite if skipped.
> **Reviewed**: 2026-05-29. **Status**: nothing published yet; this is the go-live audit.
> **Companion**: [go-to-market.md](go-to-market.md), [launch-readiness.md](launch-readiness.md),
> `cli/PUBLISH.md`, `web/DEPLOY.md`.

---

## TL;DR

- **Money to launch: $0.** Everything runs on free tiers (GitHub public repo, npm public package, Vercel Hobby). Optional: a domain (~$10–15/yr). You do **not** need to pay for anything to ship and run the Show HN.
- **Accounts needed (all free):** GitHub, npm, Vercel.
- **Three things that WILL break if you skip them:**
  1. **A root `.gitignore`** — without it, `git add .` commits ~500 MB of `node_modules`, and since the CLI downloads the *whole-repo tarball* on every install, every user would pull ~500 MB. ✅ **I just added one** (`.gitignore`).
  2. **Point the CLI at the real repo + domain before `npm publish`** — the repo default is now real (`PixelMemory/skill-market`), but the telemetry domain is still the placeholder `skill-market.example`. Ship the domain as-is and telemetry silently no-ops.
  3. **Re-check the npm name is still free** at publish time (`npm view skillmarket`).

---

## Cost table

| Service | Tier you'd use | Cost | The limit that actually matters | When you'd ever pay |
|---|---|---|---|---|
| **GitHub** (repo + CI) | Public repo + Actions | **$0** | Actions minutes are **unlimited for public repos**; the `validate-pack` workflow is tiny. | Never, for a public OSS repo. |
| **npm** (the `skillmarket` CLI) | Public package | **$0** | Unlimited public publishes. | Only for *private* packages ($7/mo) — not needed. |
| **Vercel** (the catalog site) | Hobby | **$0** | 100 GB bandwidth/mo (~1M page views; site is ~97 KB/page), generous function invocations. | If you **monetize** (Hobby is non-commercial per ToS) → Pro is **$20/mo**. Free while the project is free/open. |
| **Domain** (optional) | — | **~$10–15/yr** | Cosmetics + trust. You can launch on `skillmarket.vercel.app` for $0. | Optional, ever. |
| **Telemetry storage** | Free DB (Vercel KV / Supabase / Turso) | **$0** | Free tiers (e.g. Supabase 500 MB) hold millions of tiny events. | Only at large scale. |

**Realistic first-year spend: $0, or ~$12 if you want a custom domain.** No surprise bills are possible on these free tiers — they throttle/pause rather than auto-charge.

---

## Network & rate-limit realities (the technical gotchas)

### 1. The CLI uses the **unauthenticated GitHub API** → 60 requests/hour **per IP**
`skillmarket install` calls `https://api.github.com/repos/<repo>/tarball/<ref>` with no auth token (`cli/src/fetch.js:25`). Unauthenticated GitHub API is capped at **60 req/hr/IP**.
- **At launch scale this is fine** — installs come from many different home IPs, each with its own 60/hr budget, and a person installs maybe 1–3 packs.
- **Where it could bite:** many users behind one shared corporate/NAT IP, a CI loop, or a workshop where 60+ installs fire from one network within an hour → `HTTP 403 rate limited`.
- **Mitigations (later, only if it bites):** support an optional `GITHUB_TOKEN` env var (lifts the cap to 5,000/hr), or serve pack tarballs from a CDN mirror (jsDelivr fronts GitHub repos for free and isn't subject to the API rate limit).

### 2. Every install downloads the **whole-repo tarball**, not just the pack
The CLI pulls the entire repo tarball and extracts one `packs/<id>/` subtree.
- **Today this is cheap** — the real source is only a few MB (`packs/` is 1.6 MB; biggest file is a 303 KB synthetic demo GIF).
- **It grows with the catalog**, especially media. The pending Codex task to add **real screen-recording `.mp4`s** to each pack's `media/` would mean *every install of any pack downloads every pack's videos*. Keep committed media small (the website's copy is separate and gitignored), or move heavy media out of the repo, before that lands.
- **The catastrophic version** is #1 in the TL;DR — committing `node_modules` makes the tarball ~500 MB. The new `.gitignore` prevents it; **verify the GitHub repo is a few MB, not hundreds, right after your first push.**

### 3. Vercel serverless specifics
- **OG images are dynamic functions** (`/opengraph-image`, `/packs/[id]/opengraph-image` showed as `ƒ` in the build) — one invocation per social-card render/crawl. Negligible cost, well within Hobby. (Optional later: pre-render them static.)
- **Bandwidth is a non-issue** — 100 GB/mo vs a ~97 KB/page static site.
- **The ephemeral-filesystem trap:** the telemetry endpoint can append to a JSONL file when `TELEMETRY_LOG_FILE` is set — **but Vercel's filesystem is ephemeral**, so that file vanishes between invocations. On Vercel you'd *see* events in the function logs but **not retain them**. To actually accumulate the retention metric, wire a free DB (Vercel KV/Postgres, Supabase, or Turso) — see Risks.

---

## Sequencing — the chicken-and-egg order that matters

The defaults reference URLs that don't exist yet, so order is everything:

1. **Decide the GitHub owner/repo** — done: `PixelMemory/skill-market`.
2. **Edit `cli/src/config.js`** → `DEFAULTS.repo` to that `owner/repo` — done: `PixelMemory/skill-market`.
3. **`git init` + commit + push** (with the `.gitignore` in place). **Check the repo size on GitHub is small.**
4. **Deploy web to Vercel** (root directory = `web/`), set env **`NEXT_PUBLIC_SITE_URL`** to the live URL (else OG/sitemap use the `.example` placeholder). Note the URL.
5. **Edit `cli/src/telemetry.js`** → `DEFAULT_ENDPOINT` = `https://<your-domain>/api/telemetry/install` (the feedback URL derives from it automatically).
6. **`npm publish`** the CLI (after `npm view skillmarket` confirms it's free and `npm pack --dry-run` shows only `bin/ src/ README.md`).
7. **Verify from a clean dir:** `npx skillmarket@latest list` and `npx skillmarket install code-review-assistant`.
8. (Optional) wire telemetry persistence + buy/point a domain.

Publishing the CLI *before* the repo + domain exist is the most common self-own — it bakes dead URLs into a published package, and fixing them means a version bump + republish.

---

## Risk register

| Risk | Likelihood | Impact | Mitigation | State |
|---|---|---|---|---|
| `node_modules` committed → 500 MB repo + install tarball | High (if no ignore) | High | Root `.gitignore` | ✅ added; verify repo size after push |
| CLI defaults (repo/telemetry) left as placeholders | High (easy to forget) | High | Steps 2 & 5 above | ⚠️ do at publish |
| `skillmarket` name claimed before you publish | Low | Med | `npm view skillmarket` right before | ⚠️ re-check |
| Telemetry not persisted on serverless → launch blind to the retention metric | Med | Med | Free DB (KV/Supabase/Turso) or a log drain; don't rely on `TELEMETRY_LOG_FILE` | ⚠️ decide before launch |
| GitHub 60/hr unauth rate limit | Low at launch | Med | Fine now; optional `GITHUB_TOKEN`/CDN later | monitor |
| Repo/tarball bloat as media grows (esp. real `.mp4`s) | Med (later) | Med | Keep committed media small; host heavy media off-repo | watch |
| Vercel Hobby is non-commercial (ToS) | Low now | Med later | Stay free, or move to Pro ($20/mo) when monetizing | n/a while free |
| Secrets / copyrighted media leak in public repo | Low | High | Swept 2026-05-29: no secrets/`.env`/keys; video-editor media is synthetic | ✅ clean* |

\* *One nit: `planning/roadmap.md` and `planning/video-editor-pack-spec.md` mention testing on a "Dragon Ball Z" / "High School DxD" episode (text only — no footage committed). Not infringing, but if you'd rather a fully public repo not name specific copyrighted titles, scrub those lines or keep `planning/` private. Optional.*

---

## Bottom line

- **You can launch for $0** with three free accounts.
- **No runaway-cost risk** — free tiers throttle, they don't bill.
- The real risks are **operational, not financial**: the `.gitignore` (fixed), the placeholder URLs (a 2-line edit each, in the runbook), telemetry persistence (so you don't launch blind), and keeping the repo lean so the whole-tarball install stays fast.
- Total hands-on to go live: **~50–60 minutes**, all of it the steps in the Sequencing section.
