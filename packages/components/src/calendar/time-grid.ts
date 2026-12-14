/** Pure time-axis geometry for the WarCalendar week and day views. */

export const MINUTES_PER_DAY = 1440;

export interface SlotGeometry {
  readonly slotMinutes: number;
  /** Height of one slot in px. */
  readonly slotHeight: number;
  /** Minutes at the top of the axis (`slotMinTime`); defaults to 0. */
  readonly origin?: number;
}

export function isValidSlotMinutes(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value > 0 &&
    MINUTES_PER_DAY % value === 0
  );
}

export function slotCount(slotMinutes: number): number {
  return MINUTES_PER_DAY / slotMinutes;
}

/** Parses `'HH:MM'`, a number of minutes or a Date into minutes since midnight. */
export function parseTime(input: unknown): number | null {
  if (typeof input === 'number') {
    return Number.isFinite(input) ? input : null;
  }
  if (input instanceof Date) {
    return Number.isNaN(input.getTime())
      ? null
      : input.getHours() * 60 + input.getMinutes();
  }
  if (typeof input !== 'string') return null;
  const match = /^(\d{1,2}):(\d{2})$/.exec(input.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours <= 24 && minutes < 60 && hours * 60 + minutes <= MINUTES_PER_DAY
    ? hours * 60 + minutes
    : null;
}

export function formatTime(minutes: number): string {
  const clamped = Math.round(clampTime(minutes));
  const h = Math.floor(clamped / 60) % 24;
  return `${String(h).padStart(2, '0')}:${String(clamped % 60).padStart(2, '0')}`;
}

/** Clamps to the nearest edge of the visible day. */
export function clampTime(minutes: number): number {
  return Math.min(Math.max(minutes, 0), MINUTES_PER_DAY);
}

/** Pixel offset of a time from the top of the slot area. */
export function timeToOffset(minutes: number, geometry: SlotGeometry): number {
  const origin = geometry.origin ?? 0;
  return (Math.max(clampTime(minutes) - origin, 0) / geometry.slotMinutes) * geometry.slotHeight;
}

export function offsetToTime(offset: number, geometry: SlotGeometry): number {
  return clampTime((Math.max(offset, 0) / geometry.slotHeight) * geometry.slotMinutes + (geometry.origin ?? 0));
}

/** Time range covered by a viewport of `viewportHeight` px scrolled by `scrollTop`. */
export function visibleRange(
  scrollTop: number,
  viewportHeight: number,
  geometry: SlotGeometry,
  inset = 0,
): { start: number; end: number } {
  const top = Math.max(scrollTop - inset, 0);
  return {
    start: offsetToTime(top, geometry),
    end: offsetToTime(top + viewportHeight, geometry),
  };
}

export type ScrollPreservation = 'time' | 'pixel' | 'reset';

/**
 * Scroll offset to apply after a re-render. `previousTop` and `previousTime`
 * come from before the render; `initialTime` is the configured start time.
 */
export function preservedOffset(
  policy: ScrollPreservation,
  previous: { top: number; time: number },
  next: SlotGeometry,
  initialTime: number | null,
): number {
  if (policy === 'pixel') return previous.top;
  if (policy === 'time') return timeToOffset(previous.time, next);
  return initialTime === null ? 0 : timeToOffset(initialTime, next);
}
