import type { ReactiveController, ReactiveControllerHost } from 'lit';

type Style = 'full' | 'long' | 'medium' | 'short';
const STYLES: readonly string[] = ['full', 'long', 'medium', 'short'];
const style = (value: unknown): Style | undefined =>
  typeof value === 'string' && STYLES.includes(value)
    ? (value as Style)
    : undefined;

/** Formats a number with Intl.NumberFormat; an invalid currency or value falls back safely. Empty text when not a number. */
export function numberText(
  value: unknown,
  locale: string,
  options: Intl.NumberFormatOptions = {},
): string {
  if (value === '' || value === null || value === undefined) return '';
  const number =
    typeof value === 'number'
      ? value
      : typeof value === 'string'
        ? Number(value.trim())
        : Number.NaN;
  if (!Number.isFinite(number)) return '';
  try {
    return new Intl.NumberFormat(locale, options).format(number);
  } catch {
    return new Intl.NumberFormat(locale).format(number);
  }
}

export interface DateOptions {
  timeZone?: string;
  calendar?: string;
  dateStyle?: string;
  timeStyle?: string;
}

/** Parses a Date, timestamp or ISO string; undefined when invalid. */
export function toDate(value: unknown): Date | undefined {
  if (value === '' || value === null || value === undefined) return undefined;
  const date =
    value instanceof Date
      ? value
      : typeof value === 'number'
        ? new Date(value)
        : typeof value === 'string'
          ? new Date(value.trim())
          : new Date(Number.NaN);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

/** Formats a date with Intl.DateTimeFormat; invalid time zones or calendars fall back to the runtime defaults. */
export function dateText(
  value: unknown,
  locale: string,
  options: DateOptions = {},
): string {
  const date = toDate(value);
  if (!date) return '';
  const dateStyle = style(options.dateStyle);
  const timeStyle = style(options.timeStyle);
  const base: Intl.DateTimeFormatOptions = {
    dateStyle: dateStyle ?? (timeStyle ? undefined : 'medium'),
    timeStyle,
  };
  const attempts: Intl.DateTimeFormatOptions[] = [
    {
      ...base,
      timeZone: options.timeZone || undefined,
      calendar: options.calendar || undefined,
    },
    { ...base, timeZone: options.timeZone || undefined },
    { ...base, calendar: options.calendar || undefined },
    base,
  ];
  for (const attempt of attempts) {
    try {
      return new Intl.DateTimeFormat(locale, attempt).format(date);
    } catch {
      // Try the next, more defensive option set.
    }
  }
  return '';
}

/** Tracks IME composition in the document and defers work until it ends. */
export class CompositionGuard implements ReactiveController {
  private composing = false;
  private queue: Array<() => void> = [];

  constructor(
    private readonly host: ReactiveControllerHost & { ownerDocument: Document },
    private readonly onEnd: () => void = () => {},
  ) {
    host.addController(this);
  }

  get active(): boolean {
    return this.composing;
  }

  /** Runs now, or after the composition ends. */
  defer(work: () => void): void {
    if (this.composing) this.queue.push(work);
    else work();
  }

  private readonly start = (): void => {
    this.composing = true;
  };
  private readonly end = (): void => {
    this.composing = false;
    const work = this.queue;
    this.queue = [];
    for (const item of work) item();
    this.onEnd();
  };

  hostConnected(): void {
    const doc = this.host.ownerDocument;
    doc.addEventListener('compositionstart', this.start, true);
    doc.addEventListener('compositionend', this.end, true);
  }

  hostDisconnected(): void {
    const doc = this.host.ownerDocument;
    doc.removeEventListener('compositionstart', this.start, true);
    doc.removeEventListener('compositionend', this.end, true);
    this.composing = false;
    this.queue = [];
  }
}

/** Cultural conventions by language; languages without an entry keep the default (primary first). */
const ACTION_ORDER: Readonly<Record<string, 'primary-first' | 'primary-last'>> =
  { ja: 'primary-first', ko: 'primary-first', zh: 'primary-first' };

/** Resolves the action order: an explicit value wins, then the convention of the language, then primary first. */
export function resolveActionOrder(
  explicit: unknown,
  locale: string,
): 'primary-first' | 'primary-last' {
  if (explicit === 'primary-first' || explicit === 'primary-last')
    return explicit;
  const language = locale.split('-')[0] ?? '';
  return Object.hasOwn(ACTION_ORDER, language)
    ? (ACTION_ORDER[language] ?? 'primary-first')
    : 'primary-first';
}
