# Codex Task Specs — parallel pack authoring

> Status: completed 2026-05-28. Built `experiment-designer`, `paper-writer`, `data-analyst`, and `grant-writer`; updated `spec/roles.md` and `planning/roadmap.md`; all 14 packs validate `--strict`.

These are build specs for packs to be authored by Codex in parallel with the Claude-side work. Each is self-contained. Follow the existing packs as models — especially `packs/research-engineer/` and `packs/research-ideation-lab/` for multi-agent structure, and `packs/changelog-writer/` for a clean solo pack.

## Ground rules (read first)

1. **Format**: every pack follows `spec/PACK_FORMAT.md`. Validate against `spec/manifest.schema.json`.
2. **Quality bar**: read `REVIEW_BAR.md`. Prompts must be specific and actionable — no "you are a helpful assistant." Each agent prompt is ~100-400 lines: a job description plus a runbook, with a "Hard rules" and a "Quality bar" section.
3. **Files per pack**:
   ```
   packs/<id>/
   ├── pack.yaml
   ├── README.md
   ├── agents/<each-agent>.md      # YAML frontmatter (name, description, tools) + system prompt
   └── examples/input.md, output.md
   ```
4. **Tool vocabulary** (manifest `required_tools`): `web_search`, `web_fetch`, `read_file`, `write_file`, `edit_file`, `shell`, `code_execution`, `image_generation`. Frontmatter `tools:` uses Claude Code tool names (`Read`, `Write`, `Edit`, `Bash`, `WebSearch`, `WebFetch`, `Task`, `Glob`, `Grep`). **Only list tools the agent body actually uses** (a reviewer will check).
5. **Slug rule** (reuse verbatim where a pack writes slugged filenames): lowercase; replace any char not in `[A-Za-z0-9._-]` with `-`; collapse runs of `-`; strip leading/trailing `-`; transliterate non-ASCII to ASCII; append `-2`/`-3` on collision.
6. **Validate each pack** when done:
   ```bash
   export PATH="/Users/felixhao/.nvm/versions/node/v19.6.0/bin:$PATH"
   node cli/bin/skill-market.js validate packs/<id> --strict
   ```
   It must pass with no errors.
7. **roles** must come from `spec/roles.md`. The two research packs below use roles already added there (`experiment-designer`, `paper-writer`). The two content packs use `data-analyst` and a new `grant-writer` (add `grant-writer` to `spec/roles.md` under Business/office or Writing).
8. After building, add each pack to `planning/roadmap.md`'s revision log and bump the supply count.

---

## Pack 1 — `experiment-designer` (research suite: design stage)

**Why**: sits between ideation and engineering. Takes a hypothesis, produces a rigorous, falsifiable experimental protocol that the `research-engineer` pack can implement directly.

