import type { WarPivotGridExportTable, WarPivotGridCsvOptions, WarPivotGridExportRow } from './pivot-export-types.js';

/** Tells whether a value is a number. */
export function isNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}


// CSV

/** Creates the CSV text of a pivot export. */
export function createCsv(
  t: WarPivotGridExportTable,
  o: WarPivotGridCsvOptions,
  rows: readonly WarPivotGridExportRow[] = t.rows,
): string {
  const d = o.delimiter ?? ',';
  const eol = o.lineEnding === 'crlf' ? '\r\n' : '\n';
  const mode = o.valueMode ?? 'raw';
  const quote = o.quoteMode ?? 'minimal';
  const cell = (v: string | number | null): string => {
    if (v === null) return quote === 'all' ? '""' : '';
    const text = String(v);
    const must =
      quote === 'all' ||
      (quote === 'nonNumeric' && typeof v === 'string') ||
      text.includes(d) ||
      /["\r\n]/.test(text);
    return must ? `"${text.replace(/"/g, '""')}"` : text;
  };
  const lines: string[] = [];
  const hm = o.headerMode ?? 'multi';
  if (hm === 'multi')
    for (const h of t.headers) lines.push(h.map(cell).join(d));
  else if (hm === 'flattened' && t.headers.length) {
    const width = t.headers[0]?.length ?? 0;
    const flat = Array.from({ length: width }, (_u, c) => {
      const parts: string[] = [];
      for (const h of t.headers) {
        const p = h[c] ?? '';
        if (p && parts[parts.length - 1] !== p) parts.push(p);
      }
      return parts.join(' / ');
    });
    lines.push(flat.map(cell).join(d));
  }
  for (const r of rows) {
    const body = mode === 'formatted' ? r.formatted : r.values;
    lines.push([...r.labels, ...body].map(cell).join(d));
  }
  return (o.includeBom ? '﻿' : '') + lines.join(eol);
}
