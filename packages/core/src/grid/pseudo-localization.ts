const MAP: Record<string, string> = {
  a: 'à',
  b: 'ƀ',
  c: 'ç',
  d: 'ð',
  e: 'é',
  f: 'ƒ',
  g: 'ĝ',
  h: 'ĥ',
  i: 'î',
  j: 'ĵ',
  k: 'ķ',
  l: 'ļ',
  m: 'ɱ',
  n: 'ñ',
  o: 'ö',
  p: 'þ',
  q: 'ǫ',
  r: 'ŕ',
  s: 'š',
  t: 'ţ',
  u: 'û',
  v: 'ṽ',
  w: 'ŵ',
  x: 'ẋ',
  y: 'ý',
  z: 'ž',
};

/** Accents letters, keeps {placeholders}, pads length and brackets the result so clipping is visible. */
export function pseudoLocalize(text: string, expansion = 0.3): string {
  let out = '';
  let depth = 0;
  for (const ch of text) {
    if (ch === '{') depth++;
    if (depth === 0) {
      const lower = ch.toLowerCase();
      const mapped = MAP[lower];
      out += mapped ? (ch === lower ? mapped : mapped.toUpperCase()) : ch;
    } else out += ch;
    if (ch === '}' && depth > 0) depth--;
  }
  const pad = '~'.repeat(Math.ceil(text.length * Math.max(0, expansion)));
  return `[${out}${pad}]`;
}

export interface CoverageReport {
  readonly missing: string[];
  readonly unused: string[];
  readonly coverage: number;
}

/** Compares a translation table with the keys the grid asks for. */
export function translationCoverage(
  keys: readonly string[],
  table: Readonly<Record<string, string>>,
): CoverageReport {
  const missing = keys.filter((k) => !(k in table));
  const unused = Object.keys(table).filter((k) => !keys.includes(k));
  return {
    missing,
    unused,
    coverage:
      keys.length === 0 ? 1 : (keys.length - missing.length) / keys.length,
  };
}
