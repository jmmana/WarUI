/** Pure keyboard navigation for the month and time-grid cursors (CALE-A17-F03..F05). */

export interface Cursor {
  /** `YYYY-MM-DD`. */
  readonly date: string;
  /** Minutes since midnight; `null` in the month view. */
  readonly minutes: number | null;
}

export interface NavContext {
  readonly rtl: boolean;
  readonly slotMinutes: number;
  readonly minMinutes: number;
  readonly maxMinutes: number;
  /** Visible column dates, time grid only. */
  readonly days: readonly string[];
}

const pad = (n: number): string => String(n).padStart(2, '0');

export function addDays(iso: string, delta: number): string {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  const date = new Date(y, m - 1, d + delta);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function addMonths(iso: string, delta: number): string {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  const target = new Date(y, m - 1 + delta, 1);
  const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  return `${target.getFullYear()}-${pad(target.getMonth() + 1)}-${pad(Math.min(d, last))}`;
}

export function weekdayOf(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  return new Date(y, m - 1, d).getDay();
}

/** Month cursor: arrows, Home/End within the week, PageUp/PageDown by month (Shift: year). */
export function moveMonth(cursor: Cursor, key: string, shift: boolean, rtl: boolean): Cursor | null {
  const horizontal = rtl ? -1 : 1;
  switch (key) {
    case 'ArrowRight': return { date: addDays(cursor.date, horizontal), minutes: null };
    case 'ArrowLeft': return { date: addDays(cursor.date, -horizontal), minutes: null };
    case 'ArrowDown': return { date: addDays(cursor.date, 7), minutes: null };
    case 'ArrowUp': return { date: addDays(cursor.date, -7), minutes: null };
    case 'Home': return { date: addDays(cursor.date, -weekdayOf(cursor.date)), minutes: null };
    case 'End': return { date: addDays(cursor.date, 6 - weekdayOf(cursor.date)), minutes: null };
    case 'PageDown': return { date: addMonths(cursor.date, shift ? 12 : 1), minutes: null };
    case 'PageUp': return { date: addMonths(cursor.date, shift ? -12 : -1), minutes: null };
    default: return null;
  }
}

/** Time-grid cursor: up/down by slot, left/right by visible column, Home/End to the window edges. */
export function moveTimeGrid(cursor: Cursor, key: string, ctx: NavContext): Cursor | null {
  const minutes = cursor.minutes ?? ctx.minMinutes;
  const lastSlot = ctx.maxMinutes - ctx.slotMinutes;
  const index = ctx.days.indexOf(cursor.date);
  const step = (delta: number): Cursor | null => {
    const next = ctx.days[index + delta];
    return next === undefined ? null : { date: next, minutes };
  };
  const horizontal = ctx.rtl ? -1 : 1;
  switch (key) {
    case 'ArrowDown': return { date: cursor.date, minutes: Math.min(minutes + ctx.slotMinutes, lastSlot) };
    case 'ArrowUp': return { date: cursor.date, minutes: Math.max(minutes - ctx.slotMinutes, ctx.minMinutes) };
    case 'ArrowRight': return step(horizontal);
    case 'ArrowLeft': return step(-horizontal);
    case 'Home': return { date: cursor.date, minutes: ctx.minMinutes };
    case 'End': return { date: cursor.date, minutes: lastSlot };
    default: return null;
  }
}
