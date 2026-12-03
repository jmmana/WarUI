export const seriesTypes = [
  'number',
  'date',
  'weekday',
  'month',
  'text',
] as const;
export type SeriesType = (typeof seriesTypes)[number];

export interface SeriesDetectionOptions {
  /** Locale for weekday and month names. */
  readonly locale?: string;
  /** Enabled detectors. Defaults to all, tried in the order number, date, weekday, month, text. */
  readonly detectors?: readonly SeriesType[];
}

export interface Series {
  readonly type: SeriesType;
  /** Announcement text, for example "monthly date series". */
  readonly description: string;
  /** Value `step` cells after the last source value (step starts at 1). */
  at(step: number): unknown;
}

const DAY = 86_400_000;
const mod = (n: number, m: number) => ((n % m) + m) % m;
const near = (a: number, b: number) =>
  Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));
const decimals = (n: number) => {
  const s = String(n);
  if (/e/i.test(s)) return 12;
  const i = s.indexOf('.');
  return i < 0 ? 0 : s.length - i - 1;
};

function detectNumber(values: readonly unknown[]): Series | undefined {
  if (values.length < 2) return undefined;
  const nums: number[] = [];
  for (const v of values) {
    if (typeof v !== 'number' || !Number.isFinite(v)) return undefined;
    nums.push(v);
  }
  const step = (nums[1] as number) - (nums[0] as number);
  for (let i = 1; i < nums.length; i++)
    if (!near((nums[i] as number) - (nums[i - 1] as number), step))
      return undefined;
  const places = Math.min(12, Math.max(...nums.map(decimals)));
  const last = nums[nums.length - 1] as number;
  return {
    type: 'number',
    description: 'number series',
    at: (k) => Number((last + step * k).toFixed(places)),
  };
}

function parseDate(v: unknown): number | undefined {
  if (v instanceof Date) {
    const t = v.getTime();
    return Number.isNaN(t) ? undefined : t;
  }
  if (typeof v !== 'string') return undefined;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  if (!m) return undefined;
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const ms = Date.UTC(Number(m[1]), mo - 1, d);
  const dt = new Date(ms);
  return dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d ? ms : undefined;
}

const monthIndex = (ms: number) => {
  const d = new Date(ms);
  return d.getUTCFullYear() * 12 + d.getUTCMonth();
};
const daysIn = (index: number) =>
  new Date(
    Date.UTC(Math.floor(index / 12), mod(index, 12) + 1, 0),
  ).getUTCDate();

function detectDate(values: readonly unknown[]): Series | undefined {
  if (values.length < 2) return undefined;
  const isDate = values[0] instanceof Date;
  if (!values.every((v) => v instanceof Date === isDate)) return undefined;
  const ms: number[] = [];
  for (const v of values) {
    const t = parseDate(v);
    if (t === undefined) return undefined;
    ms.push(t);
  }
  const format = (t: number): unknown =>
    isDate ? new Date(t) : new Date(t).toISOString().slice(0, 10);
  const last = ms[ms.length - 1] as number;
  const mis = ms.map(monthIndex);
  const days = ms.map((t) => new Date(t).getUTCDate());
  const mstep = (mis[1] as number) - (mis[0] as number);
  const anchor = Math.max(...days);
  const timeOfDay = mod(last, DAY);
  if (
    mstep !== 0 &&
    mis.every((m, i) => i === 0 || m - (mis[i - 1] as number) === mstep) &&
    days.every((d, i) => d === Math.min(anchor, daysIn(mis[i] as number)))
  ) {
    const lastMonth = mis[mis.length - 1] as number;
    return {
      type: 'date',
      description: 'monthly date series',
      at: (k) => {
        const index = lastMonth + mstep * k;
        const day = Math.min(anchor, daysIn(index));
        return format(
          Date.UTC(Math.floor(index / 12), mod(index, 12), day) + timeOfDay,
        );
      },
    };
  }
  const dstep = (ms[1] as number) - (ms[0] as number);
  if (!ms.every((t, i) => i === 0 || t - (ms[i - 1] as number) === dstep))
    return undefined;
  const weekly = dstep !== 0 && dstep % (7 * DAY) === 0;
  const daily = dstep % DAY === 0;
  return {
    type: 'date',
    description: weekly
      ? 'weekly date series'
      : daily
        ? 'daily date series'
        : 'date series',
    at: (k) => format(last + dstep * k),
  };
}

