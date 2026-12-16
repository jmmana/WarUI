// Repeated markup that is data, not a function: icons drawn as SVG path data or as a glyph, and
// loading spinners written into templates. The scan reads the raw source text, so it also finds icons
// that live in constants, maps and CSS strings. Each hit is tied to the function around it, if any.

const STATUS_WORDS = /\b(success|succeeded|done|complete|completed|copied|verified|valid|passed|pass|saved|finished|approved)\b/i;

// ---------- SVG path data → shape ----------
function parseSubpaths(d) {
  const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? [];
  let i = 0, cmd = '', x = 0, y = 0, startX = 0, startY = 0, current = null;
  const out = [];
  const next = () => Number(tokens[i++]);
  while (i < tokens.length) {
    if (/[A-Za-z]/.test(tokens[i])) cmd = tokens[i++];
    const c = cmd;
    const rel = c === c.toLowerCase();
    if (c === 'M' || c === 'm') {
      const a = next(), b = next(); x = rel ? x + a : a; y = rel ? y + b : b; startX = x; startY = y;
      current = { points: [[x, y]], curve: false, closed: false }; out.push(current); cmd = rel ? 'l' : 'L';
    } else if (c === 'L' || c === 'l') { const a = next(), b = next(); x = rel ? x + a : a; y = rel ? y + b : b; current?.points.push([x, y]); }
    else if (c === 'H' || c === 'h') { const a = next(); x = rel ? x + a : a; current?.points.push([x, y]); }
    else if (c === 'V' || c === 'v') { const a = next(); y = rel ? y + a : a; current?.points.push([x, y]); }
    else if (c === 'Z' || c === 'z') { x = startX; y = startY; if (current) current.closed = true; }
    else {
      const n = { C: 6, S: 4, Q: 4, T: 2, A: 7 }[c.toUpperCase()] ?? 0;
      if (!n) { i++; continue; }
      const v = []; for (let k = 0; k < n; k++) v.push(next());
      x = rel ? x + v[n - 2] : v[n - 2]; y = rel ? y + v[n - 1] : v[n - 1];
      if (current) { current.curve = true; current.points.push([x, y]); }
    }
    if (Number.isNaN(x) || Number.isNaN(y)) return [];
  }
  return out;
}
const isCheckStroke = (p) => {
  if (p.curve || p.closed || p.points.length !== 3) return false;
  const [a, b, c] = p.points;
  const dx1 = b[0] - a[0], dy1 = b[1] - a[1], dx2 = c[0] - b[0], dy2 = c[1] - b[1];
  const l1 = Math.hypot(dx1, dy1), l2 = Math.hypot(dx2, dy2);
  // the middle point is the lowest, both legs go the same way, one leg is clearly longer (else a chevron)
  return dy1 > 0 && dy2 < 0 && dx1 !== 0 && Math.sign(dx1) === Math.sign(dx2) && Math.max(l1, l2) > Math.min(l1, l2) * 1.2;
};
/** 'check', 'close', 'plus', 'chevron' or 'other'. */
export function getPathShape(d) {
  const subpaths = parseSubpaths(d);
  if (!subpaths.length) return 'other';
  if (subpaths.some(isCheckStroke)) return 'check';
  const segments = subpaths.filter((p) => !p.curve && p.points.length === 2);
  if (subpaths.length === 2 && segments.length === 2) {
    const [d1, d2] = segments.map((p) => [p.points[1][0] - p.points[0][0], p.points[1][1] - p.points[0][1]]);
    const diagonal = (v) => v[0] && v[1] && Math.abs(Math.abs(v[0]) - Math.abs(v[1])) < 0.5;
    if (diagonal(d1) && diagonal(d2) && Math.sign(d1[0] * d1[1]) !== Math.sign(d2[0] * d2[1])) return 'close';
    if ((d1[0] === 0 && d2[1] === 0) || (d1[1] === 0 && d2[0] === 0)) return 'plus';
  }
  if (subpaths.length === 1 && !subpaths[0].curve && !subpaths[0].closed && subpaths[0].points.length === 3) {
    const [a, b, c] = subpaths[0].points;
    const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
    if (Math.abs(l1 - l2) < 0.6) return 'chevron';
  }
  return 'other';
}

