// Step 2 of the function catalog: groups functions that do the same job in different places.
//
// Signals, strongest first:
//   1. purpose rules (purposes.mjs): reviewed by a person, they name the job and gather every way it is
//      written (different names, different code) by name, platform APIs and source tokens;
//   2. near-duplicate code: token-shingle Jaccard >= 0.6 (similar.mjs) pulls a function into the group of
//      a near copy, or forms a new group with it;
//   3. same name after normalization (names.mjs: `handleKeydown`, `onKeyDown`, `#handleKey` -> `keydown`),
//      except for names that mean nothing alone (render, updated, get...);
//   4. same API fingerprint: the same set of platform APIs, when that set is distinctive.
// A group must have copies in at least two places (component directories, base, core or shared).
import { nameKey, AMBIGUOUS } from './names.mjs';
import { getFunctionArea, proposeName, proposedPath } from './naming.mjs';
import { PURPOSES } from './purposes.mjs';

// Template and lifecycle names say where code runs, not what it does: `renderItem` of a list box and of a
// breadcrumb share nothing. They join groups only through purpose rules or near copies.
const STRUCTURAL_NAME = /^(render|draw|paint|template)(-|$)/;
const PROPAGATE_MIN_TOKENS = 40;
const PROPAGATE_MIN_SIMILARITY = 0.7;
const DISTINCTIVE_API = /(^|\|)(form|overlay|observe|clipboard|storage|selection|intl|media|fullscreen|canvas|file|net|crypto|worker|anim|svg|device|nav|pointer):/;

const median = (values) => {
  if (!values.length) return 0;
  const s = [...values].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
};

/** Picks the copy to keep: shared code of typical size first (not a big function that only contains the job), then documented, typical-size copies that cover the group's APIs. */
function chooseCanonical(members) {
  const tagCount = new Map();
  for (const m of members) for (const t of m.apis.split('|').filter(Boolean)) tagCount.set(t, (tagCount.get(t) ?? 0) + 1);
  const common = new Set([...tagCount].filter(([, n]) => n >= Math.max(2, members.length / 2)).map(([t]) => t));
  const mid = Math.max(1, median(members.map((m) => m.counted_bytes ?? m.bytes)));
  const score = (m) => (m.inline ? -1e7 : 0) + (m.scope !== 'component' && m.bytes >= mid / 2 && m.bytes <= mid * 3 ? 1e6 : 0) + (m.doc ? 1000 : 0) +
    m.apis.split('|').filter((t) => common.has(t)).length * 10 - Math.abs(Math.log((m.bytes || 1) / mid)) * 100 + (m.kind === 'function' ? 5 : 0);
  return [...members].sort((a, b) => score(b) - score(a) || a.bytes - b.bytes || (a.id < b.id ? -1 : 1))[0];
}