function applyCase(sample: string, name: string, locale?: string): string {
  const lower = name.toLocaleLowerCase(locale);
  if (
    sample.length > 1 &&
    sample === sample.toLocaleUpperCase(locale) &&
    sample !== sample.toLocaleLowerCase(locale)
  )
    return name.toLocaleUpperCase(locale);
  const first = sample.charAt(0);
  if (first !== first.toLocaleLowerCase(locale))
    return lower.charAt(0).toLocaleUpperCase(locale) + lower.slice(1);
  return lower;
}

function detectNames(
  values: readonly unknown[],
  kind: 'weekday' | 'month',
  locale?: string,
): Series | undefined {
  const texts: string[] = [];
  for (const v of values) {
    if (typeof v !== 'string') return undefined;
    texts.push(v);
  }
  if (!texts.length) return undefined;
  let lists: string[][];
  try {
    const make = (opts: Intl.DateTimeFormatOptions, n: number, base: number) =>
      Array.from({ length: n }, (_, i) =>
        new Intl.DateTimeFormat(locale, { ...opts, timeZone: 'UTC' }).format(
          kind === 'weekday'
            ? new Date(Date.UTC(2024, 0, base + i))
            : new Date(Date.UTC(2024, i, 15)),
        ),
      );
    lists =
      kind === 'weekday'
        ? [make({ weekday: 'long' }, 7, 7), make({ weekday: 'short' }, 7, 7)]
        : [make({ month: 'long' }, 12, 1), make({ month: 'short' }, 12, 1)];
  } catch {
    return undefined;
  }
  for (const list of lists) {
    const lowered = list.map((n) => n.toLocaleLowerCase(locale));
    const idx = texts.map((t) => lowered.indexOf(t.toLocaleLowerCase(locale)));
    if (idx.some((i) => i < 0)) continue;
    const n = list.length;
    const step =
      idx.length === 1 ? 1 : mod((idx[1] as number) - (idx[0] as number), n);
    if (
      !idx.every(
        (i, j) => j === 0 || mod(i - (idx[j - 1] as number), n) === step,
      )
    )
      return undefined;
    const last = idx[idx.length - 1] as number;
    const sample = texts[texts.length - 1] as string;
    return {
      type: kind,
      description: `${kind} name series`,
      at: (k) =>
        applyCase(sample, list[mod(last + step * k, n)] as string, locale),
    };
  }
  return undefined;
}

function detectText(values: readonly unknown[]): Series | undefined {
  if (values.length < 2) return undefined;
  let prefix: string | undefined;
  const nums: number[] = [];
  let width = 0;
  for (const v of values) {
    if (typeof v !== 'string') return undefined;
    const m = /^([\s\S]*?)(\d+)$/.exec(v);
    if (!m || !m[1] || (prefix !== undefined && prefix !== m[1]))
      return undefined;
    prefix = m[1];
    const digits = m[2] as string;
    if (digits.length > 1 && digits.startsWith('0')) width = digits.length;
    nums.push(Number(digits));
  }
  const step = (nums[1] as number) - (nums[0] as number);
  if (!nums.every((n, i) => i === 0 || n - (nums[i - 1] as number) === step))
    return undefined;
  const last = nums[nums.length - 1] as number;
  const head = prefix as string;
  return {
    type: 'text',
    description: 'text series',
    at: (k) => `${head}${String(last + step * k).padStart(width, '0')}`,
  };
}

/**
 * Detects a series in the source values, ordered along the fill direction
 * (reversed for upward and leftward fills). Returns undefined when the values
 * are mixed or follow no pattern, so the caller copies instead.
 */
export function detectSeries(
  values: readonly unknown[],
  options: SeriesDetectionOptions = {},
): Series | undefined {
  if (!values.length) return undefined;
  const enabled = options.detectors ?? seriesTypes;
  for (const type of seriesTypes) {
    if (!enabled.includes(type)) continue;
    const found =
      type === 'number'
        ? detectNumber(values)
        : type === 'date'
          ? detectDate(values)
          : type === 'text'
            ? detectText(values)
            : detectNames(values, type, options.locale);
    if (found) return found;
  }
  return undefined;
}
