// Cloudflare Pages reads dist/_redirects; Astro does not emit underscore routes, so the endpoint
// src/pages/redirects-cf.txt.ts writes it under another name and this step renames it.
// The same file lists every feature page with two addresses. Astro renders the old id one only
// (see [component]/[feature].astro); it is copied here to the numbered one, so both answer in full.
import {
  constants,
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/** `_redirects` text -> the files to copy, relative to dist (`base` is not part of a dist path). */
export function planCopies(redirects, base = '/') {
  const root = `${base.replace(/\/+$/, '')}/`;
  const toFile = (address) => {
    if (!address?.startsWith(root))
      throw new Error(`Address outside of ${root}: ${address}`);
    return `${address.slice(root.length)}index.html`;
  };
  const targets = new Set();
  return redirects
    .split('\n')
    .filter(Boolean)
    .map((line) => {
      const [source, target] = line.split(' ');
      const copy = { from: toFile(source), to: toFile(target) };
      if (targets.has(copy.to))
        throw new Error(`Two pages want the same address: ${target}`);
      targets.add(copy.to);
      return copy;
    });
}

/** Copies each page, failing on a missing source or a target that is already there. */
export function copyPages(dist, copies) {
  for (const { from, to } of copies) {
    mkdirSync(dirname(join(dist, to)), { recursive: true });
    copyFileSync(join(dist, from), join(dist, to), constants.COPYFILE_EXCL);
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  const dist = fileURLToPath(new URL('../dist/', import.meta.url));
  const redirects = join(dist, '_redirects');
  const raw = join(dist, 'redirects-cf.txt');
  if (existsSync(raw)) renameSync(raw, redirects);
  const copies = planCopies(
    readFileSync(redirects, 'utf8'),
    process.env.DOCS_BASE,
  );
  copyPages(dist, copies);
  console.log(`write-redirects: copied ${copies.length} pages`);
}
