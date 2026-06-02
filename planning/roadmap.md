# Skill Market — Roadmap

> **What this is**: phased execution plan, current status, revision log.
> **Revise when**: a phase milestone is hit, scope changes, kill-criteria triggers. Update weekly during active phases.
> **Companion docs**: [strategy.md](strategy.md) for the why, [decisions.md](decisions.md) for big calls.
> **Last reviewed**: 2026-05-28

---

## Status — 2026-05-28

**Current phase**: Phase 1 in progress. Most code-level deliverables landed in this session; deployment + real-world pack testing pending.

| Layer | State |
|---|---|
| Pack format spec (v1.0) | ☑ shipped |
| JSON schema + validator | ☑ shipped |
| Reference packs | ☑ 16 packs across developer, research, data, writing, sales, education, applied ML, and creative workflows, incl. a complete research suite (literature → ideation → experiment design → engineering → writing → optional fine-tuning) |
| Install script (shell) | ☑ working (`install-pack.sh`) |
| Web app (homepage/browse/detail/about) | ☑ concrete-pitch hero + 4-axis filters (audience/role/platform/size) + README + examples + /about page |
| User-facing CLI installer | ☑ built (`cli/`, ready for npm publish) |
| Telemetry endpoint + CLI opt-in | ☑ stub backend, opt-in flow |
| Controlled vocab (spec/roles.md) | ☑ shipped |
| Deployment | ☐ not deployed (needs Felix: Vercel auth + DNS) |
| Pack end-to-end testing on real MCPs | ☐ not done (needs Felix: Notion MCP, real PR, real research topic) |
| CLI published to npm | ☐ not published (needs Felix: npm account) |
| Any external user | ☐ none |

**Assumed time budget**: ~10h/week, part-time founder mode. Phases scale roughly 2x faster on full-time. Update [decisions.md](decisions.md) ADR-003 if this changes.

---

## Phase 1 — Ship a credible public V1

**Goal**: a URL that's worth sharing.

**Duration estimate**: 2–3 weeks at 10h/week.

### Deliverables

- ☐ **Deploy `web/` to Vercel, custom domain bound.** *Needs Felix: Vercel auth + DNS. The build runs clean locally.*
- ☑ Pack detail page (`/packs/[id]`) renders: full README, examples, copy-paste install command (npx + shell fallback), inputs/outputs tables, compatibility matrix, required tools/MCP.
- ☑ `/packs` discovery: free-text search; filter chips for role, platform, and pack size (solo/team). "Showing N of M" counter, "Clear filters" link.
- ☑ One-line installer: `cli/` directory shipping `skill-market install <pack-id> [target]` with `--local`, `--platform`, `--dry-run`, `--force`, `--repo`, `--ref`, `--no-telemetry`. Validates against embedded v1.0 schema. Writes a reversible install log. Smoke-tested against all 3 reference packs locally.
- ☐ **Polish the 3 reference packs end-to-end on a fresh project.** *Needs Felix: real-world MCP + provider access. Code/manifests are correct; what's left is empirical testing.*
  - ☐ Test `meeting-notes-processor` against a real Notion MCP setup — most likely to be broken in practice.
  - ☐ Test `code-review-assistant` on a real PR diff.
  - ☐ Test `ml-research-assistant` on an actual research topic, end-to-end.
- ☑ Anonymous opt-in install telemetry: `/api/telemetry/install` endpoint validates and logs events; CLI prompts for consent on first run and stores preference in `~/.skill-market/config.json`. Failure is silent and never breaks install. (The endpoint currently logs to console + optional JSONL file via `TELEMETRY_LOG_FILE`; a real persistent backend is Phase 2 work.)
- ☑ `spec/roles.md` defines the controlled vocabulary for `role` and `category` plus a process for proposing additions.

### Acceptance

Phase 1 is done when a stranger can read the URL, decide a pack is worth trying, run one command, and have it work — *without* asking us for help.

### Kill criteria

None. Phase 1 is foundational; it ships even if Phase 2 fails.

---

## Phase 2 — Validate demand

**Goal**: 100 real users install at least one pack; 20 of them use it more than once.

**Duration estimate**: 4–6 weeks at 10h/week.

### Deliverables

- ☐ Direct outreach to 5 specific solo-dev communities (HN Show, r/programming, indiehackers, dev-tools Discords). Hand-deliver, no paid acquisition. *Needs Felix: identity-bound.*
- ◐ Pack supply expansion:
  - ☑ changelog-writer (shipped 2026-05-27)
  - ☑ pre-commit-checker (shipped 2026-05-27)
  - ☑ cold-email-research-team (shipped 2026-05-27, founder/sales audience)
  - ☑ customer-interview-synthesizer (shipped 2026-05-27, PM audience)
  - ☑ study-flashcard-maker (shipped 2026-05-27, student audience)
  - ☑ experiment-designer (shipped 2026-05-28, research suite design stage)
  - ☑ paper-writer (shipped 2026-05-28, research suite writing stage)
  - ☑ data-analyst (shipped 2026-05-28, data audience)
  - ☑ grant-writer (shipped 2026-05-28, researchers/founders/nonprofits audience)
  - ☑ finetune-runner (shipped 2026-05-28, applied ML/research-to-production audience)
  - ☑ video-editor (shipped 2026-05-28, creative/media audience)
  - ☐ dependency-auditor (deferred — dev audience already saturated)
  - ☐ api-docs-writer (deferred — dev audience already saturated)
  - ☐ 5+ more across new audiences (marketing/sales sub-niches, exec assistant, designer, support) — Phase 2.x
