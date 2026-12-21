import type { WarPivotGridExportFormat, WarPivotGridExportOptions2 } from './pivot-export-types.js';

export const MIME: Record<WarPivotGridExportFormat, string> = {
  csv: 'text/csv;charset=utf-8',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  json: 'application/json',
  pdf: 'application/pdf',
};

const EXT: Record<WarPivotGridExportFormat, string> = {
  csv: 'csv',
  xlsx: 'xlsx',
  json: 'json',
  pdf: 'pdf',
};


const formatPaddedNumber = (n: number, w = 2): string => String(n).padStart(w, '0');


/** Formats a date with the tokens `yyyy`, `MM`, `dd`, `HH`, `mm`, `ss`. */
export function formatDate(d: Date, pattern = 'yyyy-MM-dd'): string {
  return pattern
    .replace('yyyy', formatPaddedNumber(d.getUTCFullYear(), 4))
    .replace('MM', formatPaddedNumber(d.getUTCMonth() + 1))
    .replace('dd', formatPaddedNumber(d.getUTCDate()))
    .replace('HH', formatPaddedNumber(d.getUTCHours()))
    .replace('mm', formatPaddedNumber(d.getUTCMinutes()))
    .replace('ss', formatPaddedNumber(d.getUTCSeconds()));
}


const formatSafeName = (s: string): string =>
  s.replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').trim() || 'pivot';


/** Resolves `{title}`, `{date}`, `{format}` and `{scope}` in a name template. */
export function getFileName(
  format: WarPivotGridExportFormat,
  o: WarPivotGridExportOptions2,
  title: string,
  now = new Date(),
): string {
  const scope = o.scope ?? 'visible';
  const base = (o.fileName ?? o.fileNameTemplate ?? '{title}')
    .replace(/\{title\}/g, title)
    .replace(/\{date\}/g, formatDate(now, o.dateFormat))
    .replace(/\{format\}/g, format)
    .replace(/\{scope\}/g, scope);
  const name = formatSafeName(base);
  return name.toLowerCase().endsWith(`.${EXT[format]}`)
    ? name
    : `${name}.${EXT[format]}`;
}


/** Encodes text as UTF-8 bytes. */
export const formatUtf8Bytes = (s: string): Uint8Array => new TextEncoder().encode(s);
