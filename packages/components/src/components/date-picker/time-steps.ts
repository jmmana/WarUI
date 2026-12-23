import { getValueSeconds } from './time-clock.js';
import type { TimeSlots } from './time-slots.js';
import type { WarDatePicker } from './war-date-picker.js';

/** Whether every part of a time sits on its step. */
export function isOnStep(host: WarDatePicker, seconds: number): boolean {
  const minute = Math.floor(seconds / 60) % 60;
  const second = seconds % 60;
  const noMinutes = host.showMinutes === false && !host.showSeconds;
  return (
    Math.floor(seconds / 3600) % (host.hourStep || 1) === 0 &&
    (noMinutes ? minute === 0 : minute % (host.minuteStep || 1) === 0) &&
    (!host.showSeconds || second % (host.secondStep || 1) === 0)
  );
}

/** The free time on the step nearest to a time, or in the asked direction. */
export function getSnapped(
  slots: TimeSlots,
  day: string,
  seconds: number,
  rounding: 'nearest' | 'floor' | 'ceil',
): number | undefined {
  if (rounding === 'nearest') return slots.getNearest(day, seconds);
  const free = slots.getFreeTimes(day);
  if (rounding === 'floor')
    return free.filter((at) => at <= seconds).at(-1) ?? free[0];
  return free.find((at) => at >= seconds) ?? free.at(-1);
}

/** The value with its time moved to the step when `stepStrict` rounds. */
export function getRoundedValue(
  host: WarDatePicker,
  slots: TimeSlots,
  value: string,
): number | undefined {
  const seconds = getValueSeconds(value);
  if (host.stepStrict !== 'round' || seconds === undefined) return undefined;
  if (isOnStep(host, seconds)) return undefined;
  const day = host.mode === 'datetime' ? value.slice(0, 10) : '';
  return getSnapped(slots, day, seconds, host.stepRounding ?? 'nearest');
}
