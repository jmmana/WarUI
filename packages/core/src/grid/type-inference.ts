/**
 * GRID-A20-F41: infers a type and its settings for every imported column
 * (header-row detection, numbers with locale separators, dates with their
 * format, multilingual booleans) so the user can review them before loading.
 * Pure functions, no DOM, no network.
 */
import type { ImportCell, ImportTable } from './import-table.js';

export type InferredColumnType = 'number' | 'date' | 'boolean' | 'string';
export type ConfidenceLabel = 'high' | 'medium' | 'low';

export interface InferTypesOptions {
  /** Rows analysed per column (after the header). Default 200. */
  readonly sampleSize?: number;
  /** Locales whose decimal and grouping separators are tried, in order of preference. Default `['en-US']`. */
  readonly locales?: readonly string[];
  /** `undefined` detects a header row in raw rows. Tables keep their own headers. */
  readonly hasHeader?: boolean;
}

export interface InferredColumn {
  readonly index: number;
  readonly header: string;
  readonly type: InferredColumnType;
  /** Date pattern (`DD/MM/YYYY`), number pattern (`#.##0,00`) or boolean pair (`yes/no`). */
  readonly format?: string;
  readonly decimalSeparator?: string;
  readonly groupingSeparator?: string;
  readonly locale?: string;
  /** 0..1 */
  readonly confidence: number;
  readonly confidenceLabel: ConfidenceLabel;
  /** Non-empty values analysed. */
  readonly sampleCount: number;
  /** Values that do not fit the proposed type (for `string`: that do not fit the closest typed candidate). */
  readonly mismatches: number;
  readonly mismatchRatio: number;
  /** True when several formats fit equally (for example `DD/MM/YYYY` and `MM/DD/YYYY`). */
  readonly ambiguous: boolean;
  readonly note?: string;
}

export interface TypeInference {
  readonly hasHeader: boolean;
  readonly sampleSize: number;
  readonly columns: readonly InferredColumn[];
}

/** A user's decision for one column; wins over the proposal. */
export interface InferredTypeOverride {
  readonly type: InferredColumnType;
  readonly format?: string;
  readonly decimalSeparator?: string;
  readonly groupingSeparator?: string;
}

export interface TypesInferredEvent extends TypeInference {
  readonly source: 'grid' | 'import';
}

const THRESHOLD = 0.9;
const DEFAULT_SAMPLE = 200;

const BOOLEAN_FAMILIES: Readonly<
  Record<
    string,
    { readonly t: readonly string[]; readonly f: readonly string[] }
  >
> = {
  'true/false': { t: ['true'], f: ['false'] },
  'yes/no': { t: ['yes'], f: ['no'] },
  'y/n': { t: ['y'], f: ['n'] },
  'si/no': { t: ['si', 'sí'], f: ['no'] },
  'ja/nein': { t: ['ja'], f: ['nein'] },
  'oui/non': { t: ['oui'], f: ['non'] },
};

export const dateFormats = [
  'YYYY-MM-DD',
  'DD/MM/YYYY',
  'MM/DD/YYYY',
  'DD.MM.YYYY',
  'DD-MM-YYYY',
  'MM-DD-YYYY',
  'YYYY/MM/DD',
  'YYYY-MM-DDTHH:mm:ss',
  'YYYY-MM-DDTHH:mm',
] as const;

const escapeRegex = (text: string) =>
  text.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&');
const isEmpty = (cell: ImportCell | undefined): boolean =>
  cell === null ||
  cell === undefined ||
  (typeof cell === 'string' && cell.trim() === '');

/* ------------------------------ numbers ------------------------------ */

export interface NumberSeparators {
  readonly decimal: string;
  readonly group: string;
}

export function numberSeparators(locale: string): NumberSeparators {
  try {
    const parts = new Intl.NumberFormat(locale).formatToParts(12345.6);
    return {
      decimal: parts.find((p) => p.type === 'decimal')?.value ?? '.',
      group: parts.find((p) => p.type === 'group')?.value ?? ',',
    };
  } catch {
    return { decimal: '.', group: ',' };
  }
}

const patterns = new Map<string, RegExp>();
function numberPattern(decimal: string, group: string): RegExp {
  const key = `${decimal}|${group}`;
  let pattern = patterns.get(key);
  if (!pattern) {
    const D = escapeRegex(decimal);
    const G = !group
      ? undefined
      : /^[\s  ]$/u.test(group)
        ? '[\\s\\u00a0\\u202f]'
        : escapeRegex(group);
    const int = G ? `(?:\\d{1,3}(?:${G}\\d{3})+|\\d+)` : '\\d+';
    pattern = new RegExp(`^[+-]?${int}(?:${D}\\d+)?$|^[+-]?${D}\\d+$`, 'u');
    patterns.set(key, pattern);
  }
  return pattern;
}

