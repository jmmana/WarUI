import { monthNames, dayPeriods } from './format.js';
import { wallParts } from './zone.js';
import { type SegmentKind, pad } from './segments-pattern.js';
import type { SegmentEditorHost } from './segments-host.js';

/** Loads the segments from a wall time (or empties them). */
export function load(host: SegmentEditorHost, wall: number | null): void {
    host.values = {};
    host.buffer = '';
    host.letters = '';
    if (wall === null) return;
    const p = wallParts(wall);
    const kinds = new Set(host.segments.map((s) => s.kind));
    const set = (kind: SegmentKind, value: number): void => {
      if (kinds.has(kind)) host.values[kind] = value;
    };
    set('year', p.year);
    set('month', p.month);
    set('monthName', p.month);
    set('day', p.day);
    set('hour', host.hasPeriod ? p.hour % 12 || 12 : p.hour);
    set('period', p.hour >= 12 ? 1 : 0);
    set('minute', p.minute);
    set('second', p.second);
    set('millisecond', p.millisecond);
    if (host.segments.some((s) => s.token === 'yy')) host.values.year = p.year;
  }

/** The 24-hour hour of the current values, when determinable. */
export function hour24(host: SegmentEditorHost): number | undefined {
    const h = host.values.hour;
    if (h === undefined) return undefined;
    if (!host.hasPeriod) return h;
    const pm = host.values.period;
    return pm === undefined ? undefined : (h % 12) + (pm === 1 ? 12 : 0);
  }

/** The values as parts for the picker (hour is 24-hour; month name folds into month). */
export function parts(host: SegmentEditorHost): {
    year?: number;
    month?: number;
    day?: number;
    hour?: number;
    minute?: number;
    second?: number;
    millisecond?: number;
    quarter?: number;
    week?: number;
    weekYear?: number;
  } {
    const v = host.values;
    const out: ReturnType<SegmentEditorHost['parts']> = {};
    if (v.year !== undefined) out.year = v.year;
    const month = v.month ?? v.monthName;
    if (month !== undefined) out.month = month;
    if (v.day !== undefined) out.day = v.day;
    const hour = hour24(host);
    if (hour !== undefined) out.hour = hour;
    if (v.minute !== undefined) out.minute = v.minute;
    if (v.second !== undefined) out.second = v.second;
    if (v.millisecond !== undefined) out.millisecond = v.millisecond;
    if (v.quarter !== undefined) out.quarter = v.quarter;
    if (v.week !== undefined) out.week = v.week;
    if (v.weekYear !== undefined) out.weekYear = v.weekYear;
    return out;
  }

/** A readout like `{month: 3, day: 14, year: null}` for partial entry. */
export function partial(host: SegmentEditorHost): Record<string, number | null> {
    const out: Record<string, number | null> = {};
    for (const i of host.editable()) {
      const kind = host.segments[i]?.kind;
      if (kind) out[kind] = host.values[kind] ?? null;
    }
    return out;
  }

/** Display text of one segment, with a placeholder when empty. */
export function segmentText(host: SegmentEditorHost, index: number): string {
    const s = host.segments[index];
    if (!s) return '';
    if (s.literal) return s.token;
    const value = s.kind ? host.values[s.kind] : undefined;
    if (s.kind === 'monthName') {
      if (value === undefined) return s.token === 'MMMM' ? 'month' : 'mon';
      return (
        monthNames(host.options.locale, s.token === 'MMMM' ? 'long' : 'short')[
          value - 1
        ] ?? ''
      );
    }
    if (s.kind === 'period') {
      const names = dayPeriods(
        host.options.locale,
        host.options.meridiemLabels,
      );
      const text =
        value === undefined ? 'am/pm' : value === 1 ? names.pm : names.am;
      return s.token === 'A'
        ? text.toLocaleUpperCase(host.options.locale)
        : text;
    }
    if (value === undefined)
      return s.token.length > 1
        ? s.token.toLowerCase().replace(/(.)\1*/, (m) => m)
        : s.token;
    return s.token === 'yy'
      ? pad(value % 100, 2)
      : pad(value, s.digits === 4 ? 4 : s.token.length === 1 ? 1 : s.digits);
  }
