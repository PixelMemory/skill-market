# Skill Market

Skill Market is an open catalog of installable **agent skill packs**: plain YAML and Markdown bundles that drop a specialized agent, or a coordinated team of agents, into a host AI-agent project.

Instead of copying a prompt from a gist and tuning it from scratch, you install a role-shaped pack:

```bash
npx skillmarket install code-review-assistant .
```

V1 targets Claude Code subagents. Thirteen packs also ship Custom GPT manual-paste variants.

## Quick Start

Install a pack into the current project:

```bash
npx skillmarket install code-review-assistant .
```

Install into another project:

```bash
npx skillmarket install ml-research-assistant ~/my-research-project
```

Try a local pack while developing this repo:

```bash
node cli/bin/skill-market.js install packs/data-analyst /tmp/skill-market-test --local --force --no-telemetry
```

Validate a pack before opening a PR:

```bash
node cli/bin/skill-market.js validate packs/data-analyst --strict
```

## What a Skill Pack Is

A pack is a folder with:

- `pack.yaml` - the manifest: role, audience, platform compatibility, tools, inputs, outputs, install targets.
- `agents/*.md` - host-native agent definitions. For Claude Code, each file has YAML frontmatter plus the system prompt.
- `README.md` - the marketplace listing.
- `examples/` - concrete input/output examples.
- Optional `platforms/` variants for hosts such as Custom GPT.

Packs deliver a **role**, not a generic capability. Good examples: code reviewer, research assistant, experiment designer, data analyst, grant writer. The pack includes the workflow, guardrails, output contract, and tool assumptions for that job.

## Current Catalog

The repo currently contains 16 packs across developer tools, research, applied ML, data, writing, office automation, sales, education, and creative workflows:

- `code-review-assistant`
- `changelog-writer`
- `pre-commit-checker`
- `ml-research-assistant`
- `research-ideation-lab`
- `experiment-designer`
- `research-engineer`
- `paper-writer`
- `data-analyst`
- `grant-writer`
- `finetune-runner`
- `video-editor`
- `meeting-notes-processor`
- `customer-interview-synthesizer`
- `cold-email-research-team`
- `study-flashcard-maker`

Browse pack source under [packs/](packs/), or read [spec/PACK_FORMAT.md](spec/PACK_FORMAT.md) for the v1.0 pack format.

## Project Layout

```text
.
├── cli/                 # npm CLI: install, validate, list, eval
├── web/                 # Next.js catalog site
├── packs/               # installable skill packs
├── spec/                # pack format, schema, role/category vocabulary
├── install/             # shell installer helpers
└── planning/            # roadmap, launch readiness, test plans
```

## Trust Model

Packs are prompts that guide an agent's tool use. Treat them like third-party code:

- Read `agents/*.md` before installing a pack into a sensitive project.
- Prefer packs that are validated and dogfooded.
- Review required tools in `pack.yaml`.
- Use `--dry-run` when you want to inspect what the installer would copy.

See [SECURITY.md](SECURITY.md) for reporting security issues and the pack trust model.

## Telemetry And Privacy

The CLI asks before sending anonymous install telemetry. If enabled, it sends only pack ID, platform, install success/failure, and error class. It does not send file paths, prompts, source code, environment variables, or project contents.

Disable telemetry for a run with:

```bash
npx skillmarket install code-review-assistant . --no-telemetry
```

See [PRIVACY.md](PRIVACY.md) for details.

## Contributing

New packs are accepted by PR. Start with:

- [CONTRIBUTING.md](CONTRIBUTING.md)
- [REVIEW_BAR.md](REVIEW_BAR.md)
- [spec/PACK_FORMAT.md](spec/PACK_FORMAT.md)
- [spec/roles.md](spec/roles.md)

Every pack must validate cleanly:

```bash
./install/validate-pack.sh packs/<pack-id> --strict
```

## License

Skill Market is licensed under Apache-2.0. This applies to both code and pack content unless stated otherwise; see [LICENSE](LICENSE), [NOTICE](NOTICE), and [CONTRIBUTING.md](CONTRIBUTING.md).
