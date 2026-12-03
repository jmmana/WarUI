import { GridConfigError } from './create-grid.js';

export type DateColumnType = 'date' | 'datetime';
export type DateStyle = 'short' | 'medium' | 'long' | 'full';
/** Rule for strings that carry no offset: read them as UTC or in the display time zone. */
export type DateInputFormat = 'utc' | 'local';

export interface DateColumnOptions {
  readonly type?: DateColumnType;
  /** Intl dateStyle. Defaults to 'medium'. */
  readonly dateFormat?: DateStyle;
  /** IANA zone, 'UTC' or 'browser'. Defaults to 'UTC'. */
  readonly timeZone?: string;
  /** How offset-less datetime strings are read. Defaults to 'utc'. */
  readonly inputFormat?: DateInputFormat;
  readonly locale?: string;
  /** Show humanized text with the absolute time as title. */
  readonly relativeTime?: boolean;
  /** Text for unparseable values. Defaults to 'Invalid date'. */
  readonly invalidText?: string;
  /** Text for null, undefined and ''. Defaults to an em dash. */
  readonly emptyText?: string;
  /** Clock, for tests. Defaults to Date.now. */
  readonly now?: () => number;
  /** Relative refresh interval in ms. Never below 60000. */
  readonly refreshIntervalMs?: number;
}

export interface DateCellDisplay {
  readonly kind: 'empty' | 'invalid' | 'instant' | 'calendar';
  /** Visible text (relative in relative mode). */
  readonly text: string;
  /** Accessible text: always the full absolute date and time. */
  readonly label: string;
  /** Machine value: ISO instant or YYYY-MM-DD. Empty for empty and invalid. */
  readonly machine: string;
  /** Tooltip: the absolute text in relative mode, otherwise empty. */
  readonly title: string;
}

export interface DateColumn {
  readonly type: DateColumnType;
  getDisplay(value: unknown): DateCellDisplay;
  /** Epoch milliseconds used for sorting and filtering. Date-only values map to UTC midnight. */
  toInstant(value: unknown): number | undefined;
  compare(left: unknown, right: unknown): number;
  /** Returns a sorted copy. Empty and invalid values stay last in both directions. */
  sort<T>(
    rows: readonly T[],
    getValue: (row: T) => unknown,
    direction?: 'asc' | 'desc',
  ): T[];
  /** Writes text with textContent and sets data-value, title and aria-label. */
  renderCell(element: HTMLElement, value: unknown): void;
  /** Re-renders connected relative cells and forgets disconnected ones. */
  refresh(): void;
  /** Starts the refresh timer (at most once per minute). Returns a stop function. */
  startAutoRefresh(): () => void;
  dispose(): void;
}

type Parsed =
  | { kind: 'empty' }
  | { kind: 'invalid' }
  | { kind: 'instant' | 'calendar'; ms: number };

const ISO =
  /^([+-]\d{6}|\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3})\d*)?)?(Z|[+-]\d{2}:?\d{2})?)?$/;

function utc(
  y: number,
  mo: number,
  d: number,
  h = 0,
  mi = 0,
  s = 0,
  ms = 0,
): number {
  const date = new Date(0);
  date.setUTCFullYear(y, mo - 1, d);
  date.setUTCHours(h, mi, s, ms);
  return date.getTime();
}

const formatters = new Map<string, Intl.DateTimeFormat>();
function dtf(
  locale: string | undefined,
  options: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormat {
  const key = JSON.stringify([locale, options]);
  let f = formatters.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat(locale, options);
    formatters.set(key, f);
  }
  return f;
}

function zoneOffset(ms: number, zone: string): number {
  const parts = dtf('en-US', {
    timeZone: zone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  }).formatToParts(new Date(ms));
  const get = (t: string) =>
    Number(parts.find((p) => p.type === t)?.value ?? 0);
  const floor = Math.floor(ms / 1000) * 1000;
  return (
    utc(
      get('year'),
      get('month'),
      get('day'),
      get('hour') % 24,
      get('minute'),
      get('second'),
    ) - floor
  );
}

