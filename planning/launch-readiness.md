# Skill Market — Launch-Readiness Checklist

> **What this is**: the gate between "built" and "publicly launched." A concrete, status-marked list of everything that must be true (or consciously waived) before Skill Market opens to outside developers.
> **Read when**: deciding whether to deploy the site, publish the CLI, or announce.
> **Companion docs**: [roadmap.md](roadmap.md) (phases), [pre-deploy.md](pre-deploy.md) (earlier pre-flight), [research-suite-runbook.md](research-suite-runbook.md) (suite E2E run), [test-plan.md](test-plan.md) + [research-suite-test-plan.md](research-suite-test-plan.md) (pack verification).
> **Last reviewed**: 2026-05-28

**Legend**: ☑ done · ◐ partial · ☐ not started · 🔒 blocked on Felix (credentials/environment) · ⚖️ needs a Felix decision

---

## How to read this

Three buckets. Launch is gated on **Bucket A** (must-haves). Bucket B is "do before you announce widely." Bucket C is post-launch. Items marked 🔒 only Felix can do (they need accounts, secrets, or a machine with Codex/MCP auth); items marked ⚖️ need a Felix call before the assistant can act.

The **definition of "launched"** is at the bottom — read it first so the checklist has a target.

---

## Bucket A — Must be true before launch

