// Cloudflare Pages accepts at most 20,000 files per deployment. Every feature has two identical pages
// (the old id URL and the numbered URL), so for deployments only the numbered one is kept: internal
// links are rewritten, and 404.html sends old bookmarks to the new address.
import {
  existsSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { oversized, report } from './check-dist-size.mjs';
import { shell } from './shell-dist.mjs';

const LIMIT = 20000;
const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)],
  );

export function compact(dist) {
  const redirects = join(dist, '_redirects');
  const map = {};
  for (const line of readFileSync(redirects, 'utf8').split('\n')) {
    const [from, to] = line.split(' ');
    if (to && existsSync(join(dist, to, 'index.html'))) map[from] = to;
  }
  for (const from of Object.keys(map))
    rmSync(join(dist, from), { recursive: true, force: true });
  for (const file of walk(dist)) {
    if (!/\.(html|json|js|xml)$/.test(file)) continue;
    const before = readFileSync(file, 'utf8');
    const after = before.replace(
      /\/components\/[a-z0-9-]+\/[A-Za-z0-9-]+\//g,
      (path) => map[path] ?? path,
    );
    if (after !== before) writeFileSync(file, after);
  }
  // Cloudflare caps _redirects at 2,000 rules, so old addresses are resolved by the 404 page.
  rmSync(redirects);
  writeFileSync(join(dist, 'legacy-urls.json'), JSON.stringify(map));
  writeFileSync(
    join(dist, '404.html'),
    `<!doctype html><meta charset="utf-8"><title>Page not found | WarUI</title><p>Page not found. <a href="/components/">Components</a></p><script>
fetch('/legacy-urls.json').then((r) => r.json()).then((m) => {
  const p = location.pathname.replace(/\\/?$/, '/');
  if (Object.hasOwn(m, p)) location.replace(m[p] + location.search + location.hash);
});
</script>`,
  );
  const { packed } = shell(dist);
  return { removed: Object.keys(map).length, packed, files: walk(dist).length };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  const result = compact(fileURLToPath(new URL('../dist/', import.meta.url)));
  console.log(
    `compact-dist: removed ${result.removed} pages, packed ${result.packed} into shards, ${result.files} files`,
  );
  if (result.files > LIMIT) {
    console.error(`compact-dist: ${result.files} files exceeds ${LIMIT}`);
    process.exit(1);
  }
  // Packing creates the shard files, so the size limit is checked again here.
  const dist = fileURLToPath(new URL('../dist/', import.meta.url));
  if (!report(oversized(dist))) process.exit(1);
}
