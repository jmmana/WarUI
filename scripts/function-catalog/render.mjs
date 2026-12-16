// Step 3 of the function catalog: writes the outputs.
//   CATALOG.md      human catalog for GitHub (docs/functions/CATALOG.md), kept under ~1 MB
//   functions.json  full machine-readable data (docs/functions/functions.json)
//   groups.csv      one row per same-purpose group
//   functions.csv   one row per function (optional, large)
//   catalog.json    compact data for the docs site page (apps/docs/public/functions/catalog.json)
import { AREAS } from './naming.mjs';

const TOP = 60;
const AREA_TITLES = {
  form: 'Form', icon: 'Icons', keyboard: 'Keyboard', popup: 'Popup', intl: 'Intl (text, numbers, dates)', theme: 'Theming',
  layout: 'Layout and motion', data: 'Data', a11y: 'Accessibility', events: 'Events', dom: 'DOM', misc: 'Misc (developer tooling)',
};

const kb = (bytes) => (bytes / 1024).toFixed(1);
const csvCell = (v) => {
  const s = Array.isArray(v) ? v.join(' ') : v == null ? '' : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const toCsv = (columns, rows) => [columns.join(','), ...rows.map((r) => columns.map((c) => csvCell(r[c])).join(','))].join('\n') + '\n';
const mdCell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
const code = (s) => '`' + String(s).replace(/`/g, "'") + '`';
const shortName = (fn) => fn.name.replace(/^.*\.(static )?/, '');
const anchor = (g) => g.group_id.toLowerCase();

const FUNCTION_COLUMNS = ['id', 'file', 'line', 'lines', 'dir', 'scope', 'name', 'kind', 'params', 'tokens', 'body_tokens', 'bytes', 'load', 'used_by',
  'area', 'group_id', 'signal', 'inline', 'hash', 'name_key', 'doc', 'apis', 'keys', 'aria', 'events', 'listens', 'intl', 'css_vars', 'this_props'];
const GROUP_COLUMNS = ['group_id', 'rank', 'reviewed', 'signal', 'area', 'label', 'proposed_name', 'proposed_file', 'canonical', 'places_count',
  'components_count', 'copies', 'inline_copies', 'eager_copies', 'bytes_each', 'bytes_total', 'bytes_if_shared', 'bytes_saved', 'cohesion',
  'already_shared', 'places', 'members'];

export function summarize({ functions, groups, entries }) {
  const grouped = functions.filter((f) => f.group_id).length;
  const reviewed = groups.filter((g) => g.signal === 'purpose');
  const sum = (list, k) => list.reduce((a, x) => a + x[k], 0);
  return {
    functions: functions.length,
    components: Object.keys(entries).length,
    bytes: sum(functions, 'bytes'),
    bytes_eager: sum(functions.filter((f) => f.load === 'eager'), 'bytes'),
    grouped_functions: grouped,
    unique_after_grouping: functions.length - grouped + groups.length,
    groups: groups.length,
    groups_reviewed: reviewed.length,
    groups_2plus_components: groups.filter((g) => g.components.length >= 2).length,
    groups_10plus_components: groups.filter((g) => g.components.length >= 10).length,
    reviewed_2plus_components: reviewed.filter((g) => g.components.length >= 2).length,
    reviewed_10plus_components: reviewed.filter((g) => g.components.length >= 10).length,
    bytes_saved_all: sum(groups, 'bytes_saved'),
    bytes_saved_reviewed: sum(reviewed, 'bytes_saved'),
    bytes_saved_top: sum(reviewed.slice(0, TOP), 'bytes_saved'),
  };
}

export function renderOutputs({ functions, files, entries, groups, patterns, spotlights, commit, writeCsv }) {
  const byId = new Map(functions.map((f) => [f.id, f]));
  const summary = summarize({ functions, groups, entries });
  const groupRow = (g) => ({
    ...g, reviewed: g.signal === 'purpose' ? 'yes' : 'no', places_count: g.places.length, components_count: g.components.length,
    places: g.places.join(' '), members: g.member_ids.map((id) => { const f = byId.get(id); return `${f.dir}:${f.name}`; }).join('; '),
    already_shared: g.already_shared ? 'yes' : 'no',
  });
  const out = {};
  out.groupsCsv = toCsv(GROUP_COLUMNS, groups.map(groupRow));
  if (writeCsv) out.functionsCsv = toCsv(FUNCTION_COLUMNS, functions);
  out.md = renderMarkdown({ functions, byId, groups, patterns, spotlights, summary, commit, entries });
  out.json = renderFullJson({ functions, groups, patterns, spotlights, summary, commit, entries });
  out.page = renderPageJson({ functions, groups, patterns, summary, commit, entries });
  return out;
}

// ---------- docs/functions/functions.json ----------
// Every function and group. Rows are arrays (see `columns`); files are stored once in `files` and rows
// point to them; a group lists its members as row numbers. A function id is `<file>#<name>`.
function renderFullJson({ functions, groups, patterns, spotlights, summary, commit, entries }) {
  const files = [...new Set(functions.map((f) => f.file))].sort();
  const fileIx = new Map(files.map((f, i) => [f, i]));
  const rowOf = new Map(functions.map((f, i) => [f.id, i]));
  // id, scope, name_key and signal can be rebuilt from the other columns; dir points into `places`.
  const places = [...new Set(functions.map((f) => f.dir))].sort();
  const placeIx = new Map(places.map((d, i) => [d, i]));
  const columns = FUNCTION_COLUMNS.filter((c) => !['id', 'scope', 'name_key', 'signal'].includes(c))
    .map((c) => (c === 'file' ? 'file_index' : c === 'dir' ? 'place_index' : c));
  const rows = functions.map((f) => columns.map((c) => {
    if (c === 'file_index') return fileIx.get(f.file);
    if (c === 'place_index') return placeIx.get(f.dir);
    const v = f[c];
    return v === undefined || v === null ? '' : v;
  }));
  const patternList = Object.values(patterns).map((p) => ({
    pattern: p.pattern, occurrences: p.occurrences, places: [...p.dirs].sort(), status_places: [...p.status_dirs].sort(),
    svg_variants: [...p.svg_variants].sort(), glyph_variants: [...p.glyph_variants].sort(),
  }));
  return JSON.stringify({
    schema: 1, generator: 'scripts/function-catalog/generate.mjs', commit, summary,
    components: Object.keys(entries).sort(),
    groups: groups.map(({ key, score, member_ids, canonical, ...g }) => ({ ...g, canonical: rowOf.get(canonical), members: member_ids.map((id) => rowOf.get(id)) })),
    patterns: patternList, spotlights,
    places, files, columns, functions: rows,
  }) + '\n';
}

// ---------- apps/docs/public/functions/catalog.json ----------
// Dictionary-encoded so the page loads one small file: strings that repeat (files, places, areas,
// kinds) are stored once and rows point to them by index.
function renderPageJson({ functions, groups, patterns, summary, commit, entries }) {
  const index = (list) => { const m = new Map(list.map((x, i) => [x, i])); return (x) => m.get(x); };
  const files = [...new Set(functions.map((f) => f.file))].sort();
  const places = [...new Set(functions.map((f) => f.dir))].sort();
  const kinds = [...new Set(functions.map((f) => f.kind))].sort();
  const loads = ['eager', 'lazy', 'opt-in'];
  const fileIx = index(files), placeIx = index(places), kindIx = index(kinds), areaIx = index(AREAS), loadIx = index(loads);
  const groupIx = index(groups.map((g) => g.group_id));
  const fnIx = index(functions.map((f) => f.id));
  return JSON.stringify({
    schema: 1, commit, summary,
    columns: {
      groups: ['id', 'area', 'label', 'proposed_name', 'proposed_file', 'reviewed', 'places', 'copies', 'bytes_total', 'bytes_if_shared', 'bytes_saved', 'cohesion', 'canonical', 'members'],
      functions: ['file', 'line', 'place', 'name', 'kind', 'bytes', 'area', 'group', 'load', 'used_by', 'doc'],
    },
    areas: AREAS, places, files, kinds, loads,
    components: Object.keys(entries).sort(),
    groups: groups.map((g) => [g.group_id, areaIx(g.area), g.label, g.proposed_name, g.proposed_file, g.signal === 'purpose' ? 1 : 0,
      g.places.map(placeIx), g.copies, g.bytes_total, g.bytes_if_shared, g.bytes_saved, g.cohesion, fnIx(g.canonical), g.member_ids.map(fnIx)]),
    functions: functions.map((f) => [fileIx(f.file), f.line, placeIx(f.dir), f.name, kindIx(f.kind), f.bytes, areaIx(f.area),
      f.group_id ? groupIx(f.group_id) : -1, loadIx(f.load), f.used_by, f.doc]),
    patterns: Object.values(patterns).map((p) => ({ pattern: p.pattern, occurrences: p.occurrences, places: [...p.dirs].sort(), status_places: [...p.status_dirs].sort(), variants: [...p.svg_variants, ...[...p.glyph_variants].map((g) => `glyph ${g}`)].sort() })),
  });
}

// ---------- docs/functions/CATALOG.md ----------
function renderMarkdown({ functions, byId, groups, patterns, spotlights, summary, commit, entries }) {
  const reviewed = groups.filter((g) => g.signal === 'purpose');
  const top = reviewed.slice(0, TOP);
  const candidates = groups.filter((g) => g.signal !== 'purpose');
  const L = [];
  const p = (s = '') => L.push(s);

  p('# WarUI function catalog');
  p();
  p('Generated by `node scripts/function-catalog/generate.mjs` — do not edit by hand (change the generator or `purposes.mjs` and run it again).');
  p();
  p(`Generated from commit ${commit ? `\`${commit}\`` : '(working tree)'}.`);
  p();
  p('How to read the groups:');
  p();
  p(`- **revisado** (${summary.groups_reviewed} hand-checked groups): a person confirmed that these functions do the same job. Reliable.`);
  p('- **candidato automático** (auto-clustered): found by near-copy code, same name or same API. Needs a person to confirm it before anyone shares the code.');
  p();
  p(`Every function in \`packages/components/src\` and \`packages/core/src\`: what it does, which components load it, and what it weighs. Above all, the catalog finds **functions that do the same job in different components**, even when the code is written differently. Each such group is a candidate for one shared copy under \`packages/components/src/functions/<area>/\` (unbreakable rule 4), so the page downloads it once.`);
  p();
  p(`Source: ${commit ? `commit \`${commit}\`` : 'working tree'}. Full data (\`functions.json\`, \`groups.csv\`, \`functions.csv\`) is not committed; run the generator with \`--full\` to write it to \`docs/functions/\`. The docs site has a searchable page built from the same data.`);
  p();
  p('## Contents');
  p();
  p('- [Summary](#summary)');
  p('- [How it is generated](#how-it-is-generated)');
  p('- [Two questions answered with numbers](#two-questions-answered-with-numbers)');
  p(`- [Top ${TOP} groups](#top-${TOP}-groups) (by area)`);
  p('- [Other groups](#other-groups) (one line each)');
  p('- [Repeated icons and spinners](#repeated-icons-and-spinners)');
  p('- [Per component](#per-component)');
  p(`- [Functions of the top ${TOP} groups](#functions-of-the-top-${TOP}-groups)`);
  p();

  // ---------- summary ----------
  p('## Summary');
  p();
  p('| Measure | Value |');
  p('| --- | ---: |');
  p(`| Functions | ${summary.functions.toLocaleString('en-US')} |`);
  p(`| Components (\`war-*\` entries) | ${summary.components} |`);
  p(`| Minified size of all functions | ${kb(summary.bytes)} KB (${kb(summary.bytes_eager)} KB in initial loads) |`);
  p(`| Functions in a same-purpose group | ${summary.grouped_functions.toLocaleString('en-US')} |`);
  p(`| Unique functions after grouping (each group counted once) | ${summary.unique_after_grouping.toLocaleString('en-US')} |`);
  p(`| Groups (reviewed + automatic candidates) | ${summary.groups.toLocaleString('en-US')} (${summary.groups_reviewed} reviewed) |`);
  p(`| Groups spanning 2+ components | ${summary.groups_2plus_components.toLocaleString('en-US')} (${summary.reviewed_2plus_components} reviewed) |`);
  p(`| Groups spanning 10+ components | ${summary.groups_10plus_components} (${summary.reviewed_10plus_components} reviewed) |`);
  p(`| Estimated saving if every group were shared once | ${kb(summary.bytes_saved_all)} KB (reviewed groups: ${kb(summary.bytes_saved_reviewed)} KB; top ${TOP}: ${kb(summary.bytes_saved_top)} KB) |`);
  p();
  p('Sizes are minified bytes before compression, summed over all components; one page saves only the part of the components it loads.');
  p();

  // ---------- method ----------
  p('## How it is generated');
  p();
  p('```sh');
  p('node scripts/function-catalog/generate.mjs        # from the repo root; add --csv for functions.csv');
  p('```');
  p();
  p('1. **Extract.** The TypeScript compiler API reads every production source file (no tests, test support, examples, stories, locale tables or generated files). A function is a declaration, a class method, a getter or setter with logic, a constructor, an arrow or function expression assigned to a name or field, or an object-literal method; closures belong to their outer function. For each one: file, component, name, kind, parameters, lines, tokens, minified bytes (esbuild), a normalized-token hash (same normalization as `scripts/component-checks/duplicates.mjs`), the platform APIs it touches (ElementInternals, DOM, observers, Intl, keys, `aria-*`, CSS custom properties, events) and its JSDoc summary. The import graph says which components load each function, eagerly or on demand.');
  p('2. **Group same-purpose functions**, strongest signal first:');
  p('   - **reviewed purpose rules** (`purposes.mjs`): a person named the job and wrote the rule that gathers every way it is written, by normalized name, platform APIs and source;');
  p('   - **near copies**: token 4-shingles with Jaccard similarity >= 0.6 (MinHash candidates);');
  p('   - **same name** after normalization (`handleKeydown`, `onKeyDown`, `#handleKey` are one name), except names that mean nothing alone (`render`, `updated`, `get`...);');
  p('   - **same API fingerprint**: the same distinctive set of platform APIs.');
  p('   A group needs copies in at least two places. Reviewed groups come first; the others are automatic candidates that still need a person to confirm them.');
  p(`3. **Rank** by places x typical bytes per copy. For each group: copies, total bytes, bytes if shared once (the larger of the recommended copy and the typical copy), the recommended canonical copy (shared code first, then a documented copy of typical size that covers the group's APIs), and a shared name under rule 4 (approved verb + object, \`functions/<area>/<kebab-name>.ts\`).`);
  p('4. **Cohesion** is the median code similarity of the copies to the canonical one: near 1 means pasted code; near 0 means the same job written differently, so the shared version must be designed, not just moved.');
  p();
  p('**Limits.** Sizes are estimates (each function minified alone, before gzip). A job written inside a bigger method (`updated()`, `render()`) is counted at the typical size of the group. Purpose rules can miss a copy with an unusual name, and automatic candidates can join functions that only share a name. Markup that is data, not code (icons, spinners), is counted separately below.');
  p();

  // ---------- spotlights ----------
  p('## Two questions answered with numbers');
  p();
  if (spotlights?.form) {
    const f = spotlights.form;
    const g = f.groups;
    p('### Does almost every form control carry its own `name` / form-value code?');
    p();
    p(`**Yes, as form association; no, as a literal \`name()\` function.** ${f.form_associated.length} components are form-associated (\`static formAssociated = true\`) and ${f.declares_name_prop.length} declare their own reactive \`name\` property. The shared \`FormAssociatedMixin\` in \`base/form-associated.ts\` is used by ${f.uses_shared_mixin.length} (${f.uses_shared_mixin.join(', ') || 'none'}). Each of the others writes the same plumbing again:`);
    p();
    p('| Job | Group | Places | Copies | KB today | KB shared |');
    p('| --- | --- | ---: | ---: | ---: | ---: |');
    for (const [rule, v] of Object.entries(g)) if (v) p(`| ${code(rule)} | [${v.group_id}](#${v.group_id.toLowerCase()}) | ${v.places} | ${v.copies} | ${kb(v.bytes_total)} | ${kb(v.bytes_if_shared)} |`);
    p();
    p(`Together: ${kb(f.bytes_total)} KB today, about ${kb(f.bytes_if_shared)} KB if shared once. Functions literally called \`name\` exist in ${f.name_functions.places.length} places and do different jobs (label fallbacks, registry keys).`);
    p();
  }
  if (spotlights?.successIcon) {
    const s = spotlights.successIcon;
    p('### Do many components draw their own success icon?');
    p();
    p(`**Yes.** A check mark is drawn in ${s.components.length} components (${s.occurrences} places in the code${s.in_core ? ', plus core' : ''}); in ${s.status_components.length} of them it marks success, done, completed, copied or valid. It is written as ${s.svg_variants.length} different SVG paths (in ${s.svg_components.length} components) and as ${s.glyph_variants.length} glyph forms (${s.glyph_variants.map(code).join(', ')}, in ${s.glyph_components.length} components). No shared icon exists; the proposed one is \`renderStatusIcon\` in \`functions/icon/render-status-icon.ts\`.`);
    p();
    p(`Components: ${s.components.join(', ')}.`);
    p();
    if (s.render_group) p(`Functions that render a status icon on their own: [${s.render_group.group_id}](#${s.render_group.group_id.toLowerCase()}) (${s.render_group.places} components).`);
    p();
  }
  if (spotlights?.spinners) {
    const s = spotlights.spinners;
    p(`**Spinners.** ${s.markup_components.length} components write their own spinner markup and ${s.keyframe_components.length} their own spin keyframes; ${s.uses_war_spinner.length} use \`<war-spinner>\`. **Ripple**: functions for it exist only in ${spotlights.ripple.function_places.join(', ') || 'no component'} (${spotlights.ripple.functions.map(code).join(', ')}); the word appears in ${spotlights.ripple.components.length} components (${spotlights.ripple.components.join(', ')}), elsewhere as a drawing style. Nothing to share yet.`);
    p();
  }

  // ---------- top groups ----------
  p(`## Top ${TOP} groups`);
  p();
  p(`Reviewed groups ranked by places x typical bytes per copy, shown by area. Rank in brackets.`);
  p();
  p('| Rank | Group | Area | Places | Copies | KB today | KB shared | Proposed |');
  p('| ---: | --- | --- | ---: | ---: | ---: | ---: | --- |');
  for (const g of top) p(`| ${g.rank} | [${mdCell(g.label.split(/[:(]/)[0].slice(0, 70))}](#${anchor(g)}) | ${g.area} | ${g.places.length} | ${g.copies} | ${kb(g.bytes_total)} | ${kb(g.bytes_if_shared)} | ${code(g.proposed_name)} |`);
  p();
  for (const area of AREAS) {
    const list = top.filter((g) => g.area === area);
    if (!list.length) continue;
    p(`### ${AREA_TITLES[area]}`);
    p();
    for (const g of list) {
      const canonical = byId.get(g.canonical);
      p(`#### ${g.group_id}`);
      p();
      p(`**${mdCell(g.label)}** (rank ${g.rank})`);
      p();
      p(`- Places (${g.places.length}): ${g.places.join(', ')}`);
      p(`- Copies: ${g.copies}${g.inline_copies ? ` (${g.inline_copies} written inside a bigger method)` : ''}; ${g.eager_copies} in initial loads`);
      p(`- Size: ${kb(g.bytes_total)} KB today, ~${kb(g.bytes_if_shared)} KB shared once (saves ~${kb(g.bytes_saved)} KB); typical copy ${g.bytes_each} B; cohesion ${g.cohesion}`);
      p(`- Canonical copy: ${code(`${canonical.file}:${canonical.line}`)} ${code(shortName(canonical))}${canonical.doc ? ` — ${mdCell(canonical.doc)}` : ''}`);
      p(`- Proposed: ${code(g.proposed_name)} in ${code(g.proposed_file)}${g.already_shared ? ' (a shared copy already exists in base/core: reuse it)' : ''}`);
      p();
    }
  }

  // ---------- other groups ----------
  p('## Other groups');
  p();
  p(`One line per group: id, places, copies, KB today -> KB shared, proposed name, label. Reviewed groups first, then automatic candidates with 3 or more places (all ${candidates.length} candidates are in \`groups.csv\`).`);
  p();
  const line = (g) => `- **${g.group_id}** ${g.places.length} places, ${g.copies} copies, ${kb(g.bytes_total)} -> ${kb(g.bytes_if_shared)} KB, ${code(g.proposed_name)}: ${mdCell(g.label.slice(0, 140))}`;
  for (const area of AREAS) {
    const rest = reviewed.slice(TOP).filter((g) => g.area === area);
    const auto = candidates.filter((g) => g.area === area && g.places.length >= 3);
    if (!rest.length && !auto.length) continue;
    p(`### ${AREA_TITLES[area]}`);
    p();
    if (rest.length) { p('Reviewed:'); p(); rest.forEach((g) => p(line(g))); p(); }
    if (auto.length) { p('Automatic candidates (to confirm):'); p(); auto.forEach((g) => p(line(g))); p(); }
  }

  // ---------- patterns ----------
  p('## Repeated icons and spinners');
  p();
  p('Markup that is data, not a function: SVG path strings and glyphs found anywhere in the source (constants, maps, templates, CSS).');
  p();
  p('| Pattern | Places | Occurrences | In a success/done context | Variants |');
  p('| --- | ---: | ---: | ---: | ---: |');
  for (const pt of Object.values(patterns).sort((a, b) => b.dirs.size - a.dirs.size)) {
    p(`| ${pt.pattern} | ${pt.dirs.size} | ${pt.occurrences} | ${pt.status_dirs.size} places | ${pt.svg_variants.size + pt.glyph_variants.size} |`);
  }
  p();

  // ---------- per component ----------
  p('## Per component');
  p();
  p('| Place | Functions | KB | In a group | KB in groups |');
  p('| --- | ---: | ---: | ---: | ---: |');
  const perPlace = new Map();
  for (const f of functions) {
    const e = perPlace.get(f.dir) ?? { n: 0, b: 0, gn: 0, gb: 0 };
    e.n++; e.b += f.bytes; if (f.group_id) { e.gn++; e.gb += f.bytes; }
    perPlace.set(f.dir, e);
  }
  for (const [dir, e] of [...perPlace].sort((a, b) => b[1].b - a[1].b)) p(`| ${dir} | ${e.n} | ${kb(e.b)} | ${e.gn} | ${kb(e.gb)} |`);
  p();

  // ---------- per function (top groups) ----------
  p(`## Functions of the top ${TOP} groups`);
  p();
  p('The full per-function list (every function, with its APIs and group) is in `functions.json`; this table lists the members of the top groups.');
  p();
  p('| Group | Place | Function | Kind | Bytes | Load | Location |');
  p('| --- | --- | --- | --- | ---: | --- | --- |');
  for (const g of top) {
    for (const id of g.member_ids) {
      const f = byId.get(id);
      p(`| ${g.group_id} | ${f.dir} | ${code(f.name)} | ${f.kind} | ${f.bytes} | ${f.load} | ${code(`${f.file}:${f.line}`)} |`);
    }
  }
  p();
  return L.join('\n');
}
