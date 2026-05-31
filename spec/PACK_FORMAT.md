# Skill Pack Format — v1.0

This document defines the format for a **skill pack**: a self-contained bundle of agent definitions, tools, and orchestration metadata that can be installed into a host agent platform (Claude Code in V1; others later).

> Status: **v1.0 draft**. Stable enough to build real packs against, but may evolve as we learn what's missing. Breaking changes will bump the major version (`schema_version` in the manifest).

---

## 1. Design principles

These principles drove the format and should drive future changes:

1. **A pack delivers a role, not a capability.** The unit is a job ("research assistant for ML papers"), not a function ("summarize text"). Packs frequently contain multiple coordinated agents.
2. **Plain files, no proprietary container.** A pack is a directory of YAML and Markdown files. It can live in Git, be diffed, forked, reviewed.
3. **Host-native install.** Agent files in a pack must be directly usable by the host platform after a file copy. No runtime translation layer.
4. **Cross-platform via variants, not lowest-common-denominator.** A pack declares which platforms it supports. Creators may ship per-platform overrides rather than one mediocre prompt for everywhere.
5. **The manifest is the contract.** Everything a marketplace, installer, or user needs to know about a pack must be discoverable from `pack.yaml`.

---

## 2. File layout

A pack is a directory containing at least a manifest and one agent file.

```
my-pack/
├── pack.yaml                  # REQUIRED. Manifest. Validated against manifest.schema.json.
├── README.md                  # REQUIRED. Human-facing description for the marketplace listing.
├── agents/                    # REQUIRED if `agents` declared in manifest.
│   ├── manager.md             #   Each file is a host-native agent definition.
│   ├── sub-agent-a.md
│   └── sub-agent-b.md
├── examples/                  # OPTIONAL but strongly recommended.
│   ├── input.md               #   What the user provides.
│   └── output.md              #   What they get back.
├── media/                     # OPTIONAL. Listing gallery: screenshots / diagrams / preview clips (see §13).
│   ├── manifest.json          #   Optional ordering + captions.
│   ├── flow.png
│   └── demo.gif
├── tools/                     # OPTIONAL. MCP server configs the pack needs.
│   └── mcp.json
└── platforms/                 # OPTIONAL. Per-platform overrides (see §7).
    └── gpt/
        └── agents/
            └── manager.md
```

The folder name is the pack's filesystem identifier. The canonical ID is set in `pack.yaml` and must be globally unique within the marketplace.

---

## 3. The manifest (`pack.yaml`)

The manifest is the source of truth for everything *about* a pack. The full machine-readable schema is in [`manifest.schema.json`](manifest.schema.json). This section describes each field in prose.

### 3.1 Top-level metadata

```yaml
schema_version: "1.0"          # REQUIRED. Spec version this manifest targets.
id: "ml-research-assistant"    # REQUIRED. Globally unique kebab-case ID.
name: "Research Assistant for ML Papers"  # REQUIRED. Human-readable name.
version: "0.1.0"               # REQUIRED. SemVer for this pack.
description: |                 # REQUIRED. One-paragraph plain-English summary.
  Reads papers from arXiv, summarizes them, finds related work, extracts
  experimental setups, and drafts a literature review section.
```

### 3.2 Authorship

```yaml
author:
  name: "Sarah Chen"           # REQUIRED.
  handle: "sarah-phd"          # REQUIRED. Marketplace handle.
  url: "https://github.com/sarah-phd"  # OPTIONAL.
  contact: "sarah@example.com" # OPTIONAL. Shown only if creator opts in.
```

### 3.3 Categorization

The marketplace organizes packs by **role and audience**, not by capability. This is intentional — non-technical users find packs by thinking "what job do I want done."

```yaml
role: "research-assistant"     # REQUIRED. Controlled vocab. See spec/roles.md (TBD).
category: "academic-research"  # REQUIRED. Controlled vocab.
audience:                      # REQUIRED. At least one.
  - "grad-students"
  - "researchers"
tags:                          # OPTIONAL. Free-form, max 10.
  - "machine-learning"
  - "literature-review"
  - "arxiv"
```

### 3.4 Compatibility

This is the most operationally important section. It tells the marketplace UI which platforms can install the pack and warns the user when their setup doesn't meet requirements.