/** Parses `1.234,56` with the given separators. Returns undefined when the text is not a plain number. */
export function parseNumberWithSeparators(
  text: string,
  decimal = '.',
  group = ',',
): number | undefined {
  const value = text.trim();
  if (!numberPattern(decimal, group).test(value)) return undefined;
  let plain = value;
  if (group)
    plain = plain.split(/[\s  ]/u.test(group) ? /[\s  ]/u : group).join('');
  plain = plain.replace(decimal, '.');
  const number = Number(plain);
  return Number.isFinite(number) ? number : undefined;
}

export function numberFormatPattern(decimal: string, group: string): string {
  const g = group || '';
  return `#${g}##0${decimal}00`.replace(/\s/gu, ' ');
}

/* ------------------------------- dates ------------------------------- */

const dateRegexes = new Map<string, { regex: RegExp; order: string[] }>();
function dateRegex(format: string) {
  let entry = dateRegexes.get(format);
  if (!entry) {
    const order: string[] = [];
    let source = '';
    for (const part of format.split(/(YYYY|MM|DD|HH|mm|ss)/u)) {
      if (!part) continue;
      if (part === 'YYYY') {
        source += '(\\d{4})';
        order.push(part);
      } else if (/^(MM|DD|HH|mm|ss)$/u.test(part)) {
        source += '(\\d{2})';
        order.push(part);
      } else source += escapeRegex(part);
    }
    const zone = '(?:\\.\\d+)?(Z|[+-]\\d{2}:?\\d{2})?';
    const hasSs = /ss/u.test(format);
    const time = !/HH/u.test(format)
      ? ''
      : hasSs
        ? zone
        : `(?::(\\d{2}))?${zone}`;
    if (time && !hasSs) order.push('ss');
    entry = { regex: new RegExp(`^${source}${time}$`, 'u'), order };
    dateRegexes.set(format, entry);
  }
  return entry;
}

/** Parses a date with a pattern from {@link dateFormats}. A real calendar day is required. */
export function parseDateWithFormat(
  text: string,
  format: string,
): Date | undefined {
  const { regex, order } = dateRegex(format);
  const match = regex.exec(text.trim());
  if (!match) return undefined;
  const parts: Record<string, number> = {};
  order.forEach((token, i) => {
    const raw = match[i + 1];
    if (raw !== undefined) parts[token] = Number(raw);
  });
  const zone = /HH/u.test(format) ? match[order.length + 1] : undefined;
  const { YYYY, MM, DD } = parts;
  if (YYYY === undefined || MM === undefined || DD === undefined)
    return undefined;
  const HH = parts.HH ?? 0;
  const mm = parts.mm ?? 0;
  const ss = parts.ss ?? 0;
  if (MM < 1 || MM > 12 || HH > 23 || mm > 59 || ss > 59) return undefined;
  const ms = Date.UTC(YYYY, MM - 1, DD, HH, mm, ss);
  const date = new Date(ms);
  if (date.getUTCMonth() !== MM - 1 || date.getUTCDate() !== DD)
    return undefined;
  let offset = 0;
  const z =
    zone && zone !== 'Z' ? /^([+-])(\d{2}):?(\d{2})$/u.exec(zone) : null;
  if (z) offset = (z[1] === '-' ? -1 : 1) * (Number(z[2]) * 60 + Number(z[3]));
  return new Date(ms - offset * 60_000);
}

function monthFirst(locale: string): boolean {
  try {
    const parts = new Intl.DateTimeFormat(locale).formatToParts(
      new Date(Date.UTC(2026, 10, 25)),
    );
    const month = parts.findIndex((p) => p.type === 'month');
    const day = parts.findIndex((p) => p.type === 'day');
    return month >= 0 && month < day;
  } catch {
    return false;
  }
}

/* ------------------------------ booleans ----------------------------- */

function booleanFamily(text: string): string | undefined {
  const word = text.trim().toLowerCase();
  for (const [family, { t, f }] of Object.entries(BOOLEAN_FAMILIES))
    if (t.includes(word) || f.includes(word)) return family;
  return undefined;
}
/** Parses a boolean word (true, yes, y, si, sí, ja, oui and their negatives). */
export function parseBooleanWord(text: string): boolean | undefined {
  const word = text.trim().toLowerCase();
  for (const { t, f } of Object.values(BOOLEAN_FAMILIES)) {
    if (t.includes(word)) return true;
    if (f.includes(word)) return false;
  }
  return undefined;
}

/* ----------------------------- inference ----------------------------- */

const labelOf = (confidence: number): ConfidenceLabel =>
  confidence >= 0.85 ? 'high' : confidence >= 0.6 ? 'medium' : 'low';

