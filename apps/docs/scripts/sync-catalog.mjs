// Regenerates src/data/catalog.json (component catalog) and src/data/wargrid.json (WarGrid feature specs)
// from docs/planning/component-catalog.md and the WarGrid area issues #177-#211.
// Usage: GITHUB_TOKEN=... node apps/docs/scripts/sync-catalog.mjs   (the token only raises the rate limit)
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../../../', import.meta.url);
const out = new URL('../src/data/', import.meta.url);
const repo = 'jmmana/warui';
const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'warui-docs-sync' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

const md = readFileSync(fileURLToPath(new URL('docs/planning/component-catalog.md', root)), 'utf8');
const families = [...md.matchAll(/^\| (M\d\d) \| ([^|]+) \| (\d+) \|/gm)]
  .filter((m) => m[1] !== 'M00')
  .map((m) => ({ id: m[1], name: m[2].trim(), count: Number(m[3]) }));
const components = [...md.matchAll(/^\| (EPIC-CMP-\d+) \| (\w+) \| (M\d\d) \| ([^|]+) \|/gm)].map((m) => ({
  id: m[1], name: m[2], family: m[3], epic: m[4].trim() === 'Pending' ? null : Number(m[4].trim().replace('#', '')),
}));
writeFileSync(new URL('catalog.json', out), JSON.stringify({ families, components }, null, 1) + '\n');

const head = /^### (GRID-([A-Z0-9-]+?)-F(\d+)) — (.+?)(?:\s+`(P\d)`)?(?:\s+`([\w-]+)`)?\s*$/gm;
const field = (spec, label) => spec.match(new RegExp(`^\\*\\*${label}:\\*\\*\\s*(.+)$`, 'm'))?.[1].trim() ?? '';
const clip = (text, n) => (text.length > n ? `${text.slice(0, n - 1).trimEnd()}…` : text);
const areas = new Map();
const features = [];
for (let n = 177; n <= 211; n++) {
  const res = await fetch(`https://api.github.com/repos/${repo}/issues/${n}`, { headers });
  if (!res.ok) throw new Error(`issue #${n}: HTTP ${res.status}`);
  const { title, body } = await res.json();
  const m = title.match(/\[WGRID-(A\d+)\]\s*(.+)/);
  const code = m ? m[1] : 'UG';
  const areaTitle = (m ? m[2] : title.replace(/^\[[^\]]+\]\s*/, '')).replace(/\s*\(part \d\/\d\)/, '');
  if (!areas.has(code)) areas.set(code, { code, title: areaTitle, issues: [] });
  areas.get(code).issues.push(n);
  const heads = [...body.matchAll(head)];
  heads.forEach((h, i) => {
    const spec = body.slice(h.index, i + 1 < heads.length ? heads[i + 1].index : body.length).replace(/\n-{3,}\s*$/, '');
    const live = field(spec, 'Live example');
    const lm = live.match(/^(.*?)\s*— controls:\s*(.*?)\s*— expected:\s*(.*)$/);
    const criteria = [...(spec.split('**Tasks**')[0] ?? '').matchAll(/^- \[[ x]\] (.+)$/gm)].map((c) => clip(c[1], 220)).slice(0, 8);
    const deps = spec.match(/^Depends on:\s*(.+)$/m)?.[1].match(/GRID-[A-Z0-9-]+?-F\d+/g) ?? [];
    features.push({
      id: h[1], area: /^A\d+$/.test(h[2]) ? h[2] : 'UG', issue: n, title: h[4].trim(), priority: h[5] ?? 'P9', scope: h[6] ?? '',
      summary: clip(spec.split('\n')[1]?.trim() ?? '', 420), scenario: clip(field(spec, 'Scenario'), 360),
      api: [...field(spec, 'API surface').matchAll(/`([^`]+)`/g)].map((a) => a[1]).slice(0, 14),
      liveExample: clip(lm ? lm[1] : live, 320), expected: clip(lm ? lm[3] : '', 480), criteria, deps,
    });
  });
}
features.sort((a, b) => a.issue - b.issue || Number(a.id.match(/F(\d+)$/)[1]) - Number(b.id.match(/F(\d+)$/)[1]));
writeFileSync(new URL('wargrid.json', out), JSON.stringify({ areas: [...areas.values()], features }) + '\n');
console.log(`${families.length} families, ${components.length} components, ${areas.size} areas, ${features.length} features`);