- **id**: `experiment-designer`
- **role**: `experiment-designer` · **category**: `academic-research`
- **audience**: `researchers`, `grad-students`, `ml-practitioners`
- **agents** (manager + 2 workers):
  - `experiment-lead` (manager): takes a hypothesis (ideally from research-ideation-lab's shortlist), coordinates design + critique, outputs the protocol. One checkpoint: confirm scope/budget before finalizing.
  - `protocol-designer` (worker): turns the hypothesis into a concrete protocol — independent/dependent variables, datasets, baselines (must be fair and named), metrics, ablations, sample sizes, **a power analysis** (how many seeds/samples to detect the expected effect), confound controls, and a pre-registration-style "what result would confirm vs. falsify."
  - `design-critic` (worker): attacks the protocol like a reviewer — is it actually falsifiable? are the baselines strawmen? is it underpowered? are there confounds? would the result be interpretable either way? Returns fixes.
- **inputs**: `hypothesis` (text, required), `hypothesis_path` (text, optional — the shortlist file), `compute_budget` (choice: laptop-cpu/single-gpu/multi-gpu/cluster, default single-gpu), `rigor` (choice: quick-check/publication/default publication).
- **outputs**: `protocol` (file, markdown, `./experiments/protocol-<slug>.md`) — structured so `research-engineer` can consume it directly. Include: hypothesis, variables, datasets, baselines, metrics, ablations, sample-size/power, confounds, success/failure criteria, estimated compute.
- **key prompt requirements**:
  - The protocol's success/failure criteria must be stated **before** any data is seen (pre-registration discipline).
  - Power analysis is mandatory — a protocol that can't detect its own expected effect is the most common research waste.
  - Baselines must be named and fair; the critic explicitly checks for strawman baselines.
  - The protocol output format must align with what `packs/research-engineer/agents/research-engineer.md` expects as input (datasets, baselines, metrics, ablations). Read that file before designing the output schema.
- **examples**: a hypothesis like "contrastive proprioceptive aux loss improves low-data sample efficiency but not asymptotic" → a full protocol with a 2×N-seed design and power analysis.

---

## Pack 2 — `paper-writer` (research suite: writing stage)

**Why**: the final stage. Turns results + notes into publication-grade draft sections, then red-teams them.

- **id**: `paper-writer`
- **role**: `paper-writer` · **category**: `academic-research`
- **audience**: `researchers`, `grad-students`, `ml-practitioners`
- **agents** (manager + 2 workers):
  - `writing-lead` (manager): takes the analysis report (from research-engineer) + the related-work draft (from ml-research-assistant) + the hypothesis, coordinates drafting + review, assembles the sections. Checkpoint: confirm target venue/length/framing before drafting.
  - `section-drafter` (worker): drafts Methods, Results, Related Work, and Abstract/Intro in plain academic prose. Methods must be reproducible-from-text; Results must match the analysis report's numbers exactly (no inflation); claims must be hedged to the evidence ("improves in the low-data regime" not "improves").
  - `reviewer-2` (worker): the adversarial reviewer. Anticipates the objections a tough conference reviewer would raise — unsupported claims, missing baselines, overclaiming, unaddressed confounds, reproducibility gaps — and returns a revise list. (Name it for the dreaded "Reviewer 2.")
- **inputs**: `analysis_path` (text, required — the research-engineer analysis.md), `related_work_path` (text, optional), `hypothesis` (text, optional), `venue` (text, optional — shapes length/style), `sections` (text, optional — which sections to draft; default all).
- **outputs**: `draft_sections` (files, markdown, `./paper/<section>.md`), `reviewer_report` (file, markdown, `./paper/reviewer-2-report.md` — the anticipated objections + how the draft addresses or should address them).
- **key prompt requirements**:
  - **Numbers must match the source exactly.** The drafter pulls every number from the analysis report; inventing or rounding-up a result is the cardinal sin. The reviewer-2 agent cross-checks.
  - **Claims hedged to evidence.** If the analysis says "not supported asymptotically," the draft cannot claim a general improvement.
  - **Honesty about limitations.** The draft includes the limitations the analysis surfaced; reviewer-2 fails the draft if they're hidden.
  - No fabricated citations — use the BibTeX keys from the related-work draft.
- **examples**: the contrastive-aux-loss analysis.md → a Methods + Results + Abstract that correctly says "sample efficiency, not asymptotic," plus a reviewer-2 report listing "single dataset" and "n=3 seeds" as objections to preempt.

---

## Pack 3 — `data-analyst` (general content; broadens the "data" audience)

**Why**: high-demand general role, not research-specific. Broadens marketplace coverage.

- **id**: `data-analyst` · **role**: `data-analyst` · **category**: `data`
- **audience**: `analysts`, `product-managers`, `founders`, `small-business-owners`
- **agents**: solo `data-analyst` is fine, OR manager + `eda-worker` + `report-writer` if you prefer a team. Solo is acceptable here.
- **scope**: takes a CSV/TSV/parquet path + a question, loads it (shell/code_execution + pandas), does EDA (shape, types, missingness, distributions, outliers), answers the specific question with the right analysis, generates 2-4 honest figures, and writes a findings report. Must state data-quality caveats and not over-claim causation from correlation.
- **required_tools**: `shell`, `code_execution`, `read_file`, `write_file`.
- **inputs**: `data_path` (required), `question` (text, required), `save_report` (boolean, default true).
- **outputs**: `findings_report` (markdown), `figures` (files).
- **key prompt requirements**: never claim causation from correlation without saying so; always report missingness and sample size; figures honest (labeled axes, no truncated baselines); state what the data can't answer.

---

## Pack 4 — `grant-writer` (general content; new audience)

**Why**: distinct audience (researchers/nonprofits seeking funding), reuses research-adjacent strengths.

- **id**: `grant-writer` · **role**: `grant-writer` (add to `spec/roles.md`) · **category**: `writing`
- **audience**: `researchers`, `founders`, `nonprofit-staff`
- **agents**: manager `grant-lead` + worker `narrative-drafter` + worker `reviewer` (checks against the funder's stated criteria).
- **scope**: takes a project description + a funder/call (text or URL) + constraints (length, budget), drafts the core narrative sections (significance, approach, innovation, broader impacts), aligns them to the funder's published review criteria, and red-teams against those criteria. Does NOT invent results or preliminary data — flags where the user must supply them.
- **required_tools**: `web_search`, `web_fetch` (read the call/criteria), `read_file`, `write_file`.
- **inputs**: `project_description` (required), `funder_or_call` (text/URL, required), `length_limit` (text, optional).
- **outputs**: `grant_draft` (markdown, sectioned), `criteria_alignment` (markdown — how each section maps to the funder's review criteria + gaps the user must fill).
- **key prompt requirements**: align explicitly to the funder's actual published criteria (fetch them); never fabricate preliminary results or citations; flag every place the applicant must insert real data; honest about fit ("this call may not be the right fit because …").

---

## Suggested order for Codex

1. `experiment-designer` and `paper-writer` first — they complete the research suite (highest strategic value right now).
2. `data-analyst` and `grant-writer` second — general supply.

Build, validate (`--strict`), and add a one-line revision-log entry to `planning/roadmap.md` for each. Hand back the list of packs built + their validation status.

---

## Task (added 2026-05-28): pack media galleries

The web now renders an App-Store-style **"How it works"** gallery on each pack's listing from `packs/<id>/media/` (convention: `spec/PACK_FORMAT.md` §13; build-time sync: `web/scripts/sync-pack-media.mjs`; loader + `web/app/packs/[id]/Gallery.tsx` already shipped). Every pack already has an auto-generated `media/flow.png` team diagram; `video-editor` has a full demo set. Your job: make the galleries genuinely compelling.

For each pack, add to `packs/<id>/media/` with an ordered, captioned `media/manifest.json`:
1. **A real screen-recording** of the pack running in Claude Code — install it, run the README's "trying it out" prompt on a realistic input, capture a short (<~30s) recording exported as an optimized `.mp4` or `.gif` (≤ a few MB; downscale + trim). **Highest-value asset** — it shows the pack actually working. (Needs your environment to run the packs.)
2. **One or two annotated stills** of the key moment(s) — the multi-agent hand-off, the final output artifact — as `.png`, captioned in the manifest.
3. Keep `flow.png` as the last item (or regenerate a nicer one).

Rules:
- Captions live in `manifest.json` (first item = hero). ≤ ~5 items/pack; keep files small.
- Do **not** put media under `web/public/` — it lives in the pack and is synced at build.
- Media doesn't affect `validate --strict`, but run it anyway; then `npm run dev` in `web/` and confirm each gallery renders with no console/server errors.
- Do the **dogfooded/verified packs first** (those we'd feature).
- Stretch (coordinate first — touches `web/app/page.tsx`): a 10–15s homepage hero reel.

Hand back: which packs got real recordings vs. stills-only, and any web errors seen.