function result(
  type: InferredColumnType,
  count: number,
  matches: number,
  confidence: number,
  extra: Partial<InferredColumn> = {},
): Omit<InferredColumn, 'index' | 'header'> {
  const mismatches = count - matches;
  const c = Math.round(Math.max(0, Math.min(1, confidence)) * 100) / 100;
  return {
    type,
    confidence: c,
    confidenceLabel: labelOf(c),
    sampleCount: count,
    mismatches,
    mismatchRatio: count ? Math.round((mismatches / count) * 100) / 100 : 0,
    ambiguous: false,
    ...extra,
  };
}

function inferColumn(
  cells: readonly ImportCell[],
  locales: readonly string[],
): Omit<InferredColumn, 'index' | 'header'> {
  const values = cells.filter((cell) => !isEmpty(cell));
  const count = values.length;
  if (count === 0)
    return result('string', 0, 0, 0.1, { note: 'No values to analyse.' });
  const texts = values.map((v) => (typeof v === 'string' ? v.trim() : v));
  const strings = texts.filter((v): v is string => typeof v === 'string');
  const small = count < 3;
  const cap = (c: number) => (small ? Math.min(c, 0.6) : c);

  // Boolean: native, words, or a column made only of 0 and 1.
  const zeroOne = texts.every(
    (v) => v === 0 || v === 1 || v === '0' || v === '1',
  );
  if (zeroOne && new Set(texts.map(String)).size === 2)
    return result('boolean', count, count, cap(0.8), {
      format: '1/0',
      note: 'Column holds only 0 and 1.',
    });
  const families = new Map<string, number>();
  let boolMatches = 0;
  for (const v of texts) {
    if (typeof v === 'boolean') {
      boolMatches++;
      families.set('true/false', (families.get('true/false') ?? 0) + 1);
    } else if (typeof v === 'string') {
      const family = booleanFamily(v);
      if (family) {
        boolMatches++;
        families.set(family, (families.get(family) ?? 0) + 1);
      }
    }
  }
  const boolRatio = boolMatches / count;
  const bestFamily = [...families.entries()].sort(
    (a, b) => b[1] - a[1],
  )[0]?.[0];

  // Number.
  const leadingZero = strings.some((s) => /^[+-]?0\d/u.test(s));
  const longDigits = strings.some((s) => /^\d{16,}$/u.test(s));
  let numberBest:
    { matches: number; locale: string; sep: NumberSeparators } | undefined;
  if (!leadingZero && !longDigits) {
    for (const locale of locales) {
      const sep = numberSeparators(locale);
      let matches = 0;
      for (const v of texts) {
        if (typeof v === 'number') matches += Number.isFinite(v) ? 1 : 0;
        else if (
          typeof v === 'string' &&
          parseNumberWithSeparators(v, sep.decimal, sep.group) !== undefined
        )
          matches++;
      }
      if (!numberBest || matches > numberBest.matches)
        numberBest = { matches, locale, sep };
    }
  }
  const numberRatio = numberBest ? numberBest.matches / count : 0;

  // Date.
  const monthFirstPreferred = monthFirst(locales[0] ?? 'en-US');
  const ordered = [...dateFormats].sort((a, b) => {
    const rank = (f: string) =>
      f === 'MM/DD/YYYY'
        ? monthFirstPreferred
          ? 0
          : 1
        : f === 'DD/MM/YYYY'
          ? monthFirstPreferred
            ? 1
            : 0
          : 2;
    return rank(a) - rank(b);
  });
  const dateScores = ordered.map((format) => {
    let matches = 0;
    for (const v of texts) {
      if (v instanceof Date) matches += Number.isFinite(v.getTime()) ? 1 : 0;
      else if (typeof v === 'string' && parseDateWithFormat(v, format))
        matches++;
    }
    return { format, matches };
  });
  const dateBest = dateScores.reduce((a, b) => (b.matches > a.matches ? b : a));
  const dateRatio = dateBest.matches / count;
  const tied = dateScores.filter(
    (s) => s.matches === dateBest.matches && s.format !== dateBest.format,
  );
  const dateAmbiguous = dateBest.matches > 0 && tied.length > 0;

  if (boolRatio >= THRESHOLD)
    return result('boolean', count, boolMatches, cap(boolRatio), {
      format: bestFamily,
    });
  if (numberBest && numberRatio >= THRESHOLD) {
    const { sep, locale } = numberBest;
    return result('number', count, numberBest.matches, cap(numberRatio), {
      decimalSeparator: sep.decimal,
      groupingSeparator: sep.group,
      locale,
      format: numberFormatPattern(sep.decimal, sep.group),
    });
  }
  if (dateRatio >= THRESHOLD) {
    const ambiguous = dateAmbiguous;
    return result(
      'date',
      count,
      dateBest.matches,
      cap(ambiguous ? Math.min(dateRatio, 0.7) : dateRatio),
      {
        format: dateBest.format,
        ambiguous,
        ...(ambiguous && {
          note: `Also fits ${tied.map((s) => s.format).join(', ')}; ${dateBest.format} chosen by locale.`,
        }),
      },
    );
  }

  // Text: pure text is fairly certain, a mixed column reports its mismatch ratio.
  const closest = Math.max(boolRatio, numberRatio, dateRatio);
  if (closest >= 0.3) {
    const matches = Math.round(closest * count);
    return result('string', count, matches, 1 - closest, {
      note: `Mixed values: ${count - matches} of ${count} do not fit the closest type.`,
    });
  }
  return result('string', count, 0, cap(0.9), {
    ...(leadingZero && { note: 'Leading zeros kept as text.' }),
    ...(longDigits && { note: 'Long digit strings kept as text.' }),
  });
}

