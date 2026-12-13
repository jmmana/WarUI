/** Letters of the index rail by language, in collation order. */
const alphabets: Record<string, string> = {
  en: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  de: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  sv: 'ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ',
  es: 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ',
  tr: 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ',
  ru: 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ',
  el: 'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ',
  ar: 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي',
  he: 'אבגדהוזחטיכלמנסעפצקרשת',
};

/** The index rail letters of a language; English letters when it has no list. */
export function virtualScrollerAlphabet(language: string): string[] {
  const base = language.toLowerCase().slice(0, 2);
  return [...(alphabets[base] ?? alphabets.en!)];
}

/** The group of a text: its first letter in the alphabet, or `other`. */
export function virtualScrollerBucket(
  text: string,
  alphabet: string[],
  collator: Intl.Collator,
  other = '#',
): string {
  const first = [...text.trim()][0];
  if (!first) return other;
  for (const letter of alphabet)
    if (collator.compare(first, letter) === 0) return letter;
  return other;
}

const choseong = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';

/** The initial consonant of a Hangul syllable, worked out from its code point. */
export function virtualScrollerHangulInitial(text: string): string {
  const code = text.trim().codePointAt(0) ?? 0;
  return code >= 0xac00 && code <= 0xd7a3
    ? choseong[Math.floor((code - 0xac00) / 588)]!
    : '#';
}

const kanaRows: Record<string, string> = {
  あ: 'ぁあぃいぅうぇえぉおゔ',
  か: 'かがきぎくぐけげこごゕゖ',
  さ: 'さざしじすずせぜそぞ',
  た: 'ただちぢっつづてでとど',
  な: 'なにぬねの',
  は: 'はばぱひびぴふぶぷへべぺほぼぽ',
  ま: 'まみむめも',
  や: 'ゃやゅゆょよ',
  ら: 'らりるれろ',
  わ: 'ゎわゐゑをん',
};

/** The row (a, ka, sa...) of a kana, katakana included; no dictionary is used. */
export function virtualScrollerKanaRow(text: string): string {
  const code = text.trim().codePointAt(0) ?? 0;
  const hira =
    code >= 0x30a1 && code <= 0x30f6
      ? String.fromCodePoint(code - 0x60)
      : String.fromCodePoint(code);
  for (const [row, chars] of Object.entries(kanaRows))
    if (chars.includes(hira)) return row;
  return '#';
}

export const virtualScrollerKanaRows = Object.keys(kanaRows);
export const virtualScrollerHangulLabels = [...choseong];

/** A way to group items for the rail: a label and an optional sort key. */
export type VirtualScrollerIndexStrategy = (
  item: unknown,
  text: string,
) => string | { label: string; sort?: string | number };

const strategies = new Map<string, VirtualScrollerIndexStrategy>([
  ['hangul-initial', (_, text) => virtualScrollerHangulInitial(text)],
  ['kana-row', (_, text) => virtualScrollerKanaRow(text)],
]);

/** Adds a named grouping strategy for scripts without a short alphabet. */
export function virtualScrollerRegisterIndexStrategy(
  name: string,
  strategy: VirtualScrollerIndexStrategy,
): void {
  strategies.set(name, strategy);
}

export function virtualScrollerIndexStrategy(
  name: string,
): VirtualScrollerIndexStrategy | undefined {
  return strategies.get(name);
}
