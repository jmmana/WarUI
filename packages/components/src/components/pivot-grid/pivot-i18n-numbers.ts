import { safeLocale } from './pivot-i18n-texts.js';

/* ------------------------------ numbers ----------------------------- */

export interface WarPivotGridFormatOptions extends Intl.NumberFormatOptions {
  numberingSystem?: string;
}


const NF = new Map<string, Intl.NumberFormat>();


export function formatNumberValue(
  value: number | null | undefined,
  locale: string | undefined,
  o: WarPivotGridFormatOptions = {},
  warn?: (m: string) => void,
): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '';
  const loc = safeLocale(locale ?? 'en');
  const sig = `${loc}|${JSON.stringify(o)}`;
  let f = NF.get(sig);
  if (!f) {
    try {
      f = new Intl.NumberFormat(loc, o);
    } catch (e) {
      warn?.(`Invalid number format options: ${(e as Error).message}`);
      f = new Intl.NumberFormat(loc);
    }
    NF.set(sig, f);
  }
  return f.format(value);
}


/** Digits of other numbering systems mapped to ASCII, for parsing and copy. */
export function toAsciiDigits(text: string): string {
  return text.replace(/\p{Nd}/gu, (d) => {
    const cp = d.codePointAt(0) as number;
    for (let zero = cp; zero > cp - 10; zero -= 1) {
      if (!/\p{Nd}/u.test(String.fromCodePoint(zero - 1)))
        return String(cp - zero);
    }
    return d;
  });
}
