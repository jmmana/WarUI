import { getPrecision } from './time-millis.js';
import { parseIsoTime } from '@warlockcode/warui-core/datetime/plain-time';
import { formatJoinedValue, getValueDay } from './time-clock.js';
import { formatIsoDay } from './time-today.js';
import { getClock } from './time-zone.js';
import type { TimeFieldController } from './time-field-controller.js';

/** `setTime()`: the time part only. */
export function handleSetTime(
  time: TimeFieldController,
  text: string,
  silent = false,
): void {
  const { host, slots } = time;
  let seconds = parseIsoTime(text);
  if (seconds === undefined) {
    if (!silent) time.handleRefusal('parse');
    return;
  }
  let day = getValueDay(time.committed);
  if (!day && host.mode === 'datetime') day = formatIsoDay(getClock(host));
  const from = formatJoinedValue(day, seconds, getPrecision(host));
  const dated = host.mode === 'datetime' ? day : '';
  if (host.timeRetention === 'clamp' && !slots.isFree(dated, seconds))
    seconds = slots.getNearest(dated, seconds) ?? seconds;
  const value = formatJoinedValue(day, seconds, getPrecision(host));
  const next = time.compose(value);
  if (silent) {
    time.checked = next;
    host.value = next;
    return;
  }
  if (value !== from) time.adjusted = { from, to: value };
  host.commit(next);
  time.notice = '';
}