const PATH_DATA = /^[Mm]\s*-?[\d.]+[\s,]*-?[\d.]+[\sMmLlHhVvCcSsQqTtAaZz\d.,-]*$/;
const GLYPHS = [
  { pattern: 'icon-check', re: /✓|✔|\\u2713|\\u2714|&#10003;|&#x2713;|&check;/g },
  { pattern: 'icon-close', re: /✕|✖|✗|✘|\\u2715|\\u2716|\\u2717|['">]×['"<]|\\u00d7/g },
  { pattern: 'icon-chevron', re: /[▾▴▸◂▼▲►◄⌄⌃]|\\u25be|\\u25b8|\\u25bc|\\u25b2/g },
];
const SPINNER = /(?:part|class)="[^"$]*\b[a-z-]*(?:spinner|spin|loader|loading-indicator|busy-indicator)\b[^"]*"|@keyframes\s+[\w-]*(?:spin|rotate)[\w-]*/g;

/**
 * Scans the source texts for repeated icons and spinner markup.
 * @param {Map<string,string>} texts file → source text
 * @param {(file: string, line: number) => object | undefined} functionAt the innermost function at a line
 */
export function scanPatterns(texts, functionAt, getOwner) {
  const hits = [];
  for (const [file, text] of texts) {
    const lines = text.split('\n');
    const owner = getOwner(file);
    const push = (pattern, variant, line) => {
      const near = lines.slice(Math.max(0, line - 3), line + 2).join(' ');
      const fn = functionAt(file, line);
      hits.push({ pattern, variant, file, dir: owner.dir, scope: owner.scope, line, status: STATUS_WORDS.test(near), function: fn ? fn.id : '' });
    };
    lines.forEach((source, index) => {
      const line = index + 1;
      for (const m of source.matchAll(/d="([^"$`]{3,600})"|'([Mm][^'\n]{2,600})'|"([Mm][^"\n]{2,600})"|`([Mm][^`$\n]{2,600})`|points="([\d .,]+)"/g)) {
        let d = (m[1] ?? m[2] ?? m[3] ?? m[4] ?? '').trim();
        if (m[5]) d = 'M' + m[5].trim().split(/[\s,]+/).reduce((acc, v, k) => acc + (k % 2 ? ',' : k ? ' L' : '') + v, '');
        else if (!PATH_DATA.test(d)) continue;
        const shape = getPathShape(d);
        if (shape !== 'other') push(`icon-${shape}`, `svg:${d.replace(/\s+/g, ' ').slice(0, 80)}`, line);
      }
      for (const g of GLYPHS) for (const m of source.matchAll(g.re)) push(g.pattern, `glyph:${m[0].replace(/['"<>]/g, '')}`, line);
      for (const m of source.matchAll(SPINNER)) push('spinner-markup', m[0].startsWith('@') ? 'css:keyframes' : 'markup:part-or-class', line);
    });
  }
  return hits;
}

/** Totals per pattern: components, occurrences, distinct variants, and the status-context subset. */
export function summarizePatterns(hits) {
  const out = {};
  for (const h of hits) {
    const p = out[h.pattern] ??= { pattern: h.pattern, occurrences: 0, dirs: new Set(), svg_variants: new Set(), glyph_variants: new Set(), status_dirs: new Set(), status_occurrences: 0, svg_dirs: new Set(), glyph_dirs: new Set(), byDir: {} };
    p.occurrences++;
    p.dirs.add(h.dir);
    (p.byDir[h.dir] ??= []).push(h);
    if (h.variant.startsWith('svg:')) { p.svg_variants.add(h.variant.slice(4)); p.svg_dirs.add(h.dir); }
    if (h.variant.startsWith('glyph:')) { p.glyph_variants.add(h.variant.slice(6)); p.glyph_dirs.add(h.dir); }
    if (h.status) { p.status_dirs.add(h.dir); p.status_occurrences++; }
  }
  return out;
}
