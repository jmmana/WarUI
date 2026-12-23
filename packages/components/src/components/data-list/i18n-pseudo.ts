// ---------------------------------------------------------------- pseudo-locale

const ACCENTS: Record<string, string> = {
  a: 'à',
  e: 'é',
  i: 'î',
  o: 'ö',
  u: 'û',
  c: 'ç',
  n: 'ñ',
  y: 'ý',
  A: 'À',
  E: 'É',
  I: 'Î',
  O: 'Ö',
  U: 'Û',
  C: 'Ç',
  N: 'Ñ',
  Y: 'Ý',
};


/** Accents letters and pads the text while leaving `{placeholders}` and ICU syntax untouched. */
export function pseudoLocalize(
  text: string,
  options: { expansion?: number; forceRtl?: boolean } = {},
): string {
  let depth = 0;
  let out = '';
  for (const ch of text) {
    if (ch === '{') depth++;
    const inPlaceholder = depth > 0 && /[,{}#=]/.test(ch);
    out += depth > 0 || inPlaceholder ? ch : (ACCENTS[ch] ?? ch);
    if (ch === '}') depth = Math.max(0, depth - 1);
  }
  const pad = '~'.repeat(
    Math.round(text.length * Math.max(0, options.expansion ?? 0.3)),
  );
  const padded = `[${out}${pad}]`;
  return options.forceRtl ? `‮${padded}‬` : padded;
}
