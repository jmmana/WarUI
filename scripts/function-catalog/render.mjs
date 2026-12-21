// Step 3 of the function catalog: writes the outputs.
//   CATALOG.md      human catalog for GitHub (docs/functions/CATALOG.md), kept under ~1 MB
//   functions.json  full machine-readable data (docs/functions/functions.json)
//   groups.csv      one row per same-purpose group
//   functions.csv   one row per function (optional, large)
//   catalog.json    compact data for the docs site page (apps/docs/public/functions/catalog.json)
import { AREAS } from './naming.mjs';

import { TOP, kb, toCsv } from './render-format.mjs';
import { renderIntro, renderMethod, renderSummary } from './render-markdown-intro.mjs';
import { renderOtherGroups, renderSpotlights, renderTopGroups } from './render-markdown-groups.mjs';
import { renderPatterns, renderPerComponent, renderTopFunctions } from './render-markdown-tables.mjs';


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
  const lines = [];
  const p = (s = '') => lines.push(s);
  renderIntro({ p, commit, summary });
  renderSummary({ p, summary });
  renderMethod({ p });
  renderSpotlights({ p, spotlights });
  renderTopGroups({ p, top, byId });
  renderOtherGroups({ p, reviewed, candidates });
  renderPatterns({ p, patterns });
  renderPerComponent({ p, functions });
  renderTopFunctions({ p, top, byId });
  return lines.join('\n');
}
