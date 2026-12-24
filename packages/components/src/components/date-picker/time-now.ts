import { getPrecision } from './time-millis.js';
import { formatJoinedValue } from './time-clock.js';
import { formatIsoDay } from './time-today.js';
import { getClock } from './time-zone.js';
import type { TimeFieldController } from './time-field-controller.js';

export interface NowTarget {
  day: string;
  seconds: number;
}

/** The current time on the step, as `nowRounding` says; undefined when it cannot be chosen. */
export function getNowTarget(time: TimeFieldController): NowTarget | undefined {
  const { host, slots } = time;
  const now = getClock(host);
  const unit = host.showSeconds
    ? Math.max(1, host.secondStep)
    : Math.max(1, host.minuteStep) * 60;
  let seconds =
    now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const rounding = host.nowRounding;
  if (rounding === 'none') seconds -= seconds % (host.showSeconds ? 1 : 60);
  else {
    const round =
      rounding === 'floor'
        ? Math.floor
        : rounding === 'ceil'
          ? Math.ceil
          : Math.round;
    seconds = round(seconds / unit) * unit;
  }
  if (seconds >= 86_400) {
    if (host.mode === 'datetime') {
      now.setDate(now.getDate() + 1);
      seconds -= 86_400;
    } else seconds = slots.getFreeTimes('').at(-1) ?? 86_400 - unit;
  }
  const day = host.mode === 'datetime' ? formatIsoDay(now) : '';
  if (day && host['findDateProblem'](day)) return undefined;
  return slots.isFree(day, seconds) ? { day, seconds } : undefined;
}

/** Sets the current time: `war-now-click` comes before the change. */
export function handleNow(time: TimeFieldController): void {
  const target = getNowTarget(time);
  if (!target || !time.host.isEditable) return;
  time.host['emit']('now-click', undefined);
  time.draft.handleChange(
    formatJoinedValue(target.day, target.seconds, getPrecision(time.host)),
  );
}
