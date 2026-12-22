/** Reads numbers written in any numbering system; shared with the chart base. */

/** Turns digits of any numbering system (Arabic, Devanagari, Thai...) into ASCII. */
export const formatLatinDigits = (text: string): string =>
  text
    .replace(/\p{Nd}/gu, (digit) => {
      const code = digit.codePointAt(0)!;
      let zero = code;
      while (code - zero < 9 && /\p{Nd}/u.test(String.fromCodePoint(zero - 1)))
        zero--;
      return String((code - zero) % 10);
    })
    .replaceAll('\u066b', '.')
    .replaceAll('\u066c', '');

/** Reads a finite number from a number, date or numeric text, else null. */
export const parseFiniteNumber = (value: unknown): number | null => {
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'string' && value.trim() === '') return null;
  const number =
    typeof value === 'number'
      ? value
      : typeof value === 'string'
        ? Number(formatLatinDigits(value))
        : NaN;
  return Number.isFinite(number) ? number : null;
};