/** Converts wall-clock milliseconds in a zone to an instant. A gap moves forward, an overlap takes the earlier time. */
function wallToInstant(wall: number, zone: string): number {
  if (zone === 'UTC') return wall;
  const first = wall - zoneOffset(wall, zone);
  const second = wall - zoneOffset(first, zone);
  if (second === first) {
    // Overlap check: an earlier offset may also be valid.
    const earlier = wall - zoneOffset(first - 3_600_000, zone);
    return zoneOffset(earlier, zone) === wall - earlier && earlier < first
      ? earlier
      : first;
  }
  return Math.min(first, second) === first ? second : first;
}

const isDateStyle = (v: unknown): v is DateStyle =>
  v === 'short' || v === 'medium' || v === 'long' || v === 'full';

/** Creates the built-in date and datetime column behaviour. */
export function createDateColumn(options: DateColumnOptions = {}): DateColumn {
  const type = options.type ?? 'datetime';
  if (type !== 'date' && type !== 'datetime')
    throw new GridConfigError('type', 'expected "date" or "datetime"');
  const style = options.dateFormat ?? 'medium';
  if (!isDateStyle(style))
    throw new GridConfigError(
      'dateFormat',
      'expected "short", "medium", "long" or "full"',
    );
  const inputFormat = options.inputFormat ?? 'utc';
  if (inputFormat !== 'utc' && inputFormat !== 'local')
    throw new GridConfigError('inputFormat', 'expected "utc" or "local"');
  const requested = options.timeZone ?? 'UTC';
  let zone = requested;
  try {
    if (requested === 'browser')
      zone = new Intl.DateTimeFormat().resolvedOptions().timeZone;
    new Intl.DateTimeFormat(undefined, { timeZone: zone });
  } catch {
    throw new GridConfigError('timeZone', `unknown time zone "${requested}"`);
  }
  const locale = options.locale;
  try {
    new Intl.DateTimeFormat(locale);
  } catch {
    throw new GridConfigError('locale', `invalid locale "${String(locale)}"`);
  }
  const relative = options.relativeTime === true;
  const invalidText = options.invalidText ?? 'Invalid date';
  const emptyText = options.emptyText ?? '\u2014';
  const now = options.now ?? (() => Date.now());
  const interval = Math.max(60_000, options.refreshIntervalMs ?? 60_000);
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });

  const parse = (raw: unknown): Parsed => {
    if (raw === null || raw === undefined || raw === '')
      return { kind: 'empty' };
    const bad: Parsed = { kind: 'invalid' };
    let ms: number;
    if (raw instanceof Date) ms = raw.getTime();
    else if (typeof raw === 'number') ms = raw;
    else if (typeof raw === 'string') {
      const m = ISO.exec(raw.trim());
      if (!m) return bad;
      const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
      const h = Number(m[4] ?? 0);
      const mi = Number(m[5] ?? 0);
      const s = Number(m[6] ?? 0);
      const f = Number((m[7] ?? '0').padEnd(3, '0'));
      if (mo < 1 || mo > 12 || h > 23 || mi > 59 || s > 59) return bad;
      const day = utc(y, mo, d);
      if (!Number.isFinite(day) || new Date(day).getUTCDate() !== d) return bad;
      if (m[4] === undefined) return { kind: 'calendar', ms: day };
      const wall = utc(y, mo, d, h, mi, s, f);
      const suffix = m[8];
      if (suffix === 'Z') ms = wall;
      else if (suffix !== undefined) {
        const digits = suffix.replace(':', '');
        const off =
          (Number(digits.slice(1, 3)) * 60 + Number(digits.slice(3, 5))) *
          60_000;
        ms = wall - (digits.startsWith('-') ? -off : off);
      } else if (inputFormat === 'utc') ms = wall;
      else ms = wallToInstant(wall, zone);
    } else return bad;
    return Number.isFinite(ms) && Number.isFinite(new Date(ms).getTime())
      ? { kind: 'instant', ms }
      : bad;
  };

  const absolute = (p: {
    kind: 'instant' | 'calendar';
    ms: number;
  }): string => {
    if (p.kind === 'calendar' || type === 'date')
      return dtf(locale, {
        dateStyle: style,
        timeZone: p.kind === 'calendar' ? 'UTC' : zone,
      }).format(new Date(p.ms));
    return dtf(locale, {
      dateStyle: style,
      timeStyle: style === 'short' ? 'short' : 'medium',
      timeZone: zone,
    }).format(new Date(p.ms));
  };

  const humanize = (p: {
    kind: 'instant' | 'calendar';
    ms: number;
  }): string => {
    const current = now();
    if (p.kind === 'calendar') {
      const today = Math.floor(current / 86_400_000) * 86_400_000;
      return rtf.format(Math.round((p.ms - today) / 86_400_000), 'day');
    }
    const s = (p.ms - current) / 1000;
    const a = Math.abs(s);
    if (a < 60) return rtf.format(0, 'second');
    if (a < 3600) return rtf.format(Math.round(s / 60), 'minute');
    if (a < 86_400) return rtf.format(Math.round(s / 3600), 'hour');
    const days = s / 86_400;
    if (Math.abs(days) < 30) return rtf.format(Math.round(days), 'day');
    if (Math.abs(days) < 365) return rtf.format(Math.round(days / 30), 'month');
    return rtf.format(Math.round(days / 365), 'year');
  };

  const display = (value: unknown): DateCellDisplay => {
    const p = parse(value);
    if (p.kind === 'empty')
      return {
        kind: 'empty',
        text: emptyText,
        label: 'empty',
        machine: '',
        title: '',
      };
    if (p.kind === 'invalid')
      return {
        kind: 'invalid',
        text: invalidText,
        label: invalidText,
        machine: '',
        title: '',
      };
    const abs = absolute(p);
    const iso = new Date(p.ms).toISOString();
    return {
      kind: p.kind,
      text: relative ? humanize(p) : abs,
      label: abs,
      machine: p.kind === 'calendar' ? iso.slice(0, 10) : iso,
      title: relative ? abs : '',
    };
  };

  const toInstant = (value: unknown): number | undefined => {
    const p = parse(value);
    return p.kind === 'instant' || p.kind === 'calendar' ? p.ms : undefined;
  };
  const compare = (left: unknown, right: unknown): number => {
    const a = toInstant(left);
    const b = toInstant(right);
    if (a === undefined || b === undefined)
      return a === b ? 0 : a === undefined ? 1 : -1;
    return a < b ? -1 : a > b ? 1 : 0;
  };

  const watched = new Map<HTMLElement, unknown>();
  const paint = (element: HTMLElement, value: unknown) => {
    const shown = display(value);
    element.textContent = shown.text;
    element.setAttribute('aria-label', shown.label);
    element.dataset.kind = shown.kind;
    if (shown.machine) element.dataset.value = shown.machine;
    else delete element.dataset.value;
    if (shown.title) element.title = shown.title;
    else element.removeAttribute('title');
  };
  let timer: ReturnType<typeof setInterval> | undefined;
  const stopTimer = () => {
    if (timer !== undefined) clearInterval(timer);
    timer = undefined;
  };
  const refresh = () => {
    for (const [element, value] of [...watched]) {
      if (!element.isConnected) watched.delete(element);
      else paint(element, value);
    }
  };

  return {
    type,
    getDisplay: display,
    toInstant,
    compare,
    sort(rows, getValue, direction = 'asc') {
      const sign = direction === 'desc' ? -1 : 1;
      return rows
        .map((row, index) => ({ row, index, value: getValue(row) }))
        .sort((x, y) => {
          const a = toInstant(x.value);
          const b = toInstant(y.value);
          if (a === undefined || b === undefined)
            return a === b ? x.index - y.index : a === undefined ? 1 : -1;
          return sign * compare(x.value, y.value) || x.index - y.index;
        })
        .map((entry) => entry.row);
    },
    renderCell(element, value) {
      paint(element, value);
      if (relative) watched.set(element, value);
    },
    refresh,
    startAutoRefresh() {
      stopTimer();
      timer = setInterval(refresh, interval);
      return stopTimer;
    },
    dispose() {
      stopTimer();
      watched.clear();
    },
  };
}
