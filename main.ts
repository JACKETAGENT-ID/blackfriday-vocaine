// Playbook — a Black Friday deal finder for the black-friday-deal-finder-01
// bounty (Node 22, standard library only). The site is this directory's
// app/ folder: plain static files a browser opens at app/index.html (ES
// modules, CSS, no build step, no network), its 46 deals held in its own
// files, each checked at its store on 27 Nov 2026. This program hands it
// in: it copies app/ and screenshots/ from beside this file to /output and
// writes /output/dossier.json, the summary of the entry (its screenshots,
// the first load's files and bytes, and its source), with the vendored
// make.fun library. Leave vendor/makefun-frontend.ts as it is:
// the scorer requires dossier.json to be byte for byte what its own copy
// writes.
//
// Serve it locally with any static server rooted at app/, then open
// index.html. Outside the grader's container, MAKEFUN_OUTPUT_DIR stands
// in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Fail fast, with a plain message, when the screenshots do not meet the
// gate's own limits (3 to 4 images, each at most 256 KiB, names of letters,
// digits and . _ - only), instead of letting the dossier builder throw a
// less direct error halfway through the hand-in.
const shotsDir = join(here, 'screenshots');
const shots = existsSync(shotsDir) ? readdirSync(shotsDir).filter((name) => !name.startsWith('.')) : [];
if (shots.length < 3 || shots.length > 4) {
  throw new Error(`main.ts: screenshots/ must hold 3 or 4 images, found ${shots.length}`);
}
for (const name of shots) {
  if (!/^[A-Za-z0-9._-]+$/.test(name) || name.startsWith('-')) {
    throw new Error(`main.ts: screenshot name ${JSON.stringify(name)} is not allowed by the gate`);
  }
  const size = statSync(join(shotsDir, name)).size;
  if (size > 262144) throw new Error(`main.ts: screenshot ${name} is ${size} bytes, over the 256 KiB cap`);
}

mkdirSync(out, { recursive: true });

// Clear anything a previous run left behind, so a re-run into a reused
// output directory can never hand in a stale file the repository no
// longer holds.
for (const stale of ['app', 'screenshots', 'dossier.json']) {
  rmSync(join(out, stale), { recursive: true, force: true });
}
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes
// the bytes; the others refuse an entry the scorer would refuse (more than
// 4 screenshots or one over 256 KiB; more than 993 files and directories
// in app/ or 16 MiB of app files: app/ counts beside /output's own
// 1000-entry cap, its screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
