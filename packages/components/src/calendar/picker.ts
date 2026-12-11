/** Pure date-picker maths: ranges, limits, presets, week selection, typed input, commit modes. */

const day = (d: Date): Date => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number): Date => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const pad = (n: number, w = 2): string => String(n).padStart(w, '0');

/** `YYYY-MM-DD` of a local date. */
export function calendarPickerIso(d: Date): string {
  return `${pad(d.getFullYear(), 4)}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export interface CalendarPickerLimits {
  min?: Date | null;
  max?: Date | null;
  isDisabled?: ((date: Date) => boolean) | null;
}

/** Whether a date can be picked under min/max and a disabled predicate. */
export function calendarPickerAllowed(date: Date, limits: CalendarPickerLimits = {}): boolean {
  const d = day(date);
  if (limits.min && d < day(limits.min)) return false;
  if (limits.max && d > day(limits.max)) return false;
  return !(limits.isDisabled && limits.isDisabled(d));
}

export interface CalendarDateRange {
  start: Date;
  end: Date;
}

/** Orders two clicks into a range. */
export function calendarPickerRange(a: Date, b: Date): CalendarDateRange {
  const x = day(a);
  const y = day(b);
  return x <= y ? { start: x, end: y } : { start: y, end: x };
}

/** Days in a range, inclusive. */
export function calendarRangeLength(range: CalendarDateRange): number {
  return Math.round((day(range.end).getTime() - day(range.start).getTime()) / 86_400_000) + 1;
}

export interface CalendarRangePolicy extends CalendarPickerLimits {
  minDays?: number;
  maxDays?: number;
  /** Reject ranges that contain a disabled day. */
  noDisabledInside?: boolean;
}

/** Validates a range against length limits and the disabled-span policy; returns the reason when invalid. */
export function calendarRangeError(range: CalendarDateRange, policy: CalendarRangePolicy = {}): string | null {
  const n = calendarRangeLength(range);
  if (policy.minDays !== undefined && n < policy.minDays) return 'too-short';
  if (policy.maxDays !== undefined && n > policy.maxDays) return 'too-long';
  if (!calendarPickerAllowed(range.start, policy) || !calendarPickerAllowed(range.end, policy)) return 'disabled-edge';
  if (policy.noDisabledInside) {
    for (let d = range.start; d <= range.end; d = addDays(d, 1)) if (!calendarPickerAllowed(d, policy)) return 'disabled-inside';
  }
  return null;
}

/** The pending range while hovering after the first click; null when no anchor is set. */
export function calendarHoverPreview(anchor: Date | null, hover: Date | null): CalendarDateRange | null {
  return anchor && hover ? calendarPickerRange(anchor, hover) : null;
}

/** Toggles a date in a multi-select list (sorted), honouring a maximum count. */
export function calendarToggleDate(selected: readonly Date[], date: Date, max?: number): Date[] {
  const key = calendarPickerIso(date);
  const has = selected.some((d) => calendarPickerIso(d) === key);
  if (has) return selected.filter((d) => calendarPickerIso(d) !== key);
  if (max !== undefined && selected.length >= max) return [...selected];
  return [...selected, day(date)].sort((a, b) => a.getTime() - b.getTime());
}

/** The week range containing a date for a first weekday (0 = Sunday). */
export function calendarPickerWeek(date: Date, firstDay = 0): CalendarDateRange {
  const lead = (date.getDay() - firstDay + 7) % 7;
  const start = addDays(day(date), -lead);
  return { start, end: addDays(start, 6) };
}

export type CalendarPresetId = 'today' | 'yesterday' | 'last7' | 'last30' | 'thisWeek' | 'thisMonth' | 'lastMonth';

/** Preset ranges relative to a reference date. */
export function calendarPreset(id: CalendarPresetId, reference: Date, firstDay = 0): CalendarDateRange {
  const t = day(reference);
  switch (id) {
    case 'today':
      return { start: t, end: t };
    case 'yesterday':
      return { start: addDays(t, -1), end: addDays(t, -1) };
    case 'last7':
      return { start: addDays(t, -6), end: t };
    case 'last30':
      return { start: addDays(t, -29), end: t };
    case 'thisWeek':
      return calendarPickerWeek(t, firstDay);
    case 'thisMonth':
      return { start: new Date(t.getFullYear(), t.getMonth(), 1), end: new Date(t.getFullYear(), t.getMonth() + 1, 0) };
    case 'lastMonth':
      return { start: new Date(t.getFullYear(), t.getMonth() - 1, 1), end: new Date(t.getFullYear(), t.getMonth(), 0) };
  }
}

/** Relative preset: `{ days: -7 }` to today, from a reference date. */
export function calendarRelativePreset(reference: Date, offsetDays: number, lengthDays = 1): CalendarDateRange {
  const start = addDays(day(reference), offsetDays);
  return { start, end: addDays(start, Math.max(1, lengthDays) - 1) };
}

/** Formats a date with `yyyy`, `yy`, `MM`, `dd` tokens. */
export function calendarPickerFormat(date: Date, format = 'yyyy-MM-dd'): string {
  return format
    .replace('yyyy', pad(date.getFullYear(), 4))
    .replace('yy', pad(date.getFullYear() % 100))
    .replace('MM', pad(date.getMonth() + 1))
    .replace('dd', pad(date.getDate()));
}

/** Parses typed text in the same token format; null when it does not match or is not a real date. */
export function calendarPickerParse(text: string, format = 'yyyy-MM-dd'): Date | null {
  const order: string[] = [];
  const pattern = format.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/yyyy|yy|MM|dd/g, (t) => {
    order.push(t);
    return t === 'yyyy' ? '(\\d{4})' : '(\\d{2})';
  });
  const m = new RegExp(`^${pattern}$`).exec(text.trim());
  if (!m) return null;
  let y = 0;
  let mo = 0;
  let d = 0;
  order.forEach((t, i) => {
    const v = Number(m[i + 1]);
    if (t === 'yyyy') y = v;
    else if (t === 'yy') y = 2000 + v;
    else if (t === 'MM') mo = v;
    else d = v;
  });
  const out = new Date(y, mo - 1, d);
  return out.getFullYear() === y && out.getMonth() === mo - 1 && out.getDate() === d ? out : null;
}

/** Combines a date with an `HH:MM` time. */
export function calendarCombineDateTime(date: Date, time: string): Date | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(time);
  if (!m || Number(m[1]) > 23 || Number(m[2]) > 59) return null;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), Number(m[1]), Number(m[2]));
}

export interface CalendarCommitState<T> {
  committed: T | null;
  pending: T | null;
}

/** Instant mode commits every change; apply mode holds it as pending until `apply`. */
export const calendarCommit = {
  change<T>(state: CalendarCommitState<T>, value: T | null, mode: 'instant' | 'apply'): CalendarCommitState<T> {
    return mode === 'instant' ? { committed: value, pending: null } : { committed: state.committed, pending: value };
  },
  apply<T>(state: CalendarCommitState<T>): CalendarCommitState<T> {
    return { committed: state.pending ?? state.committed, pending: null };
  },
  cancel<T>(state: CalendarCommitState<T>): CalendarCommitState<T> {
    return { committed: state.committed, pending: null };
  },
};

/** Clears a value when clearing is allowed; otherwise keeps it. */
export function calendarClear<T>(value: T | null, clearable: boolean): T | null {
  return clearable ? null : value;
}

/** Moves a focused date by a key; Page keys move months, shift+Page years. Returns null for other keys. */
export function calendarPickerKeyMove(date: Date, key: string, shift = false): Date | null {
  const d = day(date);
  switch (key) {
    case 'ArrowLeft': return addDays(d, -1);
    case 'ArrowRight': return addDays(d, 1);
    case 'ArrowUp': return addDays(d, -7);
    case 'ArrowDown': return addDays(d, 7);
    case 'PageUp': return new Date(d.getFullYear() + (shift ? -1 : 0), d.getMonth() + (shift ? 0 : -1), 1 * 0 + d.getDate());
    case 'PageDown': return new Date(d.getFullYear() + (shift ? 1 : 0), d.getMonth() + (shift ? 0 : 1), d.getDate());
    default: return null;
  }
}

/** Date-only value (`YYYY-MM-DD`) of an instant in a time zone, independent of the browser zone. */
export function calendarDateOnlyInZone(instant: Date, timeZone: string): string {
  const p: Record<string, string> = {};
  for (const x of new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(instant)) p[x.type] = x.value;
  return `${p.year}-${p.month}-${p.day}`;
}
