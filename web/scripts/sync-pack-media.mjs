// Copies packs/<id>/media/* into web/public/pack-media/<id>/* so Next.js can
// serve them as static assets. Pack media lives outside web/, so we sync it at
// build/dev time. Idempotent: the destination is rebuilt each run.
//
// Run automatically by `npm run dev` / `npm run build` (see package.json).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(__dirname, "..");
const packsRoot = path.resolve(webRoot, "..", "packs");
const dest = path.join(webRoot, "public", "pack-media");

const MEDIA_EXT = new Set([
  ".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg", ".mp4", ".webm", ".json",
]);

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else if (MEDIA_EXT.has(path.extname(entry.name).toLowerCase()))
      fs.copyFileSync(s, d);
  }
}

if (fs.existsSync(dest)) fs.rmSync(dest, { recursive: true, force: true });

let packs = 0;
let files = 0;
if (fs.existsSync(packsRoot)) {
  for (const id of fs.readdirSync(packsRoot)) {
    const mediaDir = path.join(packsRoot, id, "media");
    if (fs.existsSync(mediaDir) && fs.statSync(mediaDir).isDirectory()) {
      copyDir(mediaDir, path.join(dest, id));
      packs += 1;
      files += fs
        .readdirSync(mediaDir)
        .filter((f) => MEDIA_EXT.has(path.extname(f).toLowerCase())).length;
    }
  }
}
console.log(
  `[sync-pack-media] ${files} file(s) for ${packs} pack(s) -> web/public/pack-media/`,
);