function toCell(value: unknown): ImportCell {
  return value === null || value === undefined ? null : (value as ImportCell);
}

function looksLikeHeader(
  first: readonly ImportCell[],
  body: readonly (readonly ImportCell[])[],
  locales: readonly string[],
): boolean {
  if (first.length === 0) return false;
  if (first.some((c) => typeof c !== 'string' || c.trim() === '')) return false;
  const names = first as readonly string[];
  if (new Set(names.map((n) => n.trim().toLowerCase())).size !== names.length)
    return false;
  const typed = (cell: string) => {
    const t = inferColumn([cell], locales);
    return t.type;
  };
  if (names.some((n) => ['number', 'date'].includes(typed(n)))) return false;
  if (body.length === 0) return true;
  const widths = Math.max(...body.map((r) => r.length), first.length);
  let differs = false;
  for (let c = 0; c < widths; c++) {
    const type = inferColumn(
      body.map((r) => r[c] ?? null),
      locales,
    ).type;
    if (type !== 'string') differs = true;
  }
  // All-text tables: the first row is a header when it is short labels.
  return differs || names.every((n) => n.length <= 60);
}

/**
 * Proposes a type and settings for each column from the first `sampleSize`
 * rows. Pass an `ImportTable` (its headers are kept) or raw rows (a header row
 * is detected unless `hasHeader` is set).
 */
export function inferColumnTypes(
  data: ImportTable | readonly (readonly ImportCell[])[],
  options: InferTypesOptions = {},
): TypeInference {
  const locales = options.locales?.length ? options.locales : ['en-US'];
  const sampleSize = Math.max(
    1,
    Math.floor(
      Number.isFinite(options.sampleSize)
        ? (options.sampleSize as number)
        : DEFAULT_SAMPLE,
    ),
  );
  let headers: readonly string[];
  let rows: readonly (readonly ImportCell[])[];
  let hasHeader: boolean;
  if (!Array.isArray(data)) {
    const table = data as ImportTable;
    headers = table.headers;
    rows = table.rows;
    hasHeader = options.hasHeader ?? true;
  } else {
    const raw = data as readonly (readonly ImportCell[])[];
    const first = raw[0] ?? [];
    hasHeader =
      options.hasHeader ??
      looksLikeHeader(first, raw.slice(1, sampleSize + 1), locales);
    headers = hasHeader
      ? first.map((c, i) => (isEmpty(c) ? `Column ${i + 1}` : String(c).trim()))
      : first.map((_, i) => `Column ${i + 1}`);
    rows = hasHeader ? raw.slice(1) : raw;
  }
  const sample = rows.slice(0, sampleSize);
  const width = Math.max(headers.length, ...sample.map((r) => r.length), 0);
  const columns = Array.from({ length: width }, (_, index): InferredColumn => ({
    index,
    header: headers[index] ?? `Column ${index + 1}`,
    ...inferColumn(
      sample.map((row) => toCell(row[index])),
      locales,
    ),
  }));
  return { hasHeader, sampleSize: sample.length, columns };
}

/** Column settings that validation and import understand for one proposal or override. */
export function inferredColumnSettings(
  proposal: InferredColumn | undefined,
  override?: InferredTypeOverride,
):
  | {
      importType: InferredColumnType;
      dateFormat?: string;
      decimalSeparator?: string;
      groupingSeparator?: string;
    }
  | undefined {
  const type = override?.type ?? proposal?.type;
  if (!type) return undefined;
  const same = proposal?.type === type ? proposal : undefined;
  if (type === 'date') {
    const dateFormat = override?.format ?? same?.format;
    return { importType: type, ...(dateFormat && { dateFormat }) };
  }
  if (type === 'number') {
    const decimalSeparator =
      override?.decimalSeparator ?? same?.decimalSeparator;
    const groupingSeparator =
      override?.groupingSeparator ?? same?.groupingSeparator;
    return {
      importType: type,
      ...(decimalSeparator && { decimalSeparator }),
      ...(groupingSeparator !== undefined && { groupingSeparator }),
    };
  }
  return { importType: type };
}