```yaml
compatibility:
  platforms:
    - id: "claude-code"        # REQUIRED. Platform identifier.
      tested: true             # REQUIRED. Has the creator actually run it here?
      recommended_model: "claude-sonnet-4-5"  # OPTIONAL.
      minimum_model: "claude-sonnet-4"        # OPTIONAL.
      notes: ""                # OPTIONAL. Free text shown to user.
    - id: "gpt"
      tested: false
      status: "planned"        # "supported" | "planned" | "unsupported"

  required_tools:              # REQUIRED. Empty list allowed.
    - id: "web_search"
      reason: "Search arXiv and Semantic Scholar for papers"
    - id: "web_fetch"
      reason: "Download paper PDFs"

  required_mcp_servers: []     # OPTIONAL. List of MCP server requirements.
```

Tool IDs use a platform-neutral vocabulary (`web_search`, `web_fetch`, `read_file`, `write_file`, `shell`, `code_execution`). The installer maps these to whatever the host platform calls them.

### 3.5 Agents

The list of agent files this pack ships, and how they relate to each other.

```yaml
agents:
  - id: "synthesis-manager"
    role: "manager"            # "manager" | "worker" | "solo"
    file: "agents/synthesis-manager.md"
    description: "Orchestrates the workflow and reports progress to the user."

  - id: "paper-finder"
    role: "worker"
    file: "agents/paper-finder.md"
    description: "Searches arXiv and Semantic Scholar for relevant papers."

  - id: "paper-analyst"
    role: "worker"
    file: "agents/paper-analyst.md"
    description: "Reads PDFs and extracts methods, results, contributions."
```

Each agent file referenced under `file` must be valid for the target platform's native agent format. For Claude Code that means YAML frontmatter with `name`, `description`, and `tools`, followed by the system prompt as the body.

### 3.6 Orchestration

How the agents work together. The manager calls workers; workers do not call other workers in V1.

```yaml
workflow:
  entry_point: "synthesis-manager"   # REQUIRED. Agent ID the user talks to first.
  description: |                     # REQUIRED. Prose description for the user.
    The user provides a research topic. The synthesis manager delegates discovery
    to paper-finder, then deep reading to paper-analyst, then composes a final
    report and confirms with the user before saving outputs.
  checkpoints:                       # OPTIONAL. Points where manager pauses for user input.
    - "After paper list is generated, confirm before deep-reading"
    - "Before writing final draft, confirm scope"
```

V1 limits orchestration to a single manager + N workers. Multi-tier hierarchies are deferred to v1.1.

### 3.7 Inputs and outputs

Declared inputs and outputs serve two purposes: they document what the pack does, and they let the marketplace render structured "What you give it / What you get back" sections in the listing.

```yaml
inputs:
  - name: "research_topic"
    type: "text"               # text | number | file | choice
    required: true
    description: "The research question or topic to investigate."
    example: "Constitutional AI methods for LLM alignment"
  - name: "num_papers"
    type: "number"
    required: false
    default: 10

outputs:
  - name: "paper_list"
    type: "file"
    format: "markdown"
    description: "Annotated list of relevant papers."
  - name: "bibliography"
    type: "file"
    format: "bibtex"
```

### 3.8 Installation

Tells the installer where each agent file should land on each supported platform.

```yaml
install:
  claude-code:
    type: "subagents"
    destination: ".claude/agents/"   # Relative to user's project root.
    files:
      - source: "agents/synthesis-manager.md"
        dest: "synthesis-manager.md"
      - source: "agents/paper-finder.md"
        dest: "paper-finder.md"
      - source: "agents/paper-analyst.md"
        dest: "paper-analyst.md"
```

The installer must perform conflict detection: if a file with the same name already exists at the destination, prompt the user before overwriting.

#### Install types

The `type` field declares how the install behaves:

| Type | Behavior | Auto-loaded? |
|---|---|---|
| `subagents` | File copy into a host-loaded directory (e.g., `.claude/agents/`) | Yes |
| `skills` | File copy into the host's skill directory | Yes |
| `extension` | File copy as an extension/plugin | Yes (after restart) |
| `manual-paste` | File copy into a known export location PLUS user-facing instructions to paste the contents elsewhere (e.g., Custom GPT instructions field) | No |

