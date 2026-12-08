/** Pure text helpers used by WarSwitch. */

const accents: { [letter: string]: string } = {
  a: 'á',
  e: 'é',
  i: 'í',
  o: 'ö',
  u: 'ü',
  c: 'ç',
  n: 'ñ',
};

/** Accented, expanded and bracketed text, so untranslated strings stand out. */
export function pseudoText(text: string): string {
  const accented = text.replace(
    /[aeioucn]/g,
    (letter) => accents[letter] ?? letter,
  );
  return `[${accented}${'~'.repeat(Math.ceil(text.length * 0.3))}]`;
}

/** `Intl` that never throws: unknown locales or options fall back to English. */
export function safeNumber(
  value: number,
  locale: string,
  options: Intl.NumberFormatOptions,
): string {
  try {
    return new Intl.NumberFormat(locale, options).format(value);
  } catch {
    return new Intl.NumberFormat('en').format(value);
  }
}

/** Picks the plural form for `count` and replaces `#` with the formatted number. */
export function pluralMessage(
  forms: { [category: string]: string },
  count: number,
  locale: string,
  formatted: string,
): string {
  let category = 'other';
  try {
    category = new Intl.PluralRules(locale).select(count);
  } catch {
    /* unknown locales use `other` */
  }
  const template =
    (count === 0 ? forms.zero : undefined) ?? forms[category] ?? forms.other;
  return (template ?? '#').replaceAll('#', formatted);
}