### A1. Catalog quality
- [x] ☑ 16 packs authored, all pass `skill-market validate --strict`
- [x] ☑ Each pack has `pack.yaml` + `README.md` + at least one real `examples/` run
- [ ] ◐ **Every pack dogfooded at least once** — 11/16 done (changelog-writer, code-review-assistant, pre-commit-checker, customer-interview-synthesizer, study-flashcard-maker, ml-research-assistant, research-ideation-lab, + experiment-designer, paper-writer, data-analyst, grant-writer on 2026-05-28). **Remaining 5** — all 🔒 (need Felix's environment): meeting-notes-processor (real MCP), cold-email-research-team (real web run), research-engineer Codex path (4b), finetune-runner (a real fine-tune run — GPU/model/data), video-editor (a real render — ffmpeg/whisper).
  - ☑ The four Codex-built packs were dogfooded in-session; each surfaced real prompt defects that were fixed (equivalence-testing guard, weighted-criteria mapping, slug-length cap, off-topic relevance gate, + a non-interactive-checkpoint fallback shared across all four).
  - ☑ The four Codex-built packs' committed `examples/` now contain the dogfood run inputs/outputs, not the original authored placeholders.
- [ ] ⚖️ **Decide the launch catalog size.** Ship all 16, or hold the un-dogfooded ones to a "beta" shelf? (Recommendation: launch the 11 dogfooded as "verified," list the rest as "community/unverified" with a badge.)

### A2. Spec & format stability
- [x] ☑ `spec/PACK_FORMAT.md` (v1.0) — structure, frontmatter, platforms, evals (§10)
- [x] ☑ `spec/manifest.schema.json` — JSON Schema draft 2020-12, path-traversal patterns
- [x] ☑ `spec/roles.md` — controlled role/category vocabulary incl. research suite
- [ ] ⚖️ **Freeze v1.0 or label it "draft"?** Outside contributors need to know how stable the format is. (Recommendation: tag the spec `v1.0` and promise no breaking changes without a major bump.)

### A3. CLI
- [x] ☑ `install`, `validate`, `list`, `eval` implemented; ESM, Node ≥18
- [x] ☑ Security-hardened (path-traversal guards, GitHub tarball fetch, arg validation)
- [x] ☑ `cli/PUBLISH.md` written
- [x] ☑ **npm package name decided + propagated: `skillmarket`** (unscoped; `skill-market` was taken by an unrelated v0.1.2, 2026-05-29). Changed across CLI (`package.json` name + `bin`, `--help`), all `npx skillmarket install` snippets (web `getInstallCommands`, 16 pack READMEs, root README, PRIVACY, CONTRIBUTING, spec, PUBLISH.md). Brand stays "Skill Market". Intentionally kept as separate namespaces: the real GitHub repo path (`PixelMemory/skill-market`), `~/.skill-market/` config/log dir, `skill-market-exports/` GPT-export dir — ⚖️ optional later: align these dir namespaces to `skillmarket` for polish (touches every pack.yaml + install.js + the feedback log-reader).
- [x] ☑ GitHub repo created and pushed: `https://github.com/PixelMemory/skill-market`; CLI defaults, package metadata, web links, and pack author URLs point to it.
- [ ] 🔒 **`npm publish`** — needs Felix's npm account + 2FA. Dry-run first: `npm publish --dry-run`. Re-check `npm view skillmarket` is still free right before.
- [ ] ☐ Confirm the published install path works from a clean machine: `npx skillmarket install <pack>` (can only fully verify *after* publish).

### A4. Web
- [x] ☑ Homepage / browse / detail / about render with no console or server errors
- [x] ☑ 4-axis filters (audience/role/platform/size), README + examples rendering
- [x] ☑ `web/DEPLOY.md` written
- [x] ☑ **Deploy to Vercel** — production alias: `https://skill-market-lilac.vercel.app`.
- [x] ☑ Point the install/feedback telemetry endpoint at the deployed origin. The endpoint is live and non-blocking; persistence beyond Vercel function logs remains Phase 2.

### A5. License & legal
- [x] ☑ **License chosen: Apache-2.0**, repo-wide (code + packs). Root `LICENSE` + `NOTICE` added 2026-05-28.
- [x] ☑ Inbound = outbound clause in `CONTRIBUTING.md` (DCO sign-off via `git commit -s`) + a license checkbox in the PR template.
- [x] ☑ Packs inherit the repo license (no per-pack `license` field; documented in NOTICE + CONTRIBUTING).
- [ ] 🔒 Set the real security/contact details, and optionally swap the copyright holder in LICENSE/NOTICE from "Skill Market contributors" to Felix's name/org.

### A6. Definition-of-done hygiene
- [x] ☑ `CONTRIBUTING.md`, `REVIEW_BAR.md`, PR template, `validate-pack.yml` CI
- [ ] ☐ Verify the CI workflow actually runs `validate --strict` on PRs against a fresh checkout (it's written; confirm it triggers and passes on a test PR).

---

## Bucket B — Before you announce widely

### B1. Suite end-to-end proof
- [ ] 🔒 **Run the research suite end-to-end on one real question with Codex installed** — see [research-suite-runbook.md](research-suite-runbook.md). This is the single most valuable pre-announce test because it exercises **Stage 4b (the Codex-delegation path)** — the suite's headline feature, untested in-house.
- [ ] ☐ Update `research-suite-test-plan.md` results matrix once 4b passes.

### B2. Trust & safety surface
- [x] ☑ `SECURITY.md` — private reporting + the "packs are executable, review them" trust model. (Maintainer must still fill `[INSERT SECURITY CONTACT]`.)
- [x] ☑ `CODE_OF_CONDUCT.md` — lean contributor conduct standard, including malicious-pack behavior.
- [x] ☑ Telemetry privacy note — documented in `PRIVACY.md`, root `README.md`, CLI `--help`, `cli/README.md`, and the site About page.
- [x] ☑ Pack-trust model — now stated user-facing in `SECURITY.md` ("packs are executable, not passive"; read `agents/*.md` before install).

### B3. Discoverability
- [x] ☑ Root `README.md` has a clear "what is this / install in 30s / how to contribute" top section.
- [x] ☑ Each pack README opens with a one-line "what it does + who it's for" (16/16 audited).
- [ ] 🔒 Decide the canonical public URL and make the site, repo, and CLI agree on it once deploy/DNS are real. The canonical product name is consistently **Skill Market**.

---

## Bucket C — Post-launch

- [ ] ☐ Telemetry dashboard: which packs get installed, validate failures in the wild.
- [ ] ☐ Triage rotation for incoming pack PRs against `REVIEW_BAR.md`.
- [ ] ☐ Eval *runner* (execution), deferred to CLI v1.1 — promote when there's contributor demand.
- [ ] ☐ "Verified" badge automation (re-dogfood on a cadence; demote stale packs).
- [ ] ☐ Featured-pack rotation on the homepage.

---

## Definition of "launched"

Skill Market is **launched** when all of the following are simultaneously true:

1. The CLI is `npm publish`ed and `npx skill-market install <pack>` works from a clean machine. *(A3 🔒)*
2. The site is deployed at a stable URL and its install/telemetry endpoint is live. *(A4 🔒)*
3. ☑ A root `LICENSE` exists (Apache-2.0) and CONTRIBUTING states the inbound license terms. *(done 2026-05-28)*
4. The launch catalog is decided and every pack in it is either dogfooded or clearly badged "unverified." *(A1 ⚖️)*
5. The research suite has passed one real end-to-end run including the Codex path. *(B1 🔒 — the runbook)*

Remaining launch blockers are **🔒 Felix-only** or decision-bound: npm publish, Vercel/DNS + production telemetry endpoint, real security/contact details, launch catalog decision, and the Codex-authenticated research-suite run. As of 2026-05-28 the assistant has cleared the four Codex-pack dogfoods (+ prompt fixes + committed examples), Apache-2.0 license/inbound terms, SECURITY.md, CODE_OF_CONDUCT.md, privacy/telemetry docs, and README audits.

---

## Remaining Assistant Work

Done 2026-05-28: ☑ dogfooded the four Codex-built packs (+ prompt fixes + real examples) · ☑ Apache-2.0 LICENSE + NOTICE + inbound clause · ☑ SECURITY.md · ☑ CODE_OF_CONDUCT.md · ☑ PRIVACY.md + telemetry copy · ☑ root/pack README audit · ☑ 16-pack catalog reconciliation · ☑ Custom GPT variant gaps closed where support is honest (13 supported; 3 runtime-heavy packs marked unsupported).

No open assistant-only launch task remains right now. The next assistant actions depend on Felix/account inputs:
1. Inspect any final launch copy after Felix chooses the public URL.
2. Update security/contact placeholders after Felix provides the contact.
3. Re-run validation/build after deployment endpoint changes.