/** Most frequent JSDoc summary of the members, or ''. */
function commonDoc(members) {
  const counts = new Map();
  for (const m of members) if (m.doc && m.doc.length > 12) counts.set(m.doc, (counts.get(m.doc) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0]?.[0] ?? '';
}

export function buildGroups(functions, pairs) {
  const groupOf = new Array(functions.length).fill(null);
  const signalOf = new Array(functions.length).fill('');
  const keys = functions.map((fn) => nameKey(fn.name, fn.dir));

  // 1. purpose rules
  const ruleById = new Map(PURPOSES.map((r) => [r.id, r]));
  functions.forEach((fn, i) => {
    let source = null;
    const ctx = { key: keys[i], get src() { return (source ??= fn.ntoks.join(' ')); } };
    if (fn.kind === 'constructor' || fn.container) return;
    for (const rule of PURPOSES) if (rule.match(fn, ctx)) { groupOf[i] = `rule:${rule.id}`; signalOf[i] = 'purpose'; break; }
  });

  // 2a. near copies join the group of the copy they resemble (best match first)
  const neighbours = new Map();
  for (const [i, j, s] of pairs) {
    (neighbours.get(i) ?? neighbours.set(i, []).get(i)).push([j, s]);
    (neighbours.get(j) ?? neighbours.set(j, []).get(j)).push([i, s]);
  }
  for (let round = 0; round < 3; round++) {
    let changed = false;
    functions.forEach((fn, i) => {
      if (groupOf[i] || fn.kind === 'constructor' || fn.container) return;
      // tiny bodies (return [...this.x]) look alike whatever they do: they only join a reviewed group
      // through a close copy of real size
      if (fn.body_tokens < PROPAGATE_MIN_TOKENS) return;
      const best = (neighbours.get(i) ?? []).filter(([j, sim]) => groupOf[j] && sim >= PROPAGATE_MIN_SIMILARITY && functions[j].body_tokens >= PROPAGATE_MIN_TOKENS)
        .sort((a, b) => b[1] - a[1])[0];
      if (best) { groupOf[i] = groupOf[best[0]]; signalOf[i] = 'near-copy'; changed = true; }
    });
    if (!changed) break;
  }
  // 2b. near copies among the rest form their own groups
  const parent = functions.map((_, i) => i);
  const find = (x) => { while (parent[x] !== x) x = parent[x] = parent[parent[x]]; return x; };
  for (const [i, j] of pairs) if (!groupOf[i] && !groupOf[j]) parent[find(i)] = find(j);
  const rootMembers = new Map();
  functions.forEach((fn, i) => { if (!groupOf[i] && neighbours.has(i) && fn.kind !== 'constructor' && !fn.container) (rootMembers.get(find(i)) ?? rootMembers.set(find(i), []).get(find(i))).push(i); });
  for (const list of rootMembers.values()) {
    if (list.length < 2) continue;
    const key = [...list].map((i) => keys[i]).sort()[0];
    for (const i of list) { groupOf[i] = `copy:${key}:${list[0]}`; signalOf[i] = 'near-copy'; }
  }

  // 3. same normalized name
  const byName = new Map();
  functions.forEach((fn, i) => {
    if (groupOf[i] || fn.kind === 'constructor' || fn.container || AMBIGUOUS.has(keys[i]) || STRUCTURAL_NAME.test(keys[i]) || keys[i].length < 3) return;
    (byName.get(keys[i]) ?? byName.set(keys[i], []).get(keys[i])).push(i);
  });
  for (const [key, list] of byName) {
    if (new Set(list.map((i) => functions[i].dir)).size < 2) continue;
    for (const i of list) { groupOf[i] = `name:${key}`; signalOf[i] = 'name'; }
  }

  // 4. same distinctive API fingerprint
  const byApi = new Map();
  functions.forEach((fn, i) => {
    if (groupOf[i] || fn.kind === 'constructor' || fn.container || AMBIGUOUS.has(keys[i]) || STRUCTURAL_NAME.test(keys[i])) return;
    const tags = fn.apis.split('|').filter(Boolean);
    if (tags.length < 2 || !DISTINCTIVE_API.test(fn.apis)) return;
    (byApi.get(fn.apis) ?? byApi.set(fn.apis, []).get(fn.apis)).push(i);
  });
  for (const [fp, list] of byApi) {
    if (new Set(list.map((i) => functions[i].dir)).size < 2) continue;
    for (const i of list) { groupOf[i] = `api:${fp}`; signalOf[i] = 'api'; }
  }

  // ---------- group records ----------
  const membersOf = new Map();
  functions.forEach((fn, i) => { if (groupOf[i]) (membersOf.get(groupOf[i]) ?? membersOf.set(groupOf[i], []).get(groupOf[i])).push(i); });
  const groups = [];
  for (const [key, list] of membersOf) {
    const members = list.map((i) => functions[i]);
    const places = [...new Set(members.map((m) => m.dir))].sort();
    if (places.length < 2) { for (const i of list) { groupOf[i] = null; signalOf[i] = ''; } continue; }
    const rule = key.startsWith('rule:') ? ruleById.get(key.slice(5)) : null;
    // A job written inside a lifecycle or template method (updated, render...) or inside a much bigger
    // function counts at the typical size of the group's standalone copies, not at its host's size.
    const standalone = members.filter((m) => !AMBIGUOUS.has(nameKey(m.name, m.dir)) && !STRUCTURAL_NAME.test(nameKey(m.name, m.dir)));
    const typical = median((standalone.length ? standalone : members).map((m) => m.bytes));
    for (const m of members) {
      m.inline = !standalone.includes(m) || (standalone.length >= 3 && m.bytes > typical * 4) ? 1 : 0;
      m.counted_bytes = m.inline ? Math.min(m.bytes, typical) : m.bytes;
    }
    const canonical = chooseCanonical(members);
    const components = places.filter((d) => !['core', 'base', 'shared'].includes(d));
    const areaVotes = new Map();
    for (const m of members) { const a = getFunctionArea(m); areaVotes.set(a, (areaVotes.get(a) ?? 0) + 1); }
    const area = rule?.area ?? [...areaVotes].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0][0];
    const nameKeyOfGroup = key.startsWith('name:') ? key.slice(5) : nameKey(canonical.name, canonical.dir);
    const proposed = rule?.name ?? proposeName(nameKeyOfGroup, canonical.kind);
    const bytesTotal = members.reduce((a, m) => a + m.counted_bytes, 0);
    const bytesEach = median(members.map((m) => m.counted_bytes));
    const bytesShared = Math.max(canonical.bytes, bytesEach);
    groups.push({
      key, rule: rule?.id ?? '', signal: key.split(':')[0] === 'rule' ? 'purpose' : key.split(':')[0] === 'copy' ? 'near-copy' : key.split(':')[0],
      area, label: rule?.label ?? '', doc: commonDoc(members), name_key: nameKeyOfGroup,
      places, components, copies: members.length, bytes_total: bytesTotal, bytes_each: bytesEach,
      bytes_if_shared: bytesShared, bytes_saved: Math.max(0, bytesTotal - bytesShared),
      eager_copies: members.filter((m) => m.load === 'eager').length, inline_copies: members.filter((m) => m.inline).length,
      bytes_eager: members.filter((m) => m.load === 'eager').reduce((a, m) => a + m.counted_bytes, 0),
      canonical: canonical.id, proposed_name: proposed, proposed_file: proposedPath(area, proposed),
      already_shared: places.some((d) => ['core', 'base', 'shared'].includes(d)),
      score: places.length * bytesEach, member_ids: members.map((m) => m.id).sort(),
    });
  }
  // Ranking: reviewed (purpose) groups first, then candidates found by the automatic signals; inside
  // each tier by places x typical bytes per copy, then total bytes, then key (stable output).
  const tier = (g) => (g.signal === 'purpose' ? 0 : 1);
  groups.sort((a, b) => tier(a) - tier(b) || b.score - a.score || b.bytes_total - a.bytes_total || (a.key < b.key ? -1 : 1));
  const idOfKey = new Map();
  groups.forEach((g, n) => { g.group_id = `G${String(n + 1).padStart(4, '0')}`; g.rank = n + 1; idOfKey.set(g.key, g.group_id); });
  for (const g of groups) if (!g.label) g.label = autoLabel(g);
  functions.forEach((fn, i) => {
    fn.group_id = groupOf[i] ? idOfKey.get(groupOf[i]) ?? '' : '';
    fn.signal = fn.group_id ? signalOf[i] : '';
    fn.area = getFunctionArea(fn);
    fn.name_key = keys[i];
  });
  return groups;
}

function autoLabel(g) {
  const human = g.name_key.replace(/-/g, ' ');
  if (g.signal === 'api') return `Same platform APIs (${g.key.slice(4).split('|').slice(0, 4).join(', ')})`;
  return g.doc ? `${human}: ${g.doc}` : `${human} (same job under the same name)`;
}
