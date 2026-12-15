// ONE MINUTE LATER — hand-in program (Node 22, standard library only).
// Copies game/ and screenshots/ beside this file into the output directory
// (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere) and writes
// dossier.json with the vendored make.fun library, byte for byte as the
// scorer rebuilds it. Both grader runs must write identical bytes, so this
// program reads nothing from the clock, the network or randomness.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's own caps: only text_max_bytes shapes the dossier bytes; the
// rest make this program refuse exactly what the scorer would refuse.
const gateCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntryTree(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  if (existsSync(join(repoRoot, 'screenshots'))) {
    cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
  }
}

function writeJudgeDossier(): void {
  const dossier = buildDossier(outputDir, gateCaps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
}

copyEntryTree();
writeJudgeDossier();
// One line for the maker's local run; the grader ignores program output.
console.log('ONE MINUTE LATER: 24 scenes, 258 changes — game/, screenshots/ and dossier.json written to ' + outputDir);
