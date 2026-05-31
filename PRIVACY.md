# Privacy

Skill Market does not require an account to install packs from the CLI or browse the catalog site.

## CLI Telemetry

The CLI asks for opt-in before sending anonymous install telemetry. You can also disable telemetry per command:

```bash
skillmarket install code-review-assistant . --no-telemetry
```

When telemetry is enabled, a single install event may include:

- pack ID
- platform ID
- install success or failure
- coarse error class on failure
- CLI version, once releases are published

Telemetry does **not** include:

- local file paths
- prompts or model outputs
- source code
- project names
- environment variables
- user names, email addresses, or API keys

Telemetry failure never blocks installation.

## CLI Feedback

`skillmarket feedback <pack-id>` is **user-initiated** — it only sends when you run it, and it prints the exact event and asks for confirmation before sending (`--no-telemetry` builds and prints the event without sending). Its purpose is the one signal install events can't capture: whether a pack earned a *second use*.

A feedback event may include:

- pack ID and (if it can read your local install log) pack version + platform
- whether the pack worked (yes/no)
- how often you've used it (`once` / `few` / `regular`)
- a short free-text note **you typed** (collapsed to one line, capped at 280 chars)
- a timestamp

It uses the same exclusions as install telemetry above (no paths, code, project names, identifiers) — the only free-form content is the note you choose to write.

## Local Configuration

The saved telemetry preference lives in:

```text
~/.skill-market/config.json
```

Edit or delete that file to reset the prompt.

## Web Telemetry Endpoint

The web app includes a stub `/api/telemetry/install` endpoint for install events. In development it logs to the server console and can optionally append JSONL when `TELEMETRY_LOG_FILE` is set. Do not set that file-based logger in serverless production.

Before public launch, the deployed endpoint should use a real retention policy and storage backend. Until then, treat telemetry as best-effort development instrumentation.

## Security Reports

Report privacy or security problems privately using [SECURITY.md](SECURITY.md).
