// Sections of docs/functions/CATALOG.md.
import { TOP, code, kb } from './render-format.mjs';

/** Writes the repeated icons and spinners table. */
export function renderPatterns({ p, patterns }) {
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
}

/** Writes the per-component table. */
export function renderPerComponent({ p, functions }) {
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
}

/** Writes the members of the top groups. */
export function renderTopFunctions({ p, byId, functions, top }) {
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
}
