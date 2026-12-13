// Cloudflare Pages accepts at most 20,000 files per deployment, and every feature has its own page.
// For deployments the feature pages are packed into shard files (a JSON map of address -> page html) and
// one shared shell page loads the right shard on demand. A single rewrite rule in _redirects serves the shell
// for every feature address, so the URLs stay the same and old bookmarks still resolve through legacy-urls.json.
import { readFileSync, readdirSync, rmSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const TARGET_BYTES = 1_500_000;

export const shardOf = (key, count) => {
  let hash = 5381;
  for (let i = 0; i < key.length; i += 1) hash = (Math.imul(hash, 33) + key.charCodeAt(i)) >>> 0;
  return hash % count;
};

export function shell(dist) {
  const components = join(dist, 'components');
  const manifest = {};
  let packed = 0;
  for (const entry of readdirSync(components, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const pages = [];
    let bytes = 0;
    for (const sub of readdirSync(join(components, entry.name), { withFileTypes: true })) {
      const file = join(components, entry.name, sub.name, 'index.html');
      if (!sub.isDirectory() || !existsSync(file)) continue;
      const html = readFileSync(file, 'utf8');
      if (!html.includes('data-feature-id=')) continue;
      pages.push([sub.name, html]);
      bytes += html.length;
    }
    if (pages.length === 0) continue;
    const count = Math.max(1, Math.ceil(bytes / TARGET_BYTES));
    const shards = Array.from({ length: count }, () => ({}));
    for (const [key, html] of pages) shards[shardOf(key, count)][key] = html;
    mkdirSync(join(dist, 'shards', entry.name), { recursive: true });
    shards.forEach((shard, index) => writeFileSync(join(dist, 'shards', entry.name, `${index}.json`), JSON.stringify(shard)));
    for (const [key] of pages) rmSync(join(components, entry.name, key), { recursive: true, force: true });
    manifest[entry.name] = count;
    packed += pages.length;
  }
  writeFileSync(join(dist, 'shards', 'manifest.json'), JSON.stringify(manifest));
  mkdirSync(join(dist, 'shell'), { recursive: true });
  writeFileSync(join(dist, 'shell', 'index.html'), SHELL);
  // Rewrites (status 200) keep the address; the destination does not match the source pattern, so no loop.
  writeFileSync(
    join(dist, '_redirects'),
    '/components/:component/:feature /shell/ 200\n/components/:component/:feature/ /shell/ 200\n',
  );
  return { packed };
}

const SHELL = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>WarUI</title></head><body><p id="shell-status" role="status">Loading…</p><script>
(async () => {
  const status = document.getElementById('shell-status');
  const fail = (text) => { status.textContent = text; };
  const params = new URLSearchParams(location.search);
  const parts = (params.get('page') || location.pathname).split('/').filter(Boolean);
  const [, component, feature] = parts;
  if (parts[0] !== 'components' || !feature) return fail('Page not found.');
  const key = decodeURIComponent(feature);
  const hash = (text) => { let h = 5381; for (let i = 0; i < text.length; i += 1) h = (Math.imul(h, 33) + text.charCodeAt(i)) >>> 0; return h; };
  try {
    const manifest = await (await fetch('/shards/manifest.json')).json();
    const count = manifest[component];
    if (count) {
      const shard = await (await fetch('/shards/' + component + '/' + (hash(key) % count) + '.json')).json();
      if (shard[key]) { document.open(); document.write(shard[key]); document.close(); return; }
    }
    const legacy = await (await fetch('/legacy-urls.json')).json();
    const path = '/components/' + component + '/' + key + '/';
    if (Object.hasOwn(legacy, path)) { location.replace(legacy[path] + location.search + location.hash); return; }
  } catch {}
  fail('Page not found.');
})();
</script></body></html>`;