Use `manual-paste` for platforms where there is no filesystem auto-load (Custom GPT, ChatGPT projects, the OpenAI Assistants API web UI, etc.). When `type: manual-paste`, the install block may also include:

```yaml
install:
  gpt:
    type: "manual-paste"
    destination: "skill-market-exports/<pack-id>/"
    files: [...]
    paste_target: "Custom GPT — Configure → Instructions"  # Where to paste
    paste_url: "https://chatgpt.com/gpts/editor"            # Optional URL
```

The installer prints `paste_target` and `paste_url` as the next-step instructions after the file copy. The user is responsible for the manual paste; the installer does not attempt to automate it.

---

## 4. Agent definition files

Each file under `agents/` must be a complete, host-native agent definition. For Claude Code, that means:

```markdown
---
name: paper-finder
description: Use this agent to search arXiv and Semantic Scholar for academic papers on a given topic. Returns an annotated list of the most relevant papers with abstracts and metadata.
tools: WebSearch, WebFetch, Write
---

You are Paper Finder, a sub-agent in the ML Research Assistant pack...
```

The YAML frontmatter follows Claude Code's subagent spec. The body is the system prompt. The pack author writes prompts as if they will actually run on the host platform — because they will, after a file copy.

**Quality bar for V1 reference packs:** prompts must be specific, actionable, and tested. Generic "you are a helpful assistant who..." prompts will be rejected from the marketplace.

---

## 5. Tools and MCP servers

A pack can require:

