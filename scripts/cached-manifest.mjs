// Runs `cem analyze` only when its inputs changed; otherwise reuses the saved manifest.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const CACHE_DIR = join(ROOT, '.cache', 'manifest');
const OUTPUT = join(ROOT, 'dist', 'custom-elements.json');
const INPUT_FILES = ['custom-elements-manifest.config.js', 'manifest-internal-classes.js', 'package.json', '../../pnpm-lock.yaml'];

/** Lists the source files the analyzer reads, in a stable order. */
function listSourceFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return entry.name === '__fixtures__' ? [] : listSourceFiles(path);
    return entry.name.endsWith('.ts') && !entry.name.endsWith('.test.ts') ? [path] : [];
  }).sort();
}

/** Hashes every input of the analyzer by content. */
function hashInputs() {
  const hash = createHash('sha256');
  for (const file of [...INPUT_FILES.map((name) => join(ROOT, name)), ...listSourceFiles(join(ROOT, 'src'))]) {
    hash.update(relative(ROOT, file)).update(readFileSync(file));
  }
  return hash.digest('hex');
}

const cached = join(CACHE_DIR, `${hashInputs()}.json`);
mkdirSync(join(ROOT, 'dist'), { recursive: true });
if (existsSync(cached)) {
  copyFileSync(cached, OUTPUT);
  console.log(`manifest: reused ${relative(ROOT, cached)}`);
} else {
  execFileSync('pnpm', ['exec', 'cem', 'analyze'], { stdio: 'inherit' });
  mkdirSync(CACHE_DIR, { recursive: true });
  copyFileSync(OUTPUT, cached);
}
