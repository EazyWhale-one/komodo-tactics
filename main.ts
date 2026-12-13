// Komodo Tactics — Rimba Rumble hand-in (Node 22, stdlib only).
// Stages the static game plus its screenshots into the grader output
// folder, then asks the vendored make.fun library for dossier.json.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError } from "./vendor/makefun-game.ts";
import type { DossierCaps } from "./vendor/makefun-game.ts";

const rootDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const caps: DossierCaps = {
  screenshots: { max: 4, max_bytes: 262144 },
  text_max_bytes: 163840,
};

function stageFolder(name: string): void {
  const source = join(rootDir, name);
  if (existsSync(source)) {
    cpSync(source, join(outputDir, name), { recursive: true });
  }
}

mkdirSync(outputDir, { recursive: true });
stageFolder("game");
mkdirSync(join(outputDir, "screenshots"), { recursive: true });
stageFolder("screenshots");

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, "dossier.json"), dossier);
  console.log(`Komodo Tactics dossier ready: ${dossier.length} bytes`);
} catch (error) {
  if (error instanceof DossierError) {
    console.error(`dossier refused: ${error.message}`);
    process.exitCode = 1;
  } else {
    throw error;
  }
}