- **Built-in platform tools** (e.g., Claude's `WebSearch`, `Read`, `Write`). Declared in `required_tools`.
- **MCP servers** the user must have configured. Declared in `required_mcp_servers`.
- **Pack-bundled MCP configs.** If the pack ships its own `tools/mcp.json`, the installer can offer to merge it into the user's project-level `.mcp.json`.

The installer must not silently install MCP servers. Users must approve.

---

## 6. Inputs, outputs, and the listing

Marketplaces render structured input/output declarations as the "What you give it / What you get back" section of a listing. This is the most-read part of the listing for non-technical users — packs without it will rank lower.

Inputs and outputs are descriptive, not enforced. The host platform doesn't validate them. They exist to make the pack legible to humans browsing the store.

---

## 7. Multi-platform support (per-platform variants)

The pack format is designed around the assumption that one prompt rarely works equally well across platforms. Packs declare which platforms they support, and ship per-platform overrides when needed.

```
my-pack/
├── pack.yaml                # Default manifest + defaults that apply everywhere
├── agents/                  # Default agent files (used by the platform listed first
│   └── manager.md           #   in compatibility.platforms, typically Claude)
└── platforms/
    └── gpt/
        ├── agents/
        │   └── manager.md   # GPT-specific override
        └── install.yaml     # GPT-specific install rules (where files land)
```

Resolution rule: for a given install target platform, the installer prefers files under `platforms/<id>/` over the same-named files at the root.

V1 supports `claude-code` only. Other platform IDs are reserved.

---

## 8. Versioning

- **Pack version** (`version` in manifest) follows SemVer. Breaking changes to agent behavior or input/output contracts bump major.
- **Schema version** (`schema_version` in manifest) tracks this spec. V1 packs use `"1.0"`.
- The marketplace shows version history and lets users pin to a specific version.

---

## 9. The install contract

When a user installs a pack, the installer must:

1. Validate the manifest against `manifest.schema.json`. Refuse to install invalid packs.
2. Check the user's host platform is listed in `compatibility.platforms` with `tested: true`. Warn otherwise.
3. Check required tools/MCP servers are available. Warn the user about anything missing before copying files.
4. Copy each agent file to the destination specified in `install.<platform>.files`, prompting on conflicts.
5. Report what was installed and where, so the user can find or uninstall.

The install must be **reversible**. The installer should log every file it wrote so it can be undone with a single command.

---

## 10. Evals (optional, v1.0)

A pack MAY ship an `evals/` directory with a regression test suite.

```
my-pack/
├── pack.yaml
├── agents/
└── evals/
    ├── cases.jsonl           # REQUIRED if evals/ exists. One case per line.
    └── fixtures/             # OPTIONAL. Supporting files referenced by cases.
        └── ...
```

### 10.1 `cases.jsonl` format

Each line is a JSON object with this shape:

```json
{
  "name": "blocks_sql_injection",
  "description": "Reviewer must flag string-interpolated SQL as blocker.",
  "setup": { "type": "git_repo", "fixture": "fixtures/sql-injection/" },
  "invocation": "Use the code-reviewer subagent on HEAD~1..HEAD.",
  "assertions": [
    { "type": "report_contains", "value": "SQL injection" },
    { "type": "severity_count", "blocker": { "min": 1 } },
    { "type": "file_created", "path_glob": "reviews/*.md" }
  ]
}
```

Fields:

| Field | Required | Meaning |
|---|---|---|
| `name` | yes | kebab-case identifier, unique within the file |
| `description` | yes | one-sentence human description |
| `setup` | yes | how to prepare the test environment. `type` is one of: `git_repo` (set up a fixture as a git repo), `files` (write fixture files into a temp dir), `none` (no setup) |
| `invocation` | yes | the literal sentence sent to the host platform to invoke the pack |
| `assertions` | yes | array of checks against the run's output |

### 10.2 Assertion types

| Type | Meaning |
|---|---|
| `report_contains` | a substring appears anywhere in the agent's response or written outputs |
| `report_not_contains` | a substring is absent |
| `report_matches` | a regex matches the response |
| `file_created` | a file matching a glob was written |
| `file_contains` | a written file's contents include a substring |
| `severity_count` | (code-review-specific) min/max counts per severity level |

New assertion types are added by PR amending this section.

### 10.3 What evals are for

Evals are a **regression** suite, not a benchmark. They catch the case where a prompt edit changes behavior unexpectedly. They are NOT a replacement for human review of the pack's quality bar (REVIEW_BAR.md).

Currently the eval runner is being designed; ship eval cases now and they become testable once the runner lands. The `skillmarket eval <pack-dir>` CLI command validates eval case files today and will execute them in a future version.

---

## 11. What's intentionally NOT in v1.0

These were considered and deferred. Listed here so future versions know what's already on the table:

- **Multi-tier orchestration.** Workers calling other workers. Adds complexity not justified by V1 use cases.
- **Runtime cost/latency declarations.** Telling the user "this pack typically uses ~5K tokens per run." Useful but hard to do honestly.
- **Pack dependencies.** Pack A requires Pack B. Probably needed eventually; not yet.
- **Signed packs.** Author signatures, supply-chain integrity. Needed before the marketplace opens to general submissions.
- **Localization.** All v1.0 metadata is English-only.
- **Eval execution runtime.** The eval format is defined (§10); execution against a real model is deferred to v1.1.

---

## 12. Examples

See [`spec/examples/`](examples/) for minimal reference packs and [`packs/ml-research-assistant/`](../packs/ml-research-assistant/) for the flagship example. See [`packs/changelog-writer/evals/cases.jsonl`](../packs/changelog-writer/evals/cases.jsonl) for an example eval file.

---

## 13. Media gallery (optional)

A pack may include a `media/` directory whose contents render as an App-Store-style **"How it works"** gallery on the pack's listing page (under the description).

- **Files**: images (`.png`, `.jpg`, `.gif`, `.webp`, `.svg`) and short clips (`.mp4`, `.webm`). GIFs autoplay; videos render as muted autoplay previews and play with controls when enlarged.
- **Ordering + captions** (optional): add `media/manifest.json`:
  ```json
  {
    "items": [
      { "src": "filmstrip.png", "caption": "Before → after." },
      { "src": "demo.gif", "caption": "The edited clip playing." }
    ]
  }
  ```
  Without a manifest, every media file is shown, sorted by filename. The first item is the de-facto hero.
- **Serving**: media lives in the pack (`packs/<id>/media/`) and is synced to the web app's static assets at build time (`web/scripts/sync-pack-media.mjs` → `/pack-media/<id>/...`). Do not put media under `web/public` directly.
- **Convention**: a `flow.png` "team diagram" is a good default first image; add real screenshots / a short screen-recording of the pack running for the strongest listing. Keep individual files reasonably small (a few MB).
- Media is **not** referenced from `pack.yaml` and does not affect validation.
