# Contributing to Skill Market

Thanks for wanting to add a pack. This file is the only thing you need to read to ship one.

The bar is real ([REVIEW_BAR.md](REVIEW_BAR.md)) — read that before investing serious time. We'd rather you ship a smaller, sharper pack than a sprawling one that misses on quality.

---

## What can I contribute?

- **New packs**: a self-contained "skill pack" with one or more agents that fulfill a single role.
- **Improvements to existing packs**: tighter prompts, better examples, new platform variants.
- **New roles / categories**: PR amending `spec/roles.md` (justify why the existing list doesn't fit).
- **Bug reports / docs fixes**: just open an issue or PR.

We're **not** looking for:
- Generic "you are a helpful assistant" prompts
- Packs that wrap a single capability (use a built-in tool instead)
- Forks of existing packs with cosmetic changes
- Packs that auto-execute destructive actions (force-pushes, `rm -rf`, etc.) without explicit user confirmation

---

## How to submit a new pack

### 1. Fork the repo and create a directory

```bash
git clone https://github.com/<your-handle>/skill-market.git
cd skill-market
mkdir packs/<your-pack-id>
cd packs/<your-pack-id>
```

Pack IDs are lowercase kebab-case, globally unique, descriptive (`cold-email-research-team`, not `pack42`).

### 2. Write the manifest

`pack.yaml` is the contract. Read [`spec/PACK_FORMAT.md`](spec/PACK_FORMAT.md) for the field-by-field spec.

Required top-level fields: `schema_version`, `id`, `name`, `version`, `description`, `author`, `role`, `category`, `audience`, `compatibility`, `agents`, `workflow`, `install`.

The role must come from [`spec/roles.md`](spec/roles.md) (or propose a new one in a separate PR first).

### 3. Write the agent file(s)

Each agent under `agents/` is a host-native file. For Claude Code, that's YAML frontmatter (`name`, `description`, `tools`) followed by the system prompt.

Prompts need to be specific, actionable, and tested. Look at [`packs/code-review-assistant/agents/code-reviewer.md`](packs/code-review-assistant/agents/code-reviewer.md) for an example of the bar.

### 4. Write a README

`README.md` is the marketplace listing. Cover:

- What the pack does in one paragraph
- What you give it / what you get back
- Compatibility table
- Required tools / MCP servers (if any)
- Install command
- "Trying it out" — the literal sentence to say to the agent
- Edge cases and known limits

### 5. Add examples

`examples/input.md` and `examples/output.md` are strongly recommended. They're the most-read part of the listing for non-technical users.

### 6. Validate locally

```bash
./install/validate-pack.sh packs/<your-pack-id> --strict
```

Or with the CLI:

```bash
cd cli
node bin/skill-market.js validate ../packs/<your-pack-id>
```

Fix any errors. Warnings are okay but the reviewer will ask about them.

### 7. Open a PR

Title: `pack: add <pack-id>` (or `pack: <change description>` for changes).

The PR template will ask you to confirm:

- [ ] I ran `validate-pack.sh --strict` and it passed
- [ ] I have actually run this pack end-to-end on the target platform (not just written it)
- [ ] `tested: true` in `compatibility.platforms` is honest — I have evidence
- [ ] The pack does what the README says, and the example output is real (not invented)

If any of these are false, mark `tested: false` and we'll work with you.

---

## Review process

1. **CI runs** `validate-pack.sh --strict` plus a smoke install. Must pass before human review.
2. **A human reviewer** checks against [REVIEW_BAR.md](REVIEW_BAR.md). Typical turnaround: 3–7 days while the project is early.
3. **Iterate**: reviewer leaves specific notes. You push fixes.
4. **Merge**: the pack lands on `main`, gets indexed on the website on the next deploy.

We reject publicly — if your pack doesn't make it, the rejection reasons stay on the PR for others to learn from. That's not personal; that's how the quality bar becomes brand.

---

## Updating an existing pack

Bump the `version` field in `pack.yaml` (SemVer). Patch for prompt tweaks; minor for new inputs / outputs; major for breaking behavior changes.

Existing installs aren't auto-upgraded — users re-run `skillmarket install`. That's by design: a pack's agent prompt is, in spirit, source code in their project.

---

## Licensing of contributions

Skill Market is licensed under **Apache-2.0** (see [LICENSE](LICENSE)), chosen so packs stay freely installable, modifiable, and even commercially usable. Contributions follow **inbound = outbound**: whatever you submit — pack content, prompts, code, or docs — is licensed to the project and its users under that same Apache-2.0, including the patent grant in Section 3. Every pack inherits the repository license; we don't run a patchwork of per-pack licenses.

By opening a PR you confirm that (a) the work is yours to contribute — you wrote it, or you have the right to submit it — and (b) you license it under Apache-2.0.

We use the lightweight **Developer Certificate of Origin** ([developercertificate.org](https://developercertificate.org)): add a `Signed-off-by:` line to each commit with `git commit -s`. No CLA, no paperwork.

---

## Getting help

- Open a draft PR early if you want feedback before finishing.
- File an issue if the spec is unclear.
- For private questions / commercial inquiries, see the contact in the root [README.md](README.md).
