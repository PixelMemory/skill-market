# Pre-Deploy Sprint Plan

> **Status**: in progress. Started 2026-05-27.
> **Goal**: maximize what we get out of pre-deploy time — supply, dogfooding, conversion polish — so the first public URL has real teeth.
> **Companion docs**: [roadmap.md](roadmap.md), [strategy.md](strategy.md).

---

## Why this sprint

Felix decided to delay Vercel deploy + npm publish. That makes pre-deploy time genuinely useful — anything that improves *what's there when we go live* compounds.

What changes pre-deploy:
- **Higher priority**: supply diversification, dogfooding, homepage conversion, plan refresh.
- **Lower priority**: things that need users (telemetry analysis, feedback dashboards, eval-passed badges, creator profiles).

## Sprint tracks

### Track A — Dogfood `changelog-writer` and `code-review-assistant`

The biggest hidden risk in the project is that the prompts are good *on paper* but don't actually do the job. Dogfooding is the only piece of real-world testing achievable without external accounts.

Approach: create a small synthetic git repo, run each pack's agent against it via the assistant's Agent tool (`general-purpose` subagent fed the pack's prompt). Replace synthetic `examples/output.md` with the actual output. If the prompt produces something bad, fix it now.

### Track B — Supply diversification (3 non-dev packs)

The current 5 packs lean 4-of-5 dev tooling. The format thesis only proves out if it generalizes. The 3 new packs target distinct audiences:

1. **`cold-email-research-team`** — founder / sales role. Multi-agent (researcher + writer). Reaches a sales/marketing audience.
2. **`customer-interview-synthesizer`** — PM / researcher role. Multi-agent (transcript reader + theme extractor + synthesis writer). Reaches PMs.
3. **`study-flashcard-maker`** — student / educator role. Solo agent. Reaches the education audience.

These were picked over `dependency-auditor` and `api-docs-writer` (which were on the Phase 2 list) because they push into new audiences. The dev-flavored ones can come later.

### Track C — Homepage conversion polish

The current homepage tagline ("Skill packs for agents that do a specific job") is abstract. Visitor in 8 seconds wants to know: "is there a thing here for *me*?"

Concrete-pitch rewrite: replace the abstract tagline with three role pitches above the fold — each links to its pack. The hero becomes proof, not promise.

Also adjacent:
- Smarter `getFeaturedPacks()` than "first 3 alphabetically" — pick the most demoable.
- Add audience filter to `/packs` (we already have role/platform/size).
- An `/about` page with the strategy thesis in plain English.

### Track D — Roadmap refresh

The current roadmap was drafted before CI gates / contribution flow / 5 packs / pre-flight docs / homepage polish. Some items have moved up; some are no longer relevant; some need their kill-criteria updated. A 30-min editing pass to bring the doc in line with reality, with revision-log entry.

---

## Execution order

1. **Track A first** — half a session. If a prompt is broken, I want to know *before* writing 3 more packs in the same style.
2. **Track B second** — most of the sprint's time. 3 packs, ~30 min each with examples.
3. **Tracks C + D together** — last hour, both editorial.

---

## What's explicitly out of scope

- **Vercel deploy + npm publish**: delayed by Felix decision.
- **Eval framework, feedback dashboards, creator profiles**: premature without traffic.
- **More platform variants (GPT/Gemini)**: single audience first.
- **Monetization design**: Phase 5; don't procrastinate-plan it now.

---

## Acceptance

Sprint is done when:
- 7 packs total, with at least 3 reaching non-dev audiences
- `examples/output.md` files for `changelog-writer` and `code-review-assistant` are real outputs from running the pack
- Homepage shows three concrete role pitches above the fold
- `/about` page exists
- `roadmap.md` reflects current reality, with a revision-log entry
- Everything renders cleanly in the local browser; no console errors
