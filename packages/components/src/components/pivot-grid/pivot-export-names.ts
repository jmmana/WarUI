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


const pad = (n: number, w = 2): string => String(n).padStart(w, '0');


/** Formats a date with the tokens `yyyy`, `MM`, `dd`, `HH`, `mm`, `ss`. */
export function formatDate(d: Date, pattern = 'yyyy-MM-dd'): string {
  return pattern
    .replace('yyyy', pad(d.getUTCFullYear(), 4))
    .replace('MM', pad(d.getUTCMonth() + 1))
    .replace('dd', pad(d.getUTCDate()))
    .replace('HH', pad(d.getUTCHours()))
    .replace('mm', pad(d.getUTCMinutes()))
    .replace('ss', pad(d.getUTCSeconds()));
}


const safeName = (s: string): string =>
  s.replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').trim() || 'pivot';


/** Resolves `{title}`, `{date}`, `{format}` and `{scope}` in a name template. */
export function fileNameFor(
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
  const name = safeName(base);
  return name.toLowerCase().endsWith(`.${EXT[format]}`)
    ? name
    : `${name}.${EXT[format]}`;
}


export const utf8 = (s: string): Uint8Array => new TextEncoder().encode(s);
