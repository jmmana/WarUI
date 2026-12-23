import type { WarPivotGridInferOptions, PivotDataType } from './pivot-schema-types.js';

const ISO =
  /^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/;

const SLASH = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;

const NUMBER = /^[+-]?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/;

const BOOL = new Set(['true', 'false']);


export function parseDate(
  v: unknown,
  formats: readonly string[] = ['iso'],
): Date | undefined {
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? undefined : v;
  if (typeof v !== 'string') return undefined;
  const s = v.trim();
  if (formats.includes('iso') && ISO.test(s)) {
    const d = new Date(
      /[Zz]|[+-]\d{2}:?\d{2}$/.test(s) || s.length === 10 ? s : `${s}Z`,
    );
    return Number.isNaN(d.getTime()) ? undefined : d;
  }
  const m = SLASH.exec(s);
  if (m) {
    const a = Number(m[1]);
    const b = Number(m[2]);
    const year = Number(m[3]);
    const wantUs = formats.includes('us');
    const wantEu = formats.includes('eu');
    const [month, day] = wantUs ? [a, b] : wantEu ? [b, a] : [0, 0];
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31)
      return new Date(Date.UTC(year, month - 1, day));
  }
  return undefined;
}


/** Parses a numeric string; a locale decimal comma is not accepted. */
export function parseNumeric(v: unknown): number | undefined {
  if (typeof v === 'number') return Number.isFinite(v) ? v : undefined;
  if (typeof v !== 'string') return undefined;
  const s = v.trim();
  if (!NUMBER.test(s)) return undefined;
  const n = Number(s.replaceAll(',', ''));
  return Number.isFinite(n) ? n : undefined;
}


export function classify(
  v: unknown,
  o: WarPivotGridInferOptions,
): PivotDataType | 'unsafe' | undefined {
  if (typeof v === 'number')
    return Number.isSafeInteger(v) || !Number.isInteger(v)
      ? 'number'
      : 'unsafe';
  if (typeof v === 'boolean') return 'boolean';
  if (v instanceof Date) return 'date';
  if (typeof v !== 'string') return undefined;
  const s = v.trim();
  if (BOOL.has(s.toLowerCase())) return 'boolean';
  if (parseDate(s, o.dateFormats ?? ['iso'])) return 'date';
  if (o.numericStrings !== false && parseNumeric(s) !== undefined) {
    const n = parseNumeric(s) as number;
    return Number.isInteger(n) && !Number.isSafeInteger(n)
      ? 'unsafe'
      : 'number';
  }
  return 'string';
}
