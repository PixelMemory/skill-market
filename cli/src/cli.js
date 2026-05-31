import { install } from "./install.js";
import { validate } from "./validate.js";
import { list } from "./list.js";
import { evalCmd } from "./eval.js";
import { feedback } from "./feedback.js";
import { err, info, UserError } from "./util.js";

const HELP = `\
skillmarket — CLI for installing Skill Market agent skill packs.

Usage:
  skillmarket install <pack-id|pack-dir> [target] [options]
  skillmarket validate <pack-dir> [--strict]
  skillmarket eval <pack-dir> [--strict]
  skillmarket feedback <pack-id> [options]
  skillmarket list [options]

Install options:
  --local                Treat the first argument as a local pack directory
  --platform <id>        Platform variant to install (default: claude-code)
  --dry-run              Print what would happen; don't write files
  --force                Overwrite conflicting files without prompting
  --no-telemetry         Don't send anonymous install telemetry for this invocation
  --repo <owner/repo>    GitHub repo to fetch from (default: skill-market/skill-market)
  --ref <branch>         Branch/tag/commit to fetch (default: main)

Feedback options:
  --used <once|few|regular>  How often you've used the pack (the retention signal)
  --worked / --didnt-work    Whether the pack did its job (skips the prompt)
  --note "<text>"            A short free-text note (optional)
  --yes, -y                  Send without the final confirmation prompt
  --no-telemetry             Build and print the event but DON'T send it

General:
  -h, --help             Show this help

Telemetry:
  Install telemetry is opt-in. If enabled, the CLI sends pack ID, platform,
  success/failure, and coarse error class only; no paths, prompts, code, or PII.
  The feedback command is user-initiated: it shows the exact event and asks
  first, carrying only your answers (worked, usage frequency, note) + pack id.

Examples:
  skillmarket install code-review-assistant ~/my-project
  skillmarket install ./packs/meeting-notes-processor --local ~/my-project
  skillmarket validate ./packs/ml-research-assistant --strict
  skillmarket eval ./packs/changelog-writer
  skillmarket feedback code-review-assistant
  skillmarket list
`;

export async function main(argv) {
  const args = parseArgs(argv);

  if (args.help || args.command == null) {
    console.log(HELP);
    return;
  }

  try {
    if (args.command === "install") {
      if (!args.positional[0]) {
        throw new UserError("install requires a pack id or pack directory.");
      }
      await install({
        packIdOrDir: args.positional[0],
        target: args.positional[1] ?? ".",
        local: args.local,
        platform: args.platform,
        dryRun: args.dryRun,
        force: args.force,
        noTelemetry: args.noTelemetry,
        repo: args.repo,
        ref: args.ref,
      });
    } else if (args.command === "validate") {
      if (!args.positional[0]) {
        throw new UserError("validate requires a pack directory.");
      }
      const code = await validate({
        packDir: args.positional[0],
        strict: args.strict,
      });
      if (code !== 0) process.exit(code);
    } else if (args.command === "list") {
      await list({ repo: args.repo, ref: args.ref });
    } else if (args.command === "feedback") {
      if (!args.positional[0]) {
        throw new UserError("feedback requires a pack id.");
      }
      await feedback({
        pack: args.positional[0],
        target: args.positional[1] ?? ".",
        used: args.used,
        worked: args.worked,
        note: args.note,
        platform: args.platform,
        yes: args.yes,
        noTelemetry: args.noTelemetry,
      });
    } else if (args.command === "eval") {
      if (!args.positional[0]) {
        throw new UserError("eval requires a pack directory.");
      }
      const code = await evalCmd({
        packDir: args.positional[0],
        strict: args.strict,
      });
      if (code !== 0) process.exit(code);
    } else {
      throw new UserError(`Unknown command: ${args.command}\n\n${HELP}`);
    }
  } catch (e) {
    if (e instanceof UserError) {
      err(e.message);
      process.exit(e.exitCode);
    }
    throw e;
  }
}

export function parseArgs(argv) {
  const out = {
    command: null,
    positional: [],
    local: false,
    platform: "claude-code",
    dryRun: false,
    force: false,
    noTelemetry: false,
    strict: false,
    repo: undefined,
    ref: undefined,
    used: undefined,
    note: undefined,
    worked: undefined,
    yes: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    switch (a) {
      case "-h":
      case "--help":
        out.help = true;
        break;
      case "--local":
        out.local = true;
        break;
      case "--dry-run":
        out.dryRun = true;
        break;
      case "--force":
        out.force = true;
        break;
      case "--no-telemetry":
        out.noTelemetry = true;
        break;
      case "--strict":
        out.strict = true;
        break;
      case "--worked":
        out.worked = true;
        break;
      case "--didnt-work":
        out.worked = false;
        break;
      case "-y":
      case "--yes":
        out.yes = true;
        break;
      case "--used":
        out.used = readOptionValue(argv, i, "--used");
        i++;
        break;
      case "--note":
        out.note = readOptionValue(argv, i, "--note");
        i++;
        break;
      case "--platform":
        out.platform = readOptionValue(argv, i, "--platform");
        i++;
        break;
      case "--repo":
        out.repo = readOptionValue(argv, i, "--repo");
        i++;
        break;
      case "--ref":
        out.ref = readOptionValue(argv, i, "--ref");
        i++;
        break;
      default:
        if (a.startsWith("--")) {
          throw new UserError(`Unknown option: ${a}`);
        }
        if (!out.command) {
          out.command = a;
        } else {
          out.positional.push(a);
        }
    }
  }

  return out;
}

function readOptionValue(argv, index, option) {
  const value = argv[index + 1];
  if (!value || value.startsWith("-")) {
    throw new UserError(`${option} requires an argument.`);
  }
  return value;
}
