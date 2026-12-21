import type { WallParts } from './zone.js';
import { type FormatOptions, expandTwoDigitYear } from './format-options.js';
import { dayPeriods, TOKEN, monthNames } from './format-names.js';

const fold = (text: string, locale?: string): string =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase(locale);


/** Which day period a word names: a label or alias, else the first unique prefix of one. */
export function matchMeridiem(
  raw: string,
  locale?: string,
  options: FormatOptions = {},
): 'am' | 'pm' | undefined {
  const d = dayPeriods(locale, options.meridiemLabels);
  const words: Record<'am' | 'pm', string[]> = {
    am: [d.am, ...(options.meridiemAliases?.am ?? [])].map((w) =>
      fold(w, locale),
    ),
    pm: [d.pm, ...(options.meridiemAliases?.pm ?? [])].map((w) =>
      fold(w, locale),
    ),
  };
  const typed = fold(raw.trim(), locale);
  if (typed === '') return undefined;
  for (const key of ['am', 'pm'] as const)
    if (words[key].includes(typed)) return key;
  const am = words.am.some((w) => w.startsWith(typed));
  const pm = words.pm.some((w) => w.startsWith(typed));
  if (am !== pm) return am ? 'am' : 'pm';
  return undefined;
}


export interface ParsedParts extends Partial<WallParts> {
  quarter?: number;
  week?: number;
  weekYear?: number;
}


/** Builds the regular expression source and token order for a pattern. */
function buildParseSource(pattern: string): { source: string; order: string[] } {
  const order: string[] = [];
  let source = '';
  let last = 0;
  const escape = (s: string): string =>
    s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  for (const match of pattern.matchAll(TOKEN)) {
    source += escape(pattern.slice(last, match.index));
    last = match.index + match[0].length;
    const token = match[0];
    if (match[1] !== undefined) {
      source += escape(match[1] === '' ? "'" : match[1].replace(/''/g, "'"));
      continue;
    }
    order.push(token);
    if (token === 'yyyy' || token === 'YYYY') source += '(\\d{4})';
    else if (token === 'SSS') source += '(\\d{1,3})';
    else if (token === 'a' || token === 'A') source += '(\\S+)';
    else if (token === 'MMMM' || token === 'MMM')
      source += '([^\\d\\s\\-/.,:]+)';
    else if (token === '{q}') source += '([1-4])';
    else if (token === 'EEEE' || token === 'EEE') source += '([^\\d\\s]+)';
    else source += '(\\d{1,2})';
  }
  source += escape(pattern.slice(last));
  return { source, order };
}


/** Twelve-hour clock values kept until the day period is known. */
interface ClockState {
  pm?: boolean;
  h12?: number;
}


/** Applies a token whose text is a plain number; unknown tokens are ignored. */
function applyNumericToken(
  out: ParsedParts,
  clock: ClockState,
  token: string,
  raw: string,
  n: number,
): void {
  switch (token) {
    case 'yyyy':
      out.year = n;
      break;
    case 'YYYY':
      out.weekYear = n;
      break;
    case '{q}':
      out.quarter = n;
      break;
    case 'ww':
      out.week = n;
      break;
    case 'MM':
    case 'M':
      out.month = n;
      break;
    case 'dd':
    case 'd':
      out.day = n;
      break;
    case 'HH':
    case 'H':
      out.hour = n;
      break;
    case 'hh':
    case 'h':
      clock.h12 = n;
      break;
    case 'mm':
      out.minute = n;
      break;
    case 'ss':
      out.second = n;
      break;
    case 'SSS':
      out.millisecond = Number(raw.padEnd(3, '0'));
      break;
    default:
      break;
  }
}


/** Applies one matched token to the parts; returns false when its text is invalid. */
function applyParsedToken(
  out: ParsedParts,
  clock: ClockState,
  token: string,
  raw: string,
  options: FormatOptions,
): boolean {
  const locale = options.locale;
  if (token === 'yy') {
    const year = expandTwoDigitYear(Number(raw), options.twoDigitYear);
    if (year === undefined) return false;
    out.year = year;
  } else if (token === 'MMMM' || token === 'MMM') {
    const list = monthNames(locale, token === 'MMMM' ? 'long' : 'short').map(
      (s) => s.toLowerCase(),
    );
    const index = list.indexOf(raw.toLowerCase());
    if (index < 0) return false;
    out.month = index + 1;
  } else if (token === 'a' || token === 'A') {
    const found = matchMeridiem(raw, locale, options);
    if (found === undefined) return false;
    clock.pm = found === 'pm';
  } else applyNumericToken(out, clock, token, raw, Number(raw));
  return true;
}


/** Parses text with a token pattern into wall parts. Missing parts stay undefined. */
export function parseTokens(
  text: string,
  pattern: string,
  options: FormatOptions = {},
): ParsedParts | undefined {
  const { source, order } = buildParseSource(pattern);
  const m = new RegExp(`^\\s*${source}\\s*$`, 'u').exec(text);
  if (!m) return undefined;
  const out: ParsedParts = {};
  const clock: ClockState = {};
  for (const [i, token] of order.entries())
    if (!applyParsedToken(out, clock, token, m[i + 1] ?? '', options))
      return undefined;
  const { h12, pm } = clock;
  if (h12 !== undefined) {
    if (h12 < 1 || h12 > 12 || pm === undefined) return undefined;
    out.hour = (h12 % 12) + (pm ? 12 : 0);
  }
  return out;
}
