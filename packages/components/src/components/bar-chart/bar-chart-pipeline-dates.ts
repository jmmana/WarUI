/** Typed date categories of `war-bar-chart`. */
type Rec = Record<string, unknown>;

export interface DataIssue {
  rowIndex: number;
  field: string;
  raw: unknown;
  reason: string;
  action: string;
}

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/** Formats with the tokens YYYY, MM, DD and MMM, in UTC or local time. */
export function formatDate(date: Date, pattern: string, utc = true): string {
  const y = utc ? date.getUTCFullYear() : date.getFullYear();
  const m = utc ? date.getUTCMonth() : date.getMonth();
  const d = utc ? date.getUTCDate() : date.getDate();
  const two = (n: number) => String(n).padStart(2, '0');
  return pattern
    .replace('YYYY', String(y))
    .replace('MMM', MONTHS[m]!)
    .replace('MM', two(m + 1))
    .replace('DD', two(d));
}

export interface TypedCategories {
  categoryType?: 'string' | 'date';
  categoryParse?: (raw: unknown) => Date | number | null | undefined;
  categoryFormat?: string | ((date: Date) => string);
  categoryUtc?: boolean;
}

/** Parses, sorts chronologically and formats the category field of `date` charts. */
/** Parses one raw category cell into a date, a timestamp or nothing. */
function parseCategoryValue(
  raw: unknown,
  options: TypedCategories,
  utc: boolean,
): Date | number | null | undefined {
  if (options.categoryParse) return options.categoryParse(raw);
  if (raw instanceof Date) return raw;
  const text = String(raw);
  return new Date(
    /^\d{4}-\d{2}$/.test(text)
      ? `${text}-01T00:00:00Z`
      : /^\d{4}-\d{2}-\d{2}$/.test(text) && !utc
        ? `${text}T00:00:00`
        : text,
  );
}

/** Computes the type categories. */
export function computeTypeCategories(
  data: Rec[],
  field: string,
  options: TypedCategories,
): { data: Rec[]; issues: DataIssue[] } {
  if (options.categoryType !== 'date') return { data, issues: [] };
  const issues: DataIssue[] = [];
  const utc = options.categoryUtc !== false;
  const parsed: { time: number; record: Rec }[] = [];
  data.forEach((record, rowIndex) => {
    const raw = record[field];
    const value = parseCategoryValue(raw, options, utc);
    const date =
      value instanceof Date
        ? value
        : typeof value === 'number'
          ? new Date(value)
          : undefined;
    if (!date || Number.isNaN(date.getTime())) {
      issues.push({
        rowIndex,
        field,
        raw,
        reason: 'invalid date',
        action: 'drop',
      });
      return;
    }
    const label =
      typeof options.categoryFormat === 'function'
        ? options.categoryFormat(date)
        : formatDate(date, options.categoryFormat ?? 'YYYY-MM-DD', utc);
    parsed.push({
      time: date.getTime(),
      record: { ...record, [field]: label },
    });
  });
  parsed.sort((a, b) => a.time - b.time);
  return { data: parsed.map((p) => p.record), issues };
}
