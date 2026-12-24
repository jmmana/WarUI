import {
  isTimeInRange,
  parseIsoTime,
  toIsoTime,
} from '@warlockcode/warui-core/datetime/plain-time';
import { devWarn } from '../../base/dev-warn.js';
import { getWallText } from './time-zone.js';
import { isRefusedByGap } from './time-dst.js';
import type { WarDatePicker } from './war-date-picker.js';

export type TimeRefusal = 'minTime' | 'maxTime' | 'disabled';

/** A step that divides its unit evenly; any other is refused with a warning. */
export function getCheckedStep(step: number, size: number): number {
  if (Number.isInteger(step) && step > 0 && size % step === 0) return step;
  devWarn(
    'war-date-picker',
    `a step of ${step} does not divide ${size}; 1 is used`,
  );
  return 1;
}

/** The values of one unit on its step. */
export function getStepValues(step: number, size: number): number[] {
  const by = getCheckedStep(step, size);
  return Array.from({ length: size / by }, (_, i) => i * by);
}

/** `HH:mm`, where `24:00` is the end of the day. */
export const parseBound = (text: string): number | undefined =>
  text === '24:00' ? 86_400 : parseIsoTime(text);

/** A moment as `YYYY-MM-DDTHH:mm:ss`; a bare day takes the given time. */
const getFullMoment = (text: string, time: string): string => {
  const full = text.length === 10 ? `${text}T${time}` : text;
  return full.length === 16 ? `${full}:00` : full;
};

/** Whether a moment is before `minDateTime` or after `maxDateTime`. */
function getBoundRefusal(
  host: WarDatePicker,
  day: string,
  seconds: number,
): TimeRefusal | undefined {
  const at = `${day}T${toIsoTime(seconds, true)}`;
  const min = host.minDateTime && getWallText(host, host.minDateTime);
  const max = host.maxDateTime && getWallText(host, host.maxDateTime);
  if (min && at < getFullMoment(min, '00:00:00')) return 'minTime';
  if (max && at > getFullMoment(max, '23:59:59')) return 'maxTime';
  return undefined;
}

/** Why a time of a day cannot be chosen, if it cannot. */
export function getTimeRefusal(
  host: WarDatePicker,
  day: string,
  seconds: number,
): TimeRefusal | undefined {
  const outside = day ? getBoundRefusal(host, day, seconds) : undefined;
  if (outside) return outside;
  const min = parseIsoTime(host.minTime);
  const max = parseIsoTime(host.maxTime);
  if (!isTimeInRange(seconds, min, max))
    return min !== undefined &&
      seconds < min &&
      (max === undefined || min <= max)
      ? 'minTime'
      : 'maxTime';
  const inRange = host.disabledTimes.some(({ from, to }) => {
    const start = parseBound(from);
    const end = parseBound(to);
    return (
      start !== undefined &&
      end !== undefined &&
      seconds >= start &&
      seconds < end
    );
  });
  return inRange ||
    isRefusedByGap(host, day, seconds) ||
    isRefusedByCallback(host, day, seconds)
    ? 'disabled'
    : undefined;
}

/** Whether `isTimeDisabled` refuses a time; one that throws refuses nothing. */
export function isRefusedByCallback(
  host: WarDatePicker,
  day: string,
  seconds: number,
): boolean {
  if (!host.isTimeDisabled) return false;
  const time = toIsoTime(seconds, host.showSeconds);
  try {
    return host.isTimeDisabled(
      day ? `${day}T${time}` : time,
      host.showSeconds ? 'second' : 'minute',
    );
  } catch (error) {
    devWarn('war-date-picker', `isTimeDisabled threw: ${String(error)}`);
    return false;
  }
}
