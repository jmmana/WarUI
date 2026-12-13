export interface WarGridLocalizedExportOptions {
  readonly locale: string;
  readonly valueMode?: 'raw' | 'formatted';
  /** Defaults to ';' when the locale uses a decimal comma, else ','. */
  readonly delimiter?: string;
  readonly decimalMark?: string;
  readonly bom?: boolean;
  readonly headers?: Readonly<Record<string, string>>;
}

export interface WarGridExportColumn {
  readonly id: string;
  readonly header: string;
}

/** The decimal mark a locale uses for numbers. */
export function localeDecimalMark(locale: string): string {
  return (
    new Intl.NumberFormat(locale)
      .formatToParts(1.1)
      .find((p) => p.type === 'decimal')?.value ?? '.'
  );
}

function cell(
  v: unknown,
  o: WarGridLocalizedExportOptions,
  mark: string,
  delimiter: string,
): string {
  let s: string;
  if (v === null || v === undefined) s = '';
  else if (typeof v === 'number')
    s =
      o.valueMode === 'formatted'
        ? new Intl.NumberFormat(o.locale, {
            useGrouping: false,
            maximumFractionDigits: 20,
          }).format(v)
        : String(v).replace('.', mark);
  else if (v instanceof Date)
    s =
      o.valueMode === 'formatted'
        ? new Intl.DateTimeFormat(o.locale, { timeZone: 'UTC' }).format(v)
        : v.toISOString();
  // eslint-disable-next-line @typescript-eslint/no-base-to-string
  else s = String(v);
  const needsQuote = s.includes(delimiter) || /["\r\n]/.test(s);
  return needsQuote ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Builds CSV text with the locale delimiter and decimal mark, optional BOM and localized headers. */
export function exportLocalizedCsv(
  columns: readonly WarGridExportColumn[],
  rows: readonly Record<string, unknown>[],
  options: WarGridLocalizedExportOptions,
): string {
  const mark = options.decimalMark ?? localeDecimalMark(options.locale);
  const delimiter = options.delimiter ?? (mark === ',' ? ';' : ',');
  const head = columns.map((c) =>
    cell(options.headers?.[c.id] ?? c.header, options, mark, delimiter),
  );
  const body = rows.map((r) =>
    columns.map((c) => cell(r[c.id], options, mark, delimiter)).join(delimiter),
  );
  return (
    (options.bom ? '﻿' : '') + [head.join(delimiter), ...body].join('\r\n')
  );
}

/** Text placed on the clipboard for a cell, raw or formatted. */
export function copyCellText(
  value: unknown,
  mode: 'raw' | 'formatted',
  locale: string,
): string {
  if (typeof value === 'number' && mode === 'formatted')
    return new Intl.NumberFormat(locale).format(value);
  // eslint-disable-next-line @typescript-eslint/no-base-to-string
  return value === null || value === undefined ? '' : String(value);
}
