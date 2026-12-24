import { DAY_MS, addUnits } from './period.js';
import { partsToWall, wallParts } from './zone.js';
import { type SegmentKind } from './segments-pattern.js';
import { load, parts } from './segments-format.js';
import type { SegmentEditorHost } from './segments-host.js';

export function stepSize(host: SegmentEditorHost, kind: SegmentKind): number {
    if (kind === 'minute') return Math.max(1, host.options.minuteStep ?? 1);
    if (kind === 'second') return Math.max(1, host.options.secondStep ?? 1);
    return 1;
  }

export function pageSize(host: SegmentEditorHost, kind: SegmentKind): number {
    const configured = host.options.pageStep?.[kind];
    if (configured !== undefined) return configured;
    return kind === 'minute' || kind === 'second'
      ? 10
      : kind === 'year'
        ? 10
        : kind === 'millisecond'
          ? 100
          : kind === 'day'
            ? 7
            : 3;
  }

/** Wall time of the complete values, or undefined. */
export function toWall(host: SegmentEditorHost): number | undefined {
    const p = parts(host);
    if (p.year === undefined || p.month === undefined || p.day === undefined)
      return undefined;
    return partsToWall({
      year: p.year,
      month: p.month,
      day: p.day,
      hour: p.hour ?? 0,
      minute: p.minute ?? 0,
      second: p.second ?? 0,
      millisecond: p.millisecond ?? 0,
    });
  }

/**
   * Steps the active segment by `direction` times its step (or its page step). Returns false when
   * nothing changed, for example when a bound stopped the step.
   */
export function step(host: SegmentEditorHost, direction: 1 | -1, page = false): boolean {
    const s = host.activeSegment;
    const kind = s?.kind;
    if (!s || !kind) return false;
    const size =
      (page ? pageSize(host, kind) : 1) * stepSize(host, kind) * direction;
    const before = JSON.stringify(host.values);
    host.buffer = '';
    if (host.values[kind] === undefined) {
      host.values[kind] = seed(host, kind, direction);
      clampDay(host, kind);
      return JSON.stringify(host.values) !== before;
    }
    if (kind === 'period') {
      host.values.period = host.values.period === 1 ? 0 : 1;
      return true;
    }
    const current = host.values[kind];
    let next = current + size;
    const mode = host.options.segmentWrap ?? 'wrap';
    const over = next > s.max || next < s.min;
    if (over && mode === 'roll') {
      const wall = toWall(host);
      if (wall !== undefined) return roll(host, kind, size, wall);
    }
    if (over) {
      const span = s.max - s.min + 1;
      next =
        mode === 'clamp'
          ? Math.min(s.max, Math.max(s.min, next))
          : ((((next - s.min) % span) + span) % span) + s.min;
    }
    if (kind === 'minute' || kind === 'second') {
      const step = stepSize(host, kind);
      if (!over && step > 1) next = Math.round(next / step) * step;
    }
    if (next === current) return false;
    const previous = host.values[kind];
    const day = host.values.day;
    host.values[kind] = next;
    clampDay(host, kind);
    if (outOfBounds(host)) {
      if (day !== undefined) host.values.day = day;
      if (previous === undefined) delete host.values[kind];
      else host.values[kind] = previous;
      return false;
    }
    return true;
  }

/** A month or year step never leaves a day the month does not have. */
function clampDay(host: SegmentEditorHost, kind: SegmentKind): void {
  if (kind !== 'year' && kind !== 'month' && kind !== 'monthName') return;
  const { year, month, day } = parts(host);
  if (day === undefined || month === undefined) return;
  // Leap years repeat every 400, so small years need no special date.
  const last = new Date(Date.UTC(2000 + ((year ?? 0) % 400), month, 0)).getUTCDate();
  if (day > last) host.values.day = last;
}

export function seed(host: SegmentEditorHost, kind: SegmentKind, direction: 1 | -1): number {
    const reference = host.options.reference?.();
    const s = host.segments.find((x) => x.kind === kind);
    if (reference !== undefined) {
      const p = wallParts(reference);
      const map: Partial<Record<SegmentKind, number>> = {
        year: p.year,
        month: p.month,
        monthName: p.month,
        day: p.day,
        hour: host.hasPeriod ? p.hour % 12 || 12 : p.hour,
        minute: p.minute,
        second: p.second,
        millisecond: p.millisecond,
        period: p.hour >= 12 ? 1 : 0,
        quarter: Math.ceil(p.month / 3),
      };
      const v = map[kind];
      if (v !== undefined) return v;
    }
    return direction === 1 ? (s?.min ?? 0) : (s?.max ?? 0);
  }

export function roll(host: SegmentEditorHost, kind: SegmentKind, size: number, wall: number): boolean {
    let next: number;
    switch (kind) {
      case 'year':
        next = addUnits(wall, size, 'year');
        break;
      case 'month':
      case 'monthName':
        next = addUnits(wall, size, 'month');
        break;
      case 'day':
        next = wall + size * DAY_MS;
        break;
      case 'hour':
        next = wall + size * 3_600_000;
        break;
      case 'minute':
        next = wall + size * 60_000;
        break;
      case 'second':
        next = wall + size * 1000;
        break;
      case 'millisecond':
        next = wall + size;
        break;
      default:
        return false;
    }
    const { min, max } = host.options.bounds ?? {};
    if ((max !== undefined && next > max) || (min !== undefined && next < min))
      return false;
    const active = host.active;
    load(host, next);
    host.active = active;
    return true;
  }

export function outOfBounds(host: SegmentEditorHost): boolean {
    const { min, max } = host.options.bounds ?? {};
    if (min === undefined && max === undefined) return false;
    const wall = toWall(host);
    if (wall === undefined) return false;
    return (
      (max !== undefined && wall > max) || (min !== undefined && wall < min)
    );
  }
