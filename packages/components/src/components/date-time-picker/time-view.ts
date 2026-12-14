/** How a value is snapped to a step: to the nearest multiple, down, or up. */
export type WarDateTimePickerStepRounding = 'nearest' | 'floor' | 'ceil';

/** Snaps `value` to a multiple of `step`. */
export function snapToStep(
  value: number,
  step: number,
  rounding: WarDateTimePickerStepRounding = 'nearest',
): number {
  const size = Math.max(1, step);
  const fn =
    rounding === 'floor'
      ? Math.floor
      : rounding === 'ceil'
        ? Math.ceil
        : Math.round;
  return fn(value / size) * size;
}

/** Snaps a wall-clock instant to the time steps; the date part follows any carry. */
export function snapWall(
  wall: number,
  steps: { minute: number; second: number | undefined },
  rounding: WarDateTimePickerStepRounding,
): number {
  const unit = steps.second === undefined ? 60_000 : 1000;
  const size =
    (steps.second === undefined ? steps.minute : steps.second) * unit;
  const base =
    steps.second === undefined ? Math.floor(wall / 60_000) * 60_000 : wall;
  return snapToStep(base, size, rounding);
}

/** Minutes since midnight of an `HH:mm` text, or undefined. */
export function minutesOf(text: string | undefined): number | undefined {
  const match = /^(\d{1,2}):(\d{2})/.exec(text ?? '');
  if (!match) return undefined;
  const minutes = Number(match[1]) * 60 + Number(match[2]);
  return minutes >= 0 && minutes <= 24 * 60 ? minutes : undefined;
}

export interface TimeSlot {
  /** Minutes since midnight. */
  minutes: number;
  hour: number;
  minute: number;
}

/** Evenly spaced slots from `start` to `end` (inclusive), every `interval` minutes. */
export function timeSlots(
  interval: number,
  start = '00:00',
  end = '23:59',
): TimeSlot[] {
  const from = minutesOf(start) ?? 0;
  const to = minutesOf(end) ?? 24 * 60 - 1;
  const size = Math.max(1, Math.floor(interval));
  const slots: TimeSlot[] = [];
  for (let m = from; m <= to && m < 24 * 60; m += size)
    slots.push({ minutes: m, hour: Math.floor(m / 60), minute: m % 60 });
  return slots;
}

/** "1 h 30 min" style duration label for the gap between two slot times. */
export function durationLabel(minutes: number, locale?: string): string {
  const total = Math.abs(minutes);
  const h = Math.floor(total / 60);
  const m = total % 60;
  const unit = (value: number, name: 'hour' | 'minute'): string => {
    try {
      return new Intl.NumberFormat(locale, {
        style: 'unit',
        unit: name,
        unitDisplay: 'short',
      }).format(value);
    } catch {
      return `${value} ${name === 'hour' ? 'h' : 'min'}`;
    }
  };
  return [
    h > 0 ? unit(h, 'hour') : '',
    m > 0 || h === 0 ? unit(m, 'minute') : '',
  ]
    .filter(Boolean)
    .join(' ');
}
