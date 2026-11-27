// main.ts — the entrypoint. One job: hand the site in.
// It copies app/ and screenshots/ from this repository into the output
// directory and writes /output/dossier.json with buildDossier from the
// kit's vendor copy. Node stdlib only.
//
// The output directory is a mount point in the grader sandbox, so this
// program never removes it: it only creates it (mkdirSync, recursive)
// and clears the entries inside it, one by one, before copying fresh.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// The gate's caps for this competition: dossier at most 1.5 MiB,
// at most 4 screenshots of at most 256 KiB each, app/ at most
// 993 entries and 16 MiB, paths at most 1000 bytes.
const CAPS = {
  text_max_bytes: 1572864,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
  app_path_max_bytes: 1000
};

mkdirSync(outDir, { recursive: true });

// Pre-flight: fail fast with a plain message instead of handing in
// a broken entry.
if (!existsSync(join(repoRoot, 'app', 'index.html'))) {
  throw new Error('app/index.html is missing: nothing to hand in');
}
const shotDir = join(repoRoot, 'screenshots');
const shotNames = readdirSync(shotDir)
  .filter(function (n) { return !n.startsWith('.'); })
  .sort();
if (shotNames.length < 3 || shotNames.length > 4) {
  throw new Error(`screenshots/ holds ${shotNames.length} images, need 3 or 4`);
}
for (const name of shotNames) {
  const shotPath = join(shotDir, name);
  if (!statSync(shotPath).isFile()) {
    throw new Error(`screenshots/${name} is not a regular file`);
  }
  const size = statSync(shotPath).size;
  if (size === 0) {
    throw new Error(`screenshots/${name} is empty`);
  }
  if (size > CAPS.screenshots.max_bytes) {
    throw new Error(`screenshots/${name} is ${size} bytes, over the ${CAPS.screenshots.max_bytes} cap`);
  }
}

// Pre-flight: app/ must fit the gate's caps too — at most 993 entries,
// 16 MiB in all, every path at most 1000 bytes.
let appEntries = 0;
let appBytes = 0;
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    appEntries += 1;
    if (Buffer.byteLength(p, 'utf8') > CAPS.app_path_max_bytes) {
      throw new Error(`app path over ${CAPS.app_path_max_bytes} bytes: ${p}`);
    }
    if (st.isDirectory()) {
      walk(p);
    } else {
      appBytes += st.size;
    }
  }
})(join(repoRoot, 'app'));
if (appEntries > CAPS.app_max_files) {
  throw new Error(`app/ holds ${appEntries} entries, over the ${CAPS.app_max_files} cap`);
}
if (appBytes > CAPS.app_max_bytes) {
  throw new Error(`app/ is ${appBytes} bytes, over the ${CAPS.app_max_bytes} cap`);
}

// Clear stale entries inside the output directory, one at a time.
// The directory itself is never removed.
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}

cpSync(join(repoRoot, 'app'), join(outDir, 'app'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outDir, CAPS);
writeFileSync(join(outDir, 'dossier.json'), dossier);

// Report what was handed in, and refuse a dossier past the gate cap
// instead of leaving a bad one on disk.
if (dossier.length > CAPS.text_max_bytes) {
  throw new Error(`dossier.json is ${dossier.length} bytes, over the ${CAPS.text_max_bytes} cap`);
}
const appFiles = readdirSync(join(outDir, 'app')).length;
const shots = readdirSync(join(outDir, 'screenshots')).length;
console.log(`handed in ${appFiles} app files and ${shots} screenshots to ${outDir} (dossier ${dossier.length} bytes)`);
