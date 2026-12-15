/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return */
type Host = Record<string, any>;
type Counted = { text: string; value: number };

const stopLists: Record<string, string> = {
  en: 'a an and are as at be but by for from has have he her his i if in is it its of on or she that the their they this to was we were will with you your not so than then there these those what which who',
  es: 'a al algo ante con como cual cuando de del desde donde el ella ellos en entre era es esta este esto fue ha la las le les lo los mas me mi muy no nos o para pero por que se si sin sobre su sus te tu un una uno y ya',
  de: 'aber als am an auch auf aus bei bin bis da das dass dem den der des die ein eine einen er es für hat ich ihr im in ist mit nicht noch nur oder sich sie sind und von war wir zu',
};

function tokens(host: Host): string[] {
  const locale = host.resolvedLocale;
  const base = locale.split('-')[0]!;
  const stops = new Set([
    ...(host.removeStopWords
      ? (stopLists[base] ?? stopLists['en']!).split(' ')
      : []),
    ...host.stopWords.map((w: string) => host.fold(w)),
  ]);
  const raw: string[] = [];
  const Segmenter = (Intl as { Segmenter?: typeof Intl.Segmenter }).Segmenter;
  if (Segmenter) {
    for (const s of new Segmenter(locale, { granularity: 'word' }).segment(
      host.corpus,
    ))
      if (s.isWordLike) raw.push(s.segment);
  } else {
    for (const m of host.corpus.matchAll(/[\p{L}\p{N}']+/gu)) raw.push(m[0]);
  }
  const kept = raw.filter((w: string) => !stops.has(host.fold(w)));
  if (host.ngramSize < 2) return kept;
  const grams: string[] = [];
  for (let i = 0; i + host.ngramSize <= kept.length; i++)
    grams.push(kept.slice(i, i + host.ngramSize).join(' '));
  return grams;
}

/** Counts the words of `corpus`, dropping stop words and joining n-grams. */
export function count(host: Host): Counted[] {
  const found = tokens(host);
  host.stats.tokens = found.length;
  const counts = new Map<string, Counted>();
  for (const t of found) {
    const key = host.fold(t);
    const have = counts.get(key);
    if (have) have.value += 1;
    else counts.set(key, { text: t, value: 1 });
  }
  return [...counts.values()];
}
