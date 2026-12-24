import { getPrecision } from './time-millis.js';
import { formatJoinedValue, getValueSeconds } from './time-clock.js';
import { getNowTarget } from './time-now.js';
import { getSnapped, isOnStep } from './time-steps.js';
import { formatClock } from './time-text.js';
import type { TimeFieldController } from './time-field-controller.js';

/** The time of a day picked while there is none: `defaultTime`, on a free step. */
function getDefaultSeconds(time: TimeFieldController, day: string): number {
  const { host, slots } = time;
  const end =
    host.selectionMode === 'range' && (host.activeEndpoint ?? 'start');
  const text =
    (end === 'start' && host.defaultStartTime) ||
    (end === 'end' && host.defaultEndTime) ||
    host.defaultTime;
  const wanted =
    text === 'now'
      ? (getNowTarget(time)?.seconds ?? 0)
      : (getValueSeconds(text ?? '') ?? 0);
  const offStep = host.stepStrict === 'round' && !isOnStep(host, wanted);
  if (!offStep && slots.isFree(day, wanted)) return wanted;
  const rounding = offStep ? (host.stepRounding ?? 'nearest') : 'ceil';
  return getSnapped(slots, day, wanted, rounding) ?? wanted;
}

/** The time a picked day takes, and the one it wanted. */
function getDayTime(
  time: TimeFieldController,
  day: string,
): { wanted: number; next: number | undefined } {
  const { host, slots } = time;
  const before = getValueSeconds(time.current);
  const wanted = before ?? getDefaultSeconds(time, day);
  const policy = host.timeRetention;
  if (before !== undefined && policy === 'reset')
    return { wanted, next: getDefaultSeconds(time, day) };
  if (before !== undefined && policy === 'clear')
    return { wanted, next: undefined };
  if (policy === 'clamp' && !slots.isFree(day, wanted))
    return { wanted, next: slots.getNearest(day, wanted) };
  return { wanted, next: wanted };
}

/** A new day: `timeRetention` decides the time. */
export function handleDayPick(time: TimeFieldController, day: string): void {
  const { host } = time;
  if (host.mode === 'time' || !host.isEditable) return;
  const { wanted, next } = getDayTime(time, day);
  const from = formatJoinedValue(day, wanted, getPrecision(host));
  const value = formatJoinedValue(day, next, getPrecision(host));
  const moved = host.timeRetention === 'clamp' && next !== wanted;
  if (moved) time.adjusted = { from, to: value };
  const done = time.draft.handleChange(value);
  time.adjusted = undefined;
  if (!done || !moved) return;
  time.notice =
    next === undefined
      ? host.text('Unavailable')
      : host.text('TimeAdjusted', { time: formatClock(host, next) });
}
