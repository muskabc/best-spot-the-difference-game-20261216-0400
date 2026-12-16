// main.ts — Mirrorvale entry program (Node 22, standard library only).
// Copies game/ and screenshots/ into the output directory (MAKEFUN_OUTPUT_DIR
// or /output) and writes dossier.json with the vendored makefun-game library.
// The output directory itself is never deleted — only its contents are
// refreshed — and everything written is world-readable (0644 / 0755), because
// the scorer may run as a different user than the one that built the entry.

import {
  chmodSync, copyFileSync, existsSync, mkdirSync, readdirSync,
  rmSync, statSync, writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

function ensureDir(dir: string): void {
  mkdirSync(dir, { recursive: true });
  try { chmodSync(dir, 0o755); } catch { /* best effort: scorer may own it */ }
}

function clearContents(dir: string): void {
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
}

function copyTree(src: string, dst: string): number {
  ensureDir(dst);
  let files = 0;
  for (const entry of readdirSync(src, { withFileTypes: true })) {
    const from = join(src, entry.name);
    const to = join(dst, entry.name);
    if (entry.isDirectory()) {
      files += copyTree(from, to);
    } else if (entry.isFile()) {
      copyFileSync(from, to);
      chmodSync(to, 0o644);
      files += 1;
    }
  }
  return files;
}

function main(): void {
  for (const part of ['game', 'screenshots']) {
    const src = join(repoRoot, part);
    if (!existsSync(src) || !statSync(src).isDirectory()) {
      throw new Error(`missing ${part}/ directory next to main.ts`);
    }
  }
  ensureDir(outDir);
  clearContents(outDir);

  const gameFiles = copyTree(join(repoRoot, 'game'), join(outDir, 'game'));
  const shotFiles = copyTree(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'));

  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  const dossierPath = join(outDir, 'dossier.json');
  writeFileSync(dossierPath, dossier);
  chmodSync(dossierPath, 0o644);

  console.log(`Mirrorvale entry written to ${outDir}`);
  console.log(`  game/        ${gameFiles} files`);
  console.log(`  screenshots/ ${shotFiles} files`);
  console.log(`  dossier.json ${dossier.length} bytes`);
}

main();
