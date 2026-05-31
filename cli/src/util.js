import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

const isTTY = stdout.isTTY;

const ansi = {
  bold: isTTY ? "\x1b[1m" : "",
  dim: isTTY ? "\x1b[2m" : "",
  green: isTTY ? "\x1b[32m" : "",
  yellow: isTTY ? "\x1b[33m" : "",
  red: isTTY ? "\x1b[31m" : "",
  cyan: isTTY ? "\x1b[36m" : "",
  reset: isTTY ? "\x1b[0m" : "",
};

// Human-facing chrome goes to stderr; stdout is reserved for machine-readable
// output. This also keeps decorated glyphs (✓, ==>) out of the TAP stream when
// these modules are exercised under `node --test`.
export function info(msg) {
  console.error(`${ansi.bold}==>${ansi.reset} ${msg}`);
}
export function ok(msg) {
  console.error(`  ${ansi.green}✓${ansi.reset} ${msg}`);
}
export function warn(msg) {
  console.error(`  ${ansi.yellow}!${ansi.reset} ${msg}`);
}
export function err(msg) {
  console.error(`${ansi.red}✗${ansi.reset} ${msg}`);
}
export function dim(msg) {
  console.error(`${ansi.dim}${msg}${ansi.reset}`);
}
// Plain chrome line (no glyph), also stderr. Use for spacing and free-form output.
export function line(msg = "") {
  console.error(msg);
}
export function bold(s) {
  return `${ansi.bold}${s}${ansi.reset}`;
}

export async function prompt(question, { defaultYes = false } = {}) {
  if (!stdin.isTTY) return defaultYes;
  const rl = createInterface({ input: stdin, output: stdout });
  const suffix = defaultYes ? " [Y/n] " : " [y/N] ";
  try {
    const answer = (await rl.question(question + suffix)).trim().toLowerCase();
    if (!answer) return defaultYes;
    return answer === "y" || answer === "yes";
  } finally {
    rl.close();
  }
}

/**
 * Free-text question. Returns the trimmed answer, or `fallback` if the input
 * is not a TTY (non-interactive) or the user just hits Enter.
 */
export async function ask(question, { fallback = "" } = {}) {
  if (!stdin.isTTY) return fallback;
  const rl = createInterface({ input: stdin, output: stdout });
  try {
    const answer = (await rl.question(question + " ")).trim();
    return answer || fallback;
  } finally {
    rl.close();
  }
}

/**
 * Single-choice question over a fixed set of {value,label} options. Re-asks
 * until a valid number is entered. Returns `fallback` when non-interactive.
 */
export async function choose(question, options, { fallback = null } = {}) {
  if (!stdin.isTTY) return fallback;
  const rl = createInterface({ input: stdin, output: stdout });
  try {
    line(question);
    options.forEach((o, i) => line(`  ${i + 1}. ${o.label}`));
    for (;;) {
      const raw = (await rl.question("Choose a number: ")).trim();
      const n = Number.parseInt(raw, 10);
      if (Number.isInteger(n) && n >= 1 && n <= options.length) {
        return options[n - 1].value;
      }
      line(`Please enter 1-${options.length}.`);
    }
  } finally {
    rl.close();
  }
}

export class UserError extends Error {
  constructor(msg, { exitCode = 1 } = {}) {
    super(msg);
    this.exitCode = exitCode;
  }
}