- ☐ Public Discord or GitHub Discussions for feedback. One channel per pack. *Needs Felix: account setup.*
- ☑ Post-install feedback loop: `skill-market feedback <pack-id>` (shipped 2026-05-29). Asks worked? + **how often used (once/few/regular — the retention signal the kill-criterion needs)** + an optional note; transparent (prints the event, confirms before send); reads version/platform from the install log; privacy-matched to install telemetry. Web `/api/telemetry/feedback` endpoint added. The post-install message now nudges the user to run it.
- ☐ Public installs/feedback dashboard on the site (be transparent, even early). *(Now has data to show once deployed: install + feedback events.)*

### Acceptance

100 distinct opt-in install events; ≥ 20 unique installers who run a pack more than once.

### Kill criteria

If < 10% of installers run a pack a second time after 6 weeks of outreach: **stop and rethink**. The "role not capability" thesis is probably wrong as-is; do a deep-dive with 5 users on *what they actually want* before scaling supply. Log result in [decisions.md](decisions.md) as a kill-criteria event.

---

## Phase 3 — Open creator submissions

**Goal**: supply scales without solo authorship.

**Duration estimate**: 6–8 weeks at 10h/week.

### Deliverables

- ☑ PR-based submission flow documented at `CONTRIBUTING.md`. New pack = PR to `packs/<id>/`. PR template enforces the testing checklist.
- ☑ CI gate at `.github/workflows/validate-pack.yml`: on PRs touching `packs/**`, runs `validate-pack.sh --strict` and a smoke install (`skill-market install --local`) against every changed pack.
- ☐ Manual review process: at least one human reviewer signs off using REVIEW_BAR.md. (The bar exists; the workflow is "look at the PR, run the checklist mentally, leave inline comments." No tooling yet.)
- ☑ Public quality bar: `REVIEW_BAR.md` documents what gets accepted and what gets rejected. Rejection reasons stay on PRs.
- ☐ Creator handle + profile page (`/creators/[handle]`) listing their packs.
- ☐ Creator dashboard: installs over time, feedback on their own packs.
- ☐ "First 10 external creator" program — direct outreach to 10 high-signal creators (popular CLI authors, notable Claude Code users) offering early reviewer access + featured slots. *Needs Felix: identity-bound.*

### Acceptance

10 external creators have shipped at least one accepted pack each.

### Kill criteria

