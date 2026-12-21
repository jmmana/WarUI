export interface WarPivotGridPseudoOptions {
  expansion?: number;
}


const ACCENTS: Record<string, string> = {
  a: 'à',
  b: 'ƀ',
  c: 'ç',
  d: 'đ',
  e: 'é',
  f: 'ƒ',
  g: 'ĝ',
  h: 'ĥ',
  i: 'î',
  j: 'ĵ',
  k: 'ķ',
  l: 'ļ',
  m: 'ṁ',
  n: 'ñ',
  o: 'ö',
  p: 'þ',
  q: 'ƣ',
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


/** qps-ploc: accented, expanded, bracketed; placeholders stay intact. */
export function pseudoLocalize(
  text: string,
  mirrored = false,
  expansion = 0.3,
): string {
  let out = '';
  let depth = 0;
  for (const ch of text) {
    if (ch === '{') depth += 1;
    if (depth === 0)
      out += ACCENTS[ch.toLowerCase()]
        ? ch === ch.toUpperCase()
          ? (ACCENTS[ch.toLowerCase()] as string).toUpperCase()
          : (ACCENTS[ch] as string)
        : ch;
    else out += ch;
    if (ch === '}') depth = Math.max(0, depth - 1);
  }
  const pad = '~'.repeat(Math.max(0, Math.ceil(text.length * expansion)));
  const body = `[${out}${pad}]`;
  return mirrored ? `‮${body}‬` : body;
}
