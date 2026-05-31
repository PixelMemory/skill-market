import { listAvailablePacks } from "./fetch.js";
import { loadConfig } from "./config.js";
import { info, ok, dim } from "./util.js";

export async function list(args) {
  const cfg = loadConfig();
  const repo = args.repo ?? cfg.repo;
  const ref = args.ref ?? cfg.ref;

  info(`Available packs in ${repo}@${ref}:`);
  const packs = await listAvailablePacks({ repo, ref });
  if (packs.length === 0) {
    dim("  (none found)");
    return 0;
  }
  for (const p of packs) ok(p);
  console.log();
  dim(`Install with: skillmarket install <pack-id> [target]`);
  return 0;
}
