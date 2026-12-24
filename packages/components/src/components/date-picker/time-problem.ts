import { getValueDay, getValueSeconds } from './time-clock.js';
import { getTimeRefusal } from './time-limits.js';
import { isOnStep } from './time-steps.js';
import type { TimeFieldController } from './time-field-controller.js';
import type { DateFieldProblem } from '../../date-fields/field-types.js';

/** Why the field does not accept a value, if it does not. */
export function getTimeProblem(
  time: TimeFieldController,
  value: string,
): DateFieldProblem | undefined {
  const { host } = time;
  const day = getValueDay(value);
  const seconds = getValueSeconds(value);
  const dated = host.mode === 'datetime';
  if (seconds === undefined || (dated && !day))
    return {
      flags: { badInput: true },
      message: host.text('BadTime', {
        example: time.formatValue(time.example),
      }),
    };
  const dayProblem = dated ? host['findDateProblem'](day) : undefined;
  if (dayProblem) return dayProblem;
  if (host.stepStrict === 'reject' && !isOnStep(host, seconds))
    return {
      flags: { stepMismatch: true },
      message: host.text('OffStep'),
    };
  const refusal = getTimeRefusal(host, dated ? day : '', seconds);
  if (!refusal) return undefined;
  if (refusal === 'disabled')
    return {
      flags: { customError: true },
      message: host.disabledReason || host.text('Unavailable'),
    };
  return {
    flags:
      refusal === 'minTime'
        ? { rangeUnderflow: true }
        : { rangeOverflow: true },
    message: host.text('TimeOutside', {
      min: host.minTime || '00:00',
      max: host.maxTime || '23:59',
    }),
  };
}
