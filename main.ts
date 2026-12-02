// Sari's Kebun — the hand-in program: copy the game and its screenshots
// into the output directory and write the dossier the judge reads.
// Written fresh for this entry; the kit's starter does the same job.
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const DOSSIER_CAPS = {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function mirrorFolder(name) {
  const from = join(here, name);
  const to = join(outDir, name);
  if (existsSync(from)) {
    cpSync(from, to, { recursive: true });
  } else {
    mkdirSync(to, { recursive: true });
  }
}

mkdirSync(outDir, { recursive: true });
mirrorFolder("game");
mirrorFolder("screenshots");

const dossier = buildDossier(outDir, DOSSIER_CAPS);
writeFileSync(join(outDir, "dossier.json"), dossier);
console.log(`dossier written: ${dossier.length} bytes -> ${join(outDir, "dossier.json")}`);
