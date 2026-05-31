# skillmarket

CLI for installing [Skill Market](https://github.com/skill-market/skill-market) agent skill packs into your AI agent project.

## Quick start

```bash
# Install the ml-research-assistant pack into your current project
npx skillmarket install ml-research-assistant

# Install into a specific project directory
npx skillmarket install code-review-assistant ~/my-project

# Install from a local pack directory (development)
npx skillmarket install ./packs/meeting-notes-processor --local
```

## Commands

| Command | Purpose |
|---|---|
| `install <pack-id> [target]` | Fetch and install a pack into a project. Default target is `.` |
| `validate <pack-dir>` | Validate a local pack directory against the v1.0 schema |
| `eval <pack-dir>` | Validate a pack's eval-case files structurally |
| `feedback <pack-id>` | Tell us if a pack worked and how often you've used it (the retention signal) |
| `list` | List packs available in the configured registry |

## Options

| Flag | Default | Meaning |
|---|---|---|
| `--local` | off | Treat `<pack-id>` as a local directory path instead of fetching |
| `--platform <id>` | `claude-code` | Which platform variant to install |
| `--dry-run` | off | Print what would happen; don't write files |
| `--force` | off | Overwrite conflicting files without prompting |
| `--repo <owner/repo>` | `skill-market/skill-market` | GitHub repo to fetch packs from |
| `--ref <branch>` | `main` | Branch/tag/commit to fetch |
| `--no-telemetry` | off | Disable anonymous install reporting for this invocation |

## Telemetry

On first run the CLI asks for opt-in to anonymous install reporting. If enabled, the data sent is: pack ID, platform, install success/fail, and coarse error class.

Telemetry never includes local file paths, prompts, source code, project contents, environment variables, user names, email addresses, or API keys. Telemetry failure never blocks install.

Override per-invocation with `--no-telemetry`. Edit `~/.skill-market/config.json` to change the saved preference, or delete the file to be asked again.

### Feedback (`skillmarket feedback <pack-id>`)

User-initiated and transparent: it shows the exact event and asks before sending. It carries your answers — whether the pack worked, how often you've used it (`once` / `few` / `regular`), and an optional note you type — plus the pack ID (and version/platform if it can read the local install log). Run non-interactively with `--worked`/`--didnt-work`, `--used <once|few|regular>`, `--note "…"`, and `--yes`; `--no-telemetry` prints the event without sending. The `used` answer is the one install telemetry can't capture: whether a pack earned a second use.

## Configuration

`~/.skill-market/config.json` stores user preferences:

```json
{
  "telemetry": true,
  "repo": "skill-market/skill-market",
  "ref": "main"
}
```

## Development

```bash
cd cli
npm install
node bin/skill-market.js install ../packs/code-review-assistant --local ~/test-project
```

## License

Apache-2.0
