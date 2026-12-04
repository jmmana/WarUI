#!/usr/bin/env node
// Sums public download counts (npm + NuGet + PyPI) into a shields.io endpoint JSON.
// No token needed. Any source that fails is skipped; the script never fails the build.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const NPM = ['warui', 'warui-core', 'warui-react', 'warui-angular', 'warui-vue', 'warui-themes'].map((n) => `@warlockcode/${n}`);
const out = resolve(dirname(fileURLToPath(import.meta.url)), '../apps/docs/public/assets/total-downloads.json');

async function json(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(15000), headers: { 'user-agent': 'warui-total-downloads' } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

const sources = {
  npm: async () => {
    let sum = 0;
    for (const p of NPM) {
      try { sum += (await json(`https://api.npmjs.org/downloads/point/last-year/${p}`)).downloads ?? 0; }
      catch (e) { console.warn(`npm ${p} skipped: ${e.message}`); }
    }
    return sum;
  },
  nuget: async () => {
    const d = await json('https://azuresearch-usnc.nuget.org/query?q=packageid:WarUI.Blazor&take=1');
    return d.data?.[0]?.totalDownloads ?? 0;
  },
  pypi: async () => {
    // pypistats (public, no key): daily totals for roughly the last 180 days, mirrors excluded.
    const d = await json('https://pypistats.org/api/packages/warui/overall?mirrors=false');
    return (d.data ?? []).reduce((a, r) => a + (r.downloads ?? 0), 0);
  },
};

let total = 0;
for (const [name, fn] of Object.entries(sources)) {
  try { const n = Number(await fn()) || 0; console.log(`${name}: ${n}`); total += n; }
  catch (e) { console.warn(`${name} skipped: ${e.message}`); }
}

const message = total >= 1e6 ? `${(total / 1e6).toFixed(1)}M total` : total >= 1000 ? `${(total / 1000).toFixed(1)}k total` : `${total} total`;
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ schemaVersion: 1, label: 'downloads', message, color: 'blue' }) + '\n');
console.log(`wrote ${out}: ${message}`);
