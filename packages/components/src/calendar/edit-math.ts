import { businessRanges, insideBusiness, type BusinessSettings } from './business-hours.js';
import type { EditChange } from './extra-options.js';

/** Pure move, resize and validation rules for event editing (CALE-A12). */

export type EditKind = EditChange['kind'];

const MINUTE = 60_000;

export function snap(minutes: number, step: number): number {
  return Math.round(minutes / step) * step;
}

export interface DragInput {
  readonly kind: EditKind;
  readonly start: Date;
  readonly end: Date;
  /** Whole days moved (move only). */
  readonly days: number;
  /** Raw minutes moved vertically, before snapping. */
  readonly minutes: number;
  /** Snap step in minutes. */
  readonly step: number;
  /** Month and all-day drags keep their time of day. */
  readonly wholeDays?: boolean;
}

/** New start and end for a drag; resizing never inverts the event (minimum one step). */
export function applyDrag(input: DragInput): { start: Date; end: Date } {
  const { start, end, step } = input;
  const dayShift = (date: Date, days: number): Date =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate() + days, date.getHours(), date.getMinutes(), date.getSeconds(), date.getMilliseconds());
  const shift = input.wholeDays ? 0 : snap(input.minutes, step);
  if (input.kind === 'move') {
    const s = new Date(dayShift(start, input.days).getTime() + shift * MINUTE);
    const e = new Date(dayShift(end, input.days).getTime() + shift * MINUTE);
    return { start: s, end: e };
  }
  if (input.kind === 'resize-end') {
    const raw = end.getTime() + shift * MINUTE;
    return { start, end: new Date(Math.max(raw, start.getTime() + step * MINUTE)) };
  }
  const raw = start.getTime() + shift * MINUTE;
  return { start: new Date(Math.min(raw, end.getTime() - step * MINUTE)), end };
}

export interface Constraints {
  readonly minDuration: number | null;
  readonly maxDuration: number | null;
  readonly business: BusinessSettings | null;
  readonly overlap: boolean;
  readonly others: readonly { id: string; start: Date; end: Date }[];
  readonly id: string;
  readonly allDay: boolean;
}

export type Rejection = 'min-duration' | 'max-duration' | 'business-hours' | 'overlap';

const iso = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const minutesOfDay = (d: Date): number => d.getHours() * 60 + d.getMinutes();

/** First rule the new range breaks, or `null` when it is allowed. */
export function validateRange(start: Date, end: Date, c: Constraints): Rejection | null {
  const minutes = (end.getTime() - start.getTime()) / MINUTE;
  if (!c.allDay) {
    if (c.minDuration !== null && minutes < c.minDuration) return 'min-duration';
    if (c.maxDuration !== null && minutes > c.maxDuration) return 'max-duration';
    if (c.business) {
      const day = iso(start);
      const lastDay = iso(new Date(end.getTime() - 1));
      if (day !== lastDay) return 'business-hours';
      if (!insideBusiness(businessRanges(c.business, day), minutesOfDay(start), minutesOfDay(start) + minutes)) {
        return 'business-hours';
      }
    }
  }
  if (!c.overlap) {
    for (const other of c.others) {
      if (other.id === c.id) continue;
      if (start < other.end && end > other.start) return 'overlap';
    }
  }
  return null;
}
