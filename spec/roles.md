# Skill Pack Roles and Categories — v1.0

> Status: **v1.0 draft**. Stable enough to author against; expect additions, not breaking changes, in v1.x.

Skill packs are discovered by **role** (the job the pack does) and **category** (the broad domain it sits in). Both fields are required in `pack.yaml`. This file is the canonical list.

When in doubt, pick the closest existing role rather than inventing a new one. New roles should be proposed via PR amending this file.

---

## Roles

A role is the job-to-be-done. Pick the one a non-technical user would say out loud about *what they want*, not *what the agents do internally*.

### Software / engineering

| Role | One-line meaning |
|---|---|
| `code-reviewer` | Reviews a diff and surfaces correctness, security, style issues |
| `debugger` | Investigates a failing test or error and proposes a fix |
| `refactoring-assistant` | Restructures code without changing behavior |
| `test-author` | Writes or extends a test suite from existing code |
| `docs-writer` | Generates or updates API docs / README / changelog |
| `release-manager` | Cuts a release, writes notes, bumps version |
| `security-auditor` | Scans code for vulnerabilities / dependency CVEs |

### Research / academic

| Role | One-line meaning |
|---|---|
| `research-assistant` | Literature review and synthesis on a topic |
| `paper-summarizer` | Per-paper structured summaries |
| `data-analyst` | Loads, explores, and summarizes a dataset |
| `research-ideation` | Generates and critiques novel, falsifiable hypotheses from a gap |
| `experiment-designer` | Turns a hypothesis into a rigorous, falsifiable experimental protocol |
| `research-engineer` | Implements and runs experiments; can delegate heavy coding to a code agent |
| `paper-writer` | Drafts publication-grade sections (methods, results, related work) |
| `model-finetuner` | Runs a fine-tuning/training recipe to produce, evaluate, and document a usable model |

> **The research suite.** `research-assistant` (literature) → `research-ideation` (hypotheses) → `experiment-designer` (protocol) → `research-engineer` (code + runs) → `paper-writer` (drafting) compose into a full PhD/professor-grade research workflow. Each is a separate pack so users install only the stages they need; outputs of one stage are designed to be the inputs of the next. An optional **production** stage, `model-finetuner`, takes a validated recipe and turns it into a trained, evaluated, documented model — bridging research to deployment.

### Writing / content

| Role | One-line meaning |
|---|---|
| `writing-coach` | Edits and improves a draft |
| `ghostwriter` | Drafts content from notes / interviews |
| `editor` | Style + grammar + structure pass |
| `translator` | Translates between languages with context |
| `grant-writer` | Drafts and reviews grant narratives against funder criteria |

### Business / office

| Role | One-line meaning |
|---|---|
| `meeting-assistant` | Processes meeting transcripts / notes |
| `customer-interview-synthesizer` | Synthesizes user research interviews |
| `crm-assistant` | Drafts outreach, follows up, logs context |
| `executive-assistant` | Calendars, prep notes, email triage |
| `analyst` | Generic spreadsheet / business analysis |

### Sales / marketing

| Role | One-line meaning |
|---|---|
| `cold-outreach-writer` | Drafts personalized outreach emails |
| `content-marketer` | Plans + drafts blog / social posts |
| `seo-assistant` | Keyword research and on-page optimization |

### Personal / education

| Role | One-line meaning |
|---|---|
| `tutor` | Teaches a topic via Socratic Q&A |
| `study-companion` | Generates flashcards / quizzes from material |
| `language-coach` | Conversational practice with corrections |

### Creative / media

| Role | One-line meaning |
|---|---|
| `video-editor` | Edits existing footage from a transcript or script (cut, caption, assemble, render) |

---

## Categories

Categories are broader than roles — they group roles for browsing. Every pack must pick exactly one.

| Category | What lives here |
|---|---|
| `developer-tools` | Software-engineering roles |
| `academic-research` | Literature review, scientific computing, research workflows |
| `writing` | Editing, ghostwriting, translation, content |
| `office-automation` | Meeting notes, executive assistance, calendar, CRM |
| `sales-and-marketing` | Outreach, SEO, content marketing |
| `data` | Analysis, BI, ETL workflows |
| `education` | Tutoring, study support, language learning |
| `creative` | Image, audio, video generation pipelines |
| `personal-productivity` | Anything not covered above that helps an individual |

---

## Audience values (suggested)

Not strictly controlled, but use one of these where possible so filters work:

`solo-developers`, `open-source-maintainers`, `small-engineering-teams`, `engineering-managers`, `product-managers`, `grad-students`, `researchers`, `ml-practitioners`, `executive-assistants`, `small-business-owners`, `founders`, `marketers`, `writers`, `students`, `teachers`.

---

## Proposing a new role or category

1. Open a PR amending this file.
2. Include: the proposed name (kebab-case), a one-line meaning, an example pack that would use it, why an existing entry doesn't fit.
3. Reviewers: prefer reusing existing roles. Approve new ones only when the existing list genuinely doesn't accommodate the use case.

Once accepted, the role/category enters the controlled vocabulary and may be used immediately.