If review queue becomes the bottleneck (reviewer can't keep up at < 5h/week), pause new submissions and either recruit a co-reviewer or narrow the quality bar.

---

## Phase 4 — Trust + real multi-platform

**Goal**: build the things that justify a fee and that competitors structurally won't ship.

**Duration estimate**: 8–12 weeks at 10h/week.

### Deliverables

- ☐ **Signed packs.** Author signature, manifest hash, install-time verification. Stops impersonation, sets up compliance for Phase 5/6.
- ◐ **Eval framework.** Eval case format defined in `spec/PACK_FORMAT.md` §10; `skill-market eval` validates case files structurally; 2 packs ship 10 cases. Remaining: a runner that actually executes cases against a model and produces pass/fail counts (the listing's "passed N/M evals" badge depends on this).
- ☐ **GPT platform support, end-to-end.** Port all 3 reference packs to GPT manual-paste, document the friction honestly. Multi-platform is your differentiator vs. a hypothetical Anthropic-built registry.
- ☐ **Reviews + ratings.** 5-star + text, GitHub-login gated, only shown after pack has > N installs (de-game the system early).
- ☐ **"Platform verified" badge.** Packs that pass evals on a given platform earn the badge for that platform.

### Acceptance

≥ 1 pack works cleanly on both Claude Code and GPT, has evals passing, is signed, and has organic reviews.

### Kill criteria

If multi-platform turns out to be a creator non-starter (Phase 4 milestones miss because nobody wants to write GPT variants), accept Claude-Code-native and lean harder on the curation moat. Log the pivot in [decisions.md](decisions.md).

---

## Phase 5 — Monetization

**Goal**: revenue that makes this a business, not a portfolio piece.

**Duration estimate**: 12–16 weeks at 10h/week.

### Deliverables (in priority order)

1. ☐ **"Skill Market Pro" subscription** — $20–$50/mo/user.
   - Private packs (org-scoped)
   - Team management (multiple installers per account)
   - Eval running in cloud
   - White-labeled installer for company use
2. ☐ **Paid creator packs + 30% take**.
   - Stripe Connect for creator payouts
   - License key delivered at install time
   - $5–$50 per pack or $5/mo subscriptions

Start with (1) — it's a clearer "what am I paying for," doesn't need a creator-payment system on day one, and the same customer becomes the lead for the enterprise tier later.

### Acceptance

≥ 50 paid subscribers OR ≥ $2K MRR.

### Kill criteria

If by end of Phase 5 the conversion from free → Pro is < 1%, the value prop of "Pro" isn't real yet. Either fix the offer or accept the product is a free open registry and find a different revenue model (sponsorship, dev-tool company acquisition).

---

## Phase 6 — Moat-building (ongoing)

**Goal**: be unkillable by a platform-built registry.

This phase doesn't end. It's the steady-state.

### Pillars

- ☐ **Cross-platform credibility.** Be the obvious answer when a creator wants their pack to work on Claude AND GPT AND Gemini.
- ☐ **Curated brand.** "If it's on Skill Market, it's vetted." Reviewers, eval gates, signed packs, public quality reports.
- ☐ **Creator economy.** Exclusive packs, royalties, featured-creator program. Recruit the top creators with money + audience.
- ☐ **Verticals.** Become the default *research-assistant* store, then default *code-review* store, then default *office-automation* store. Vertical wins beat horizontal wins.
- ☐ **Enterprise (identity C) onramp.** Private registries, audit logs, RBAC, signed packs, support contracts. The path from Pro subscriber to enterprise customer.

---

## Revision log

Append every meaningful revision below. One line per entry: `YYYY-MM-DD — what changed and why`.

- 2026-05-27 — Initial roadmap drafted. Identity = curated → open + curated. First wedge audience = solo devs. Time budget assumed at 10h/week.
- 2026-05-27 — Phase 1 code deliverables landed in one session: `cli/` package (validate + install + list, with reversible logs and opt-in telemetry), `web/` search + filters + README/examples rendering, `/api/telemetry/install` endpoint, `spec/roles.md`. Remaining Phase 1 work is now all user-blocked: Vercel deploy, real-world MCP testing of the 3 packs, npm publish of the CLI.
- 2026-05-27 — Pre-flight operational docs landed: `web/DEPLOY.md`, `cli/PUBLISH.md`, `planning/test-plan.md` — each is a short walkthrough Felix can run end-to-end in ~15 minutes.
- 2026-05-27 — Phase 2 supply: shipped `changelog-writer` and `pre-commit-checker` packs (validated, smoke-tested, rendering on the site). 3 of the 5 planned solo-dev packs remain.
- 2026-05-27 — Phase 3 contribution gate: `CONTRIBUTING.md`, `REVIEW_BAR.md`, `.github/PULL_REQUEST_TEMPLATE.md`, `.github/workflows/validate-pack.yml`. Community submissions are now technically unblocked — what's left is the manual-review workflow (which is mostly Felix's time).
- 2026-05-27 — Pre-deploy sprint (Felix delayed deploy/publish):
    - Dogfooded `changelog-writer` and `code-review-assistant` against synthetic repos via the Agent tool. Both prompts produced real, high-quality output and surfaced concrete prompt improvements (handling of `docs:` commits, empty `git diff --stat`, filename slugification, "Changed" category usage). Improvements applied; examples replaced with actual run outputs.
    - 3 audience-diversification packs landed: `cold-email-research-team` (founders/sales, 3 agents), `customer-interview-synthesizer` (PMs, 3 agents), `study-flashcard-maker` (students, 1 agent). Supply now 8 packs across 5 audiences.
    - Homepage rewrite: concrete-pitch hero, audience-diverse showcase ("Built for"), npx install snippet in How-It-Works, smarter `getFeaturedPacks()` (one per role) and new `getShowcasePacks()` (one per audience).
    - New `/about` page with the strategic thesis in plain English; nav updated.
    - `/packs` gained an audience filter on top of role/platform/size.
    - `planning/pre-deploy.md` documents the sprint plan and acceptance.
- 2026-05-27 — Pre-publish quality sprint (after pre-deploy):
    - **Critical re-read** of all 16 agent prompts via an independent Agent acting as reviewer. 18 real defects surfaced across 13 files. Fixes applied: PDF/`WebFetch` limitation acknowledged for the ML pack, Semantic Scholar API endpoint replacing the JS-rendered search page, slug rule consolidated into a single canonical paragraph and pasted into 4 prompts that needed it, frontmatter `tools:` cleaned up in 3 places (removed unused tool declarations), counter-evidence quality-bar made conditional on whether the corpus actually contained disagreement, and a handful of edge-case clarifications (empty diff, no-tag short-history repos, file-collision in analyst output, polyglot toolchain scoping in the pre-commit checker).
    - **3 more packs dogfooded**: `pre-commit-checker` (against a synthetic flawed Python project — caught all deliberate lint/type/test issues plus surfaced a real env quirk and handled it), `customer-interview-synthesizer` (5 synthetic FlowPM-churn transcripts → 1,950-word synthesis report with a non-obvious headline), `study-flashcard-maker` (490-word CS B-trees chapter → 28 cards covering 11 sub-topics, valid Anki TSV). Each dogfood surfaced 5-9 additional prompt micro-fixes, all applied. **5 of 8 packs now dogfooded** (the remaining 3 — meeting-notes, ml-research, cold-email — need external state we don't have access to in-session).
    - **Eval framework v0.1** landed: `spec/PACK_FORMAT.md` §10 defines the eval-case format and assertion vocabulary; `skill-market eval <pack-dir>` CLI command validates eval files structurally (case execution against a real model deferred to v1.1); 5 eval cases each shipped for `changelog-writer` and `code-review-assistant`. Creators can author eval cases now and they become testable when the runner lands.
    - **GPT variants for top packs**: handed to Codex. (Delivered: all 8 packs now ship `platforms/gpt/instructions.md` + a `gpt` install block, `status: supported / tested: false`; web filters + cards updated to show "supported (untested)".)
- 2026-05-28 — Research suite build (composable, professor-grade):
    - **`ml-research-assistant` upgraded to v0.2.0** (literature stage): paper-finder now traces citation lineage (seminal vs derivative); paper-analyst now assesses methodological rigor / threats to validity and foundational-vs-incremental role; synthesis-manager now names schools of thought, surfaces credibility-weighted contradictions, and states the gap as a sharp falsifiable claim.
    - **`research-ideation-lab` (new)**: ideation-lead + idea-generator (diverse candidates across incremental/cross-domain/contrarian/moonshot) + idea-critic (skeptical advisor with web prior-art checks, falsifiability gate, killer-experiment per survivor). Consumes a gap, emits a ranked hypothesis shortlist.
    - **`research-engineer` (new)**: research-engineer (lead, reproducibility + smoke-before-full cost checkpoint) + implementation-engineer (**delegates heavy coding to the Codex CLI via `codex exec` when available, reviews every diff; native fallback**) + results-analyst (honest stats, effect sizes, "what the data does NOT support"). This is the runtime-Codex-delegation pack.
    - Roles added to `spec/roles.md`: research-ideation, experiment-designer, research-engineer, paper-writer + the suite composition note.
    - Catalog now 10 packs (all validate `--strict`).
    - **Handed to Codex** (`CODEX_TASKS.md`): `experiment-designer` + `paper-writer` (complete the suite) and `data-analyst` + `grant-writer` (general supply). Specs are self-contained with validation commands.
- 2026-05-28 — Phase 2 supply: shipped `experiment-designer` (research suite design stage: hypothesis → rigorous protocol with power analysis, fair baselines, critique loop).
- 2026-05-28 — Phase 2 supply: shipped `paper-writer` (research suite writing stage: analysis/related-work → source-faithful draft sections + Reviewer 2 report).
- 2026-05-28 — Phase 2 supply: shipped `data-analyst` (solo pandas-backed CSV/TSV/parquet EDA, figures, and caveated findings report for data audience).
- 2026-05-28 — Phase 2 supply: shipped `grant-writer` and added `grant-writer` role (funder criteria fetch, grant narrative draft, and criteria-alignment review). Catalog supply now 14 packs.
- 2026-05-28 — Research-suite dogfooding (in-house, via the Agent tool); all 14 packs still validate `--strict`:
    - **`ml-research-assistant`** dogfooded on "the lottery ticket hypothesis" → genuinely professor-grade related-work (4 schools of thought, credibility-weighted contradictions, sharp falsifiable gap). Fixes: anticipate Semantic Scholar 429 + decouple lineage role from citation count; mandate full-text (ar5iv/PDF) fetch over abstracts; rigor framed "as reported." Example replaced with the real run.
    - **`research-ideation-lab`** dogfooded on that gap → critic killed 4 already-done candidates with real citations; fetch-before-kill flipped one title-match from killing the best hypothesis to killing a redundant one. Fixes: mandate fetch-before-kill; falsifiability gate reframed as claim-sharpening; buckets are breadth-not-quota. Example replaced with the real run.
    - **`research-engineer`** native path dogfooded on a trivial numpy experiment (`use_codex: never`) → scaffolding-first verified (bit-identical re-run), smoke caught a real analysis bug, honest "what the data does NOT support" worked. Fixes: smoke must exercise every unit incl. analysis; scale the cost checkpoint (auto-pass trivial laptop runs); name a default CI method + prefer bootstrap when points are few.
    - **The research-engineer Codex-delegation path remains unexercised in-house** (no Codex auth in-session). It's the pack's headline feature; flagged for Felix in `planning/research-suite-test-plan.md` §4b. `experiment-designer` + `paper-writer` (Codex-built) validate but are not yet dogfooded.
    - Added `planning/research-suite-test-plan.md`: the chained 5-stage recipe marking which stages need Felix's Codex/compute.
- 2026-05-28 — Launch-prep planning: added `planning/launch-readiness.md` (the gate between "built" and "launched" — three buckets, status-marked, with a "definition of launched" and an explicit split of 🔒 Felix-only vs. assistant-doable work) and `planning/research-suite-runbook.md` (a literal copy-paste script to run all five research packs end-to-end on one pre-chosen cheap-but-code-heavy question — small-scale LTH rewind test on MNIST — with Codex installed, centered on exercising the untested Stage-4b delegation path). Surfaced the **missing root `LICENSE`** as the real launch blocker (⚖️ needs Felix's license choice). No pack/spec/code changes this entry.
- 2026-05-28 — Undone-clearing sprint (Felix: "clear the undone"; decisions captured via AskUserQuestion = **Apache-2.0** + **hold breadth, finish quality**):
    - **Dogfooded the four Codex-built packs** (data-analyst, experiment-designer, paper-writer, grant-writer) via background agents on realistic inputs. All four held their anti-fabrication discipline and produced professional output; each surfaced real prompt defects, now fixed (30 edits across 7 agent files). Highlights: experiment-designer had no guard against the **equivalence-testing trap** (reading "not significant" as "equivalent" on a "rewind doesn't matter" hypothesis) → added TOST/non-inferiority rules across lead/designer/critic; grant-writer didn't map sections to the funder's **weighted** criteria or branch for paste-in criteria → fixed; data-analyst's slug rule produced a 71-char monstrosity + could silently drop heavy-tailed values → capped slug + outlier discipline + encoding/CI checks; paper-writer needed an off-topic-related-work **relevance gate**. A **non-interactive checkpoint fallback** was added to all three manager agents (shared deadlock defect). Dogfood count 7→11 of 14; remaining 3 are 🔒 (meeting-notes MCP, cold-email web, research-engineer Codex 4b).
    - **Licensing**: Apache-2.0 chosen, repo-wide (code + packs). Added root `LICENSE` + `NOTICE`, an inbound=outbound (DCO) clause in CONTRIBUTING, and a license checkbox in the PR template. Packs inherit the repo license (no per-pack field).
    - **Trust surface**: added `SECURITY.md` (private reporting + "packs are executable, review them" model; lean version after a security-content guardrail flag). `CODE_OF_CONDUCT.md` deferred at Felix's request.
    - All 14 packs still validate `--strict` (PASS=14). `planning/launch-readiness.md` updated (license A5 done, SECURITY done, dogfoods 11/14).
- 2026-05-28 — Launch-readiness finish pass:
    - Replaced the four Codex-built packs' examples with dogfood run inputs/outputs (`experiment-designer`, `paper-writer`, `data-analyst`, `grant-writer`), so their listings no longer rely on authored placeholders.
    - Added `PRIVACY.md`, `CODE_OF_CONDUCT.md`, telemetry/privacy copy in the root README, CLI help/README, and site About page; corrected project-facing license text to Apache-2.0.
    - Rewrote the root README for stranger-readiness and audited all 16 pack README openers. Remaining launch blockers are now credentials/decisions/environment: npm publish, Vercel/DNS + deployed telemetry endpoint, security contact, launch catalog decision, and Codex-authenticated research-suite 4b.
- 2026-05-28 — New pack: **`finetune-runner`** (catalog 14→15), chosen by Felix as the first "business/applied" expansion (research → production). Three agents — `finetune-lead` (manager: recipe intake, reproducible scaffolding, smoke-train, **cost checkpoint before any spend**, ship/no-ship decision, model card), `training-engineer` (Codex-delegating training code like `implementation-engineer`; deterministic + resumable; never leaks the test split), `eval-harness` (evaluates the fine-tuned model **vs the base**, with regression/safety + overfitting/contamination checks; ship/don't-ship verdict). Added role `model-finetuner` to `spec/roles.md` as the optional production stage of the research suite. Marked `tested: false` — the design/scaffolding/cost-flow are complete but a REAL fine-tune run is 🔒 env-gated (GPU/model/data), so the example is labeled illustrative. All 15 packs validate `--strict`. Reflects the "role, not capability" rule: it orchestrates a training+eval+model-card workflow rather than wrapping a single capability (PowerPoint/Excel-style wrappers were declined for this reason).
- 2026-05-28 — Reach + creative expansion (Felix: "open + free first, defer monetization"; "build the video pack"; "finish the phone variants, test/verify/improve"):
    - **Distribution strategy** (`planning/distribution-strategy.md`): packs target tool-enabled runtimes, so phone chat apps can only run the *prompt-only* subset (6 packs) — the *tool-using* ones need a hosted runtime (deferred under open+free). Four tiers ranked; tier-1 (Custom GPT / Gemini Gem / Claude Project *assistant variants* + a copy-to-app button) is the cheap reach play and is now mostly built. Decision recorded: open-source + free first; the hosted-runtime/app (tier 3) is gated on demand + a model.
    - **Video Editor pack** (`video-editor`, catalog 15→16): transcript-driven editing of *existing* footage (not generation) — `video-lead` (EDL-first, render-time checkpoint) + `transcript-editor` (transcribe → deterministic Edit Decision List + captions) + `render-engineer` (ffmpeg/MoviePy, Codex-delegating). Added role `video-editor` (creative). `tested: false` — no ffmpeg/whisper in-house, so env-gated (a 30–60s clip flips it). Felix may later wrap it as a standalone app.
    - **Phone-reach assistant variants** for all 6 prompt-only packs (`platforms/assistant/instructions.md`): study-flashcard-maker, grant-writer, customer-interview-synthesizer, paper-writer, cold-email-research-team, research-ideation-lab — flattened, tool-free, with deploy-to-ChatGPT/Claude/Gemini headers and phone-context caveats (web-dependent steps degrade gracefully). **Verified** the customer-interview flatten via an agent on synthetic transcripts (passed: real attributed quotes, both cross-interview clusters, small-sample caveat, no fabrication) and **improved** it (no "strong" at N<8, mention-count tiebreaker, input-floor warning, request participant metadata, segment-confound caveat).
    - **Web**: a "Use it on your phone" section on pack detail pages (client `PhoneAssistant.tsx` with a copy-prompt button), shown only for packs that ship an assistant variant. `lib/packs.ts` now loads the variant. Verified it renders on study-flashcard/grant-writer and is absent on code-review; no console/server errors.
    - All 16 packs validate `--strict`. Env-gated (🔒) dogfoods now: meeting-notes (MCP), cold-email (web), research-engineer 4b (Codex), finetune-runner (GPU/model/data), video-editor (ffmpeg/whisper).
- 2026-05-28 — Debug/finish pass:
    - Reconciled current docs to the real 16-pack catalog (root README, launch-readiness, roadmap, distribution strategy).
    - Closed Custom GPT variant gaps where support is honest: `data-analyst`, `experiment-designer`, `grant-writer`, `paper-writer`, and `research-ideation-lab` now ship `platforms/gpt/instructions.md` plus `--platform gpt` install blocks. `research-engineer`, `finetune-runner`, and `video-editor` are explicitly marked GPT-unsupported because they require local runtime/tool execution.
    - Verification: all 16 packs validate `--strict`; all 13 GPT install paths smoke-install; CLI tests pass; web lint/build pass.
- 2026-05-28 — Listing media galleries: pack detail pages now show an App-Store-style **"How it works"** gallery from `packs/<id>/media/` (convention in `spec/PACK_FORMAT.md` §13). Built the mechanism — build-time sync (`web/scripts/sync-pack-media.mjs` → `/pack-media/<id>/`, gitignored), a `lib/packs.ts` loader (manifest.json or glob → image/video items), and a client `Gallery.tsx` (scroll row + click-to-enlarge lightbox; images/GIFs + `<video>`). Seeded every pack with an auto-generated `flow.png` team diagram, and `video-editor` with its real demo (before/after filmstrip, the playing GIF, EDL timeline, flow + a captioned `manifest.json`). Verified: 16/16 validate `--strict`; static assets serve (200); the gallery renders on `video-editor` (4 items) and on flow-only packs; no web errors. Richer media (real Claude Code screen-recordings + an optional homepage reel) handed to Codex via `CODEX_TASKS.md`.
- 2026-05-29 — Video-editor dogfood → pack hardening (visual grounding): dubbed/captioned recaps cut from real footage (a Dragon Ball Z episode) surfaced two real defects — naming the wrong on-screen character (look-alikes; an entire cast mislabeled because the wrong episode was assumed) and clips crossing scene cuts so a caption lands on the wrong shot. Folded the fix into the pack (`video-lead` step 4b + hard rules, `transcript-editor` step 4b, `render-engineer`): for visual/narration edits, **verify each named entity against a reference image before captioning**, identify from the picture not an assumed plot (ask/stay-generic on indistinguishable look-alikes), keep one span per shot, and use freeze-hold only as a last resort. `spec/video-editor-pack-spec.md` updated (visual-grounding section + future visual-shot-index). Pack still validates `--strict`.
- 2026-05-29 — Product gap assessment (Opus) + "make launch measurable" sprint:
    - Full-project read (web / catalog / CLI-infra via parallel agents + strategy/roadmap/decisions). Headline finding: **the product is over-built on supply (16 packs, spec, CLI, web, gates) and unvalidated on demand (0 users, not deployed) — and nothing could measure the Phase-2 kill-criterion (does >10% of installers use a pack a *second* time), because telemetry only logged installs.** Felix chose to fix that; git left untouched per his call.
    - **Retention instrumentation (CLI):** new `skill-market feedback <pack-id>` command — worked? + usage frequency (once/few/regular = the retention signal) + optional note; transparent (prints event, confirms before send), reads version/platform from the install log, same privacy posture as install telemetry; `--worked/--didnt-work/--used/--note/--yes/--no-telemetry` for non-interactive use. New `telemetry.sendFeedbackEvent` + web `/api/telemetry/feedback` route. Post-install message nudges users to run it. `PRIVACY.md` + `cli/README.md` updated.
    - **Fixed the 2 pre-existing failing CLI tests** (root cause: chrome glyphs on stdout corrupted the TAP stream) by routing `info/ok/dim` + a new `line()` to **stderr** (stdout reserved for machine output). Added `feedback.test.js`. Suite now 4/4 green (was 1/3).
    - **Cold-start quiz (web):** `app/StartHere.tsx` job-to-be-done picker on the homepage (the mitigation strategy.md named for the "users don't know what role they want" cold-start risk) — plain-language jobs mapped to pack categories (data-driven; only shows jobs with a matching pack), routing to the best 1–3 packs. Verified in-browser (click → correct matches) + `next build`/`lint` clean.
- 2026-05-29 — Launch-landing polish (Felix chose this thread; "npm name — options first, no changes yet"):
    - **Social-share cards:** dynamic OG images via `next/og` — `app/opengraph-image.tsx` (home) + `app/packs/[id]/opengraph-image.tsx` (per-pack: name, role, agent count, tested badge, one-line desc). `metadataBase` + OpenGraph/Twitter (`summary_large_image`) defaults in `layout.tsx`; per-pack OG/Twitter in `generateMetadata`. New `lib/site.ts` centralizes `SITE_URL` (env `NEXT_PUBLIC_SITE_URL`, `.example` placeholder until deploy). Both cards verified by rendering the PNGs (clean; fixed a satori tofu-glyph + a mid-word truncation).
    - **Branded `app/not-found.tsx` (404, returns HTTP 404) + client `app/error.tsx` error boundary.**
    - **`app/sitemap.ts` + `app/robots.ts`** (Next metadata routes) covering home/packs/about + every pack URL, pointing at `SITE_URL`.
    - Verified: `next build` clean (28 static pages), lint clean, all routes serve (OG 200 image/png, sitemap/robots valid XML/text, 404 → HTTP 404). All resolve against `SITE_URL`, so a one-line env change at deploy makes them production-correct.
    - **npm name research (no changes made):** confirmed `skill-market` is **taken** on npm (v0.1.2, unrelated). Also taken: `skillpack`, `skill-market-cli`, `skillstore`. **Available:** `skillmarket` (no hyphen — closest unscoped match), `@skill-market/cli` and `@skillmarket/cli` (scoped), `skillpacks`, `skill-packs`, `agent-packs`, `skillmart`, `smpacks`, `packmarket`, `the-skill-market`. Recommendation pending Felix: `skillmarket` (unscoped, brandable) or `@skill-market/cli` (scoped, keeps exact brand).
- 2026-05-29 — Pre-deploy website polish, part 1: **visual-first + no-code pack pages** (Felix: make it approachable for non-technical users). Restructured `web/app/packs/[id]/page.tsx` to lead with the plain-language pitch + friendly chips → the visual "How it works" gallery → **"Get started" with the no-code "use it in ChatGPT/Claude, no install" path FIRST** (for packs with an assistant variant), then the one-line `npx skillmarket install` editor path → a plain "What it does for you" (you give it / you get back, replacing the dense 4-column tables) → the team → "A real run" example. All the technical density (install variants, compatibility table, required tools, full README, metadata) now lives in a collapsed, SEO-friendly native-`<details>` **"Details for developers"** disclosure. Dev-only packs (no assistant variant) honestly show "runs inside Claude Code" instead of a fake no-code card. Homepage: trimmed the wordy "Why specialized packs" prose and reframed step 2 as "one command — or no code." Verified in-browser (no-code pack + dev-only pack both correct; collapsible collapsed) + `next build`/lint clean. **Next: bilingual (中文/EN incl. READMEs).**
- 2026-05-29 — Publish/go-live audit (`planning/publish-costs.md`): cost = **$0** to launch (GitHub public + npm public + Vercel Hobby; optional ~$12/yr domain); free tiers throttle, never auto-bill. Swept the repo clean for go-public: **no secrets/`.env`/keys**, and the video-editor media is **synthetic** (no committed copyrighted footage — the DBZ/DXD work stayed in `/tmp`; only text mentions remain in two planning docs). Found + fixed the main landmine: **no root `.gitignore`** → added one (else `git add .` commits ~490 MB `node_modules`, which the whole-repo-tarball install would then ship to every user). Documented the network realities (CLI uses unauthenticated GitHub API = 60 req/hr/IP; whole-repo tarball per install → keep media small), the serverless telemetry-persistence trap (`TELEMETRY_LOG_FILE` won't persist on Vercel → wire a free DB or launch blind), and the chicken-and-egg sequencing (edit `config.js` repo + `telemetry.js` endpoint to real URLs *before* `npm publish`). ~50–60 min hands-on to go live; all Felix-gated (accounts). authored `planning/go-to-market.md` — a ready-to-fire **Show HN** post + author first-comment + objection-FAQ + r/programming & indiehackers & Discord variants + launch-day rules (no sockpuppets) + a Pre-flight gate (deploy/publish/telemetry must be live) + the success/kill thresholds tied to the `skillmarket feedback` retention signal. Backed by a **real, reproducible demo** in `planning/demo/code-review/`: built a small git repo (clean parameterized/owner-scoped baseline + a 54-line PR with planted bugs), ran the **actual** `code-reviewer` system prompt over the real `git diff` via a subagent, and captured the unedited review — it caught the SQL injection, the **IDOR** (by noticing the change broke the codebase's own owner-scoping pattern), an unguarded-`[0]`→500, and unescaped CSV (with an honest uncertainty note). Saved `before.diff`, `review.md`, a `README.md` (how to reproduce), and a terminal-styled `review-card.png` share image. Not fired — gated on deploy + publish (Felix).
- 2026-05-29 — Pre-deploy website polish, part 2: **bilingual 中文/EN, including pack content** (Felix: support Chinese to reach a larger audience). Chose **locale-prefixed routes** (`/en/*`, `/zh/*`) over cookie-based — the goal is *reach*, which needs separately-indexable Chinese URLs + `hreflang`; nothing is deployed yet so there was zero URL-breakage cost, and pages stay statically generated (46 pages: home/about/packs × 2 + 16 packs × 2). Built it dependency-free:
    - **`web/lib/i18n.ts`** — `locales`/`getDict`/`localeHref`/`stripLocale`/`alternatesFor` + the full EN/ZH chrome dictionary (type-checked for parity via `Dict = typeof en`) + a controlled-vocab `term()` map so role/category/audience slugs (e.g. `developer-tools` → 开发者工具) read in Chinese on every card, with graceful English fallback for unmapped slugs.
    - **Route refactor** — moved home/about/packs/`[id]` + OG under `app/[locale]/`. Thin root `app/layout.tsx` owns `<html>`/`<body>`/fonts (so the top-level `not-found` has a root layout); `app/[locale]/layout.tsx` renders the localized nav (+ `LangToggle`) / footer and tags the subtree via a `display:contents` `lang` wrapper. `middleware.ts` redirects locale-less paths to `/en` (or `/zh` by `Accept-Language`). `dynamicParams=false` → unknown locales 404. Per-locale `generateMetadata` (title/description/OG `locale`) + `hreflang` alternates (`en`/`zh`/`x-default`) + canonical; `sitemap.ts` emits both locales with language alternates.
    - **Pack content translation** — `localizePack()`/`getReadme()` in `lib/packs.ts` merge per-field zh with English fallback. Spawned **16 parallel agents** (one per pack) to produce `README.zh.md` (with a bilingual *“machine-assisted, English authoritative”* banner) + `i18n/zh.yaml` (description, workflow, every agent/input/output description, + video-editor's media captions). Strict rule: translate prose only — code, commands, identifiers, pack/agent ids, tool/MCP/model names, flags, and the brand "Skill Market" kept verbatim. Pack display names + the `examples/` artifacts stay English; a page-level notice flags machine-assisted content when zh fields are shown.
    - **Verified:** `next build` (46 static pages) + lint clean; a script confirms **16/16** packs have parseable `zh.yaml` with **every** agent/input/output key matching the manifest (zero silent fallbacks); curl checks confirmed `/`→`/en` (307), `Accept-Language: zh`→`/zh`, localized chrome+content on `/zh`, English on `/en`, path-preserving toggle, `hreflang`/canonical in `<head>`, install commands preserved verbatim; browser screenshots of `/zh` home + a `/zh` pack page confirmed layout intact (no-code card, chips, gallery, machine-assisted notice all in Chinese). OG cards stay English for both locales (satori has no CJK glyphs; the localized `og:title`/`og:description` meta carry the text) — noted as a future enhancement. **Both website-polish items (visual-first + bilingual) are now done; remaining before launch is the deploy/publish sequence (Felix-gated).**
- 2026-05-29 — npm package name **decided: `skillmarket`** (Felix's pick — unscoped, no hyphen) and propagated repo-wide. The CLI command/package is now `skillmarket` everywhere: `cli/package.json` (`name` + `bin`), the `--help` header + all usage/examples, `web/lib/packs.ts` `getInstallCommands` (`npx skillmarket install …` on every pack page), all 16 pack READMEs, root `README.md`, `PRIVACY.md`, `CONTRIBUTING` clone note kept as repo path, `spec/PACK_FORMAT.md`, `cli/PUBLISH.md` (reworked: name decided, unscoped publish), the HTTP User-Agent (`skillmarket-cli`), and the telemetry route comments. **Brand "Skill Market" unchanged.** Deliberately left as a separate "namespace, not the command" decision (flagged ⚖️ in launch-readiness): the GitHub repo path, the `~/.skill-market/` config/log dir, and the `skill-market-exports/` GPT-export dir. Verified: CLI tests 4/4, a pack validates `--strict`, `next build` clean (28 pages), pack pages render the `npx skillmarket install` snippet.
- 2026-06-02 — GitHub repo created and wired: `https://github.com/PixelMemory/skill-market` is public, `main` pushed, and the CLI defaults/package metadata/web links/pack author URLs now point to `PixelMemory/skill-market`. Initial GitHub Actions validation passed; remaining launch gates are npm publish, Vercel deploy, and replacing the telemetry endpoint placeholder once the web origin exists.
- 2026-06-02 — Vercel production deploy completed: `https://skill-market-lilac.vercel.app` is live with `NEXT_PUBLIC_SITE_URL` set, all 16 pack pages included in the sitemap, pack media serving, and telemetry install/feedback endpoints live. CLI telemetry default now points at the deployed origin; persistence beyond Vercel function logs remains Phase 2.
