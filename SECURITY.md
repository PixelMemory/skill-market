# Security Policy

## Reporting a problem

Please report security issues privately, not in a public issue:

- Open a private report via the repo's GitHub **Security → Report a vulnerability** tab, or
- Email the maintainers at **[INSERT SECURITY CONTACT]**. *(Maintainer: set this before launch.)*

Include the affected component (CLI / web / a specific pack) and steps to reproduce. While the project is early-stage we aim to acknowledge within a few days and will credit you in the fix unless you'd rather stay anonymous.

## Scope

- **CLI (`cli/`)** — installs packs and writes files into a target project. Installs are logged and reversible so you can review and undo them.
- **Web (`web/`)** — the catalog site.
- **Packs (`packs/`)** — see the note below.

## Packs are executable, not passive

A skill pack is a set of agent instructions. Once installed, it guides a host AI agent's behavior and tool use — so treat a pack like third-party code, not a static document:

- Skim a pack's `agents/*.md` before installing; that's what the agent will follow.
- Catalog packs are human-reviewed against [REVIEW_BAR.md](REVIEW_BAR.md); packs listed as "verified" have also been run end-to-end.
- If a pack could affect a user's system or data in a way the README doesn't make obvious, report it here rather than opening a public issue.

## Not a security issue

- Low-quality or incorrect output (open a normal issue or PR).
- A pack using a tool it legitimately needs and declares.
- Opt-in, documented telemetry.

## Supported versions

Pre-1.0, only the latest `main` is supported; fixes land there (and, once the CLI is published, in the latest release).
