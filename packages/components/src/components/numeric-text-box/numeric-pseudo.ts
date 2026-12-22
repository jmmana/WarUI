// Kept apart from the feature file: numeric-i18n re-exports it under its former name.

const accents: Record<string, string> = {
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
  u: 'ü',
  v: 'ṽ',
  w: 'ŵ',
  x: 'ẋ',
  y: 'ý',
  z: 'ž',
};

/** Accents and lengthens a message so layout and untranslated text show up in testing. */
export function formatPseudoText(text: string): string {
  const mapped = [...text]
    .map((char) => {
      const lower = accents[char.toLowerCase()];
      if (!lower) return char;
      return char === char.toLowerCase() ? lower : lower.toUpperCase();
    })
    .join('');
  return `[${mapped} ~~]`;
}
