import type { WarDatePicker } from './war-date-picker.js';

/** The native digits of the languages whose CLDR default is Latin. */
const NATIVE: Record<string, string> = {
  ar: 'arab',
  bn: 'beng',
  fa: 'arabext',
  hi: 'deva',
  mr: 'deva',
  my: 'mymr',
  ne: 'deva',
  th: 'thai',
};

/** `numberingSystem`, or the one the locale asks for. */
function getDigitSystem(host: WarDatePicker): string {
  const asked = host.numberingSystem;
  if (asked === 'native') return NATIVE[host.locale.split('-')[0]!] ?? 'latn';
  if (asked) return asked;
  try {
    return new Intl.NumberFormat(host.locale).resolvedOptions().numberingSystem;
  } catch {
    return 'latn';
  }
}

/** A text with its digits written in the numbering system of the picker. */
export function formatDigits(host: WarDatePicker, text: string): string {
  const system = getDigitSystem(host);
  if (system === 'latn') return text;
  const digits = [
    ...new Intl.NumberFormat(`en-u-nu-${system}`, {
      useGrouping: false,
    }).format(1234567890),
  ];
  return text.replace(/[0-9]/g, (digit) => digits[(Number(digit) + 9) % 10]!);
}

/** A text with the digits of any script written as 0 to 9. */
export function parseDigits(text: string): string {
  return text.replace(/\p{Nd}/gu, (digit) => {
    // Each script lists its ten digits in one run that starts at its zero.
    const at = digit.codePointAt(0)!;
    let run = 0;
    while (/\p{Nd}/u.test(String.fromCodePoint(at - run - 1))) run += 1;
    return String(run % 10);
  });
}
