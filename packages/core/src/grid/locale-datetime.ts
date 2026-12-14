export interface DateTimeFormatOptions {
  readonly locale?: string;
  readonly dateStyle?: 'full' | 'long' | 'medium' | 'short';
  readonly timeStyle?: 'full' | 'long' | 'medium' | 'short';
  readonly timeZone?: string;
  readonly hour12?: boolean;
}

const cache = new Map<string, Intl.DateTimeFormat>();

function formatter(options: DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = JSON.stringify(options);
  let f = cache.get(key);
  if (!f) {
    const o: Intl.DateTimeFormatOptions = {
      timeZone: options.timeZone,
      hour12: options.hour12,
    };
    if (options.dateStyle) o.dateStyle = options.dateStyle;
    if (options.timeStyle) o.timeStyle = options.timeStyle;
    if (!options.dateStyle && !options.timeStyle) o.dateStyle = 'medium';
    f = new Intl.DateTimeFormat(options.locale, o);
    cache.set(key, f);
  }
  return f;
}

/** Formats a Date, ISO string or epoch milliseconds. Invalid input returns ''. */
export function formatDateTime(
  value: Date | string | number | null | undefined,
  options: DateTimeFormatOptions = {},
): string {
  if (value === null || value === undefined || value === '') return '';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return formatter(options).format(date);
}

/** Resolved first day of the week (1 = Monday ... 7 = Sunday), when the runtime knows it. */
export function firstDayOfWeek(locale: string): number | undefined {
  const info = new Intl.Locale(locale) as unknown as {
    getWeekInfo?: () => { firstDay: number };
    weekInfo?: { firstDay: number };
  };
  return (info.getWeekInfo?.() ?? info.weekInfo)?.firstDay;
}
