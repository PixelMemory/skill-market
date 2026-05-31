import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";
import Ajv from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { UserError } from "./util.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCHEMA_PATH = path.join(__dirname, "manifest.schema.json");

let validatorCache = null;
function getValidator() {
  if (validatorCache) return validatorCache;
  const schema = JSON.parse(fs.readFileSync(SCHEMA_PATH, "utf8"));
  const ajv = new Ajv({ allErrors: true, strict: false });
  addFormats(ajv);
  validatorCache = ajv.compile(schema);
  return validatorCache;
}

export function loadManifest(packDir) {
  const manifestPath = path.join(packDir, "pack.yaml");
  if (!fs.existsSync(manifestPath)) {
    throw new UserError(`No pack.yaml at ${manifestPath}`, { exitCode: 2 });
  }
  const raw = fs.readFileSync(manifestPath, "utf8");
  let parsed;
  try {
    parsed = parseYaml(raw);
  } catch (e) {
    throw new UserError(`pack.yaml failed to parse: ${e.message}`, { exitCode: 2 });
  }
  if (!parsed || typeof parsed !== "object") {
    throw new UserError(`pack.yaml is empty or not a YAML object`, { exitCode: 2 });
  }
  return parsed;
}

export function validateManifest(manifest) {
  const validate = getValidator();
  const valid = validate(manifest);
  if (valid) return { valid: true, errors: [] };
  const errors = (validate.errors ?? []).map((e) => {
    const loc = e.instancePath || "(root)";
    return `${loc}: ${e.message}`;
  });
  return { valid: false, errors };
}

export function getInstallBlock(manifest, platform) {
  const block = manifest?.install?.[platform];
  if (!block) {
    const available = Object.keys(manifest?.install ?? {});
    throw new UserError(
      `pack.yaml has no install.${platform} block. Available: ${available.join(", ") || "(none)"}`,
      { exitCode: 2 },
    );
  }
  return block;
}
