import { addUnits } from '@warlockcode/warui-core/datetime/period';
import { devWarn } from '../../base/dev-warn.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { handleClampWall } from './date-time-picker-time-limits.js';
import { handleRules } from './date-time-picker-constraints.js';
import { dayProblem, dayWall, isoDay } from './day-rules.js';
import type { WarDateTimePickerCommand } from './keymap.js';

/** What `onKeyCommand` and `war-keyboard-command` receive. */
export interface WarKeyCommandEvent {
  command: WarDateTimePickerCommand;
  nativeEvent: KeyboardEvent;
  /** The focused day before the command. */
  fromDate: string;
  /** The day the command would focus. */
  toDate: string;
  /** `fromDate`, kept for listeners of the event. */
  date: string;
  view: string;
  preventDefault(): void;
  /** Focuses another day instead; the limits and disabled days still apply. */
  setTarget(date: string): void;
}

const STEPS: Partial<
  Record<WarDateTimePickerCommand, [number, 'day' | 'month' | 'year']>
> = {
  previousDay: [-1, 'day'],
  nextDay: [1, 'day'],
  previousWeek: [-7, 'day'],
  nextWeek: [7, 'day'],
  previousMonth: [-1, 'month'],
  nextMonth: [1, 'month'],
  previousYear: [-1, 'year'],
  nextYear: [1, 'year'],
  extendPreviousDay: [-1, 'day'],
  extendNextDay: [1, 'day'],
  extendPreviousWeek: [-7, 'day'],
  extendNextWeek: [7, 'day'],
};

/** Whether the picker does anything with a command as it is set up. */
function isHandled(
  host: DateTimePickerHost,
  command: WarDateTimePickerCommand,
): boolean {
  if (command.startsWith('extend'))
    return host.selection === 'range' && !!host.shiftExtend;
  if (command === 'toggleDate') return host.selection === 'multiple';
  if (/^(week|month)(Start|End)$/.test(command)) return host.view === 'day';
  return true;
}

/** Moves the focus to the day `setTarget` asked for. */
function handleRedirect(
  host: DateTimePickerHost,
  target: string,
  direction: number,
): void {
  let wall = handleClampWall(host, dayWall(target) ?? host.cursor);
  if (host.skipDisabledOnArrow)
    for (let i = 0; i < 366 && dayProblem(wall, handleRules(host)); i++)
      wall = handleClampWall(host, addUnits(wall, direction, 'day'));
  host.cursor = wall;
  host.pendingFocus = true;
  host.emit('focused-date-change', { date: isoDay(wall) });
}

/** A handler that throws is reported and the command goes on. */
function handleCallback(
  host: DateTimePickerHost,
  detail: WarKeyCommandEvent,
): void {
  try {
    host.onKeyCommand?.(detail);
  } catch (error) {
    devWarn('war-date-time-picker', `onKeyCommand threw: ${String(error)}`);
  }
}

/** Offers a command to the app; true when it was canceled or redirected. */
export function handleKeyCommand(
  host: DateTimePickerHost,
  event: KeyboardEvent,
  command: WarDateTimePickerCommand,
): boolean {
  if (!isHandled(host, command)) return false;
  const [amount, unit] = STEPS[command] ?? [0, 'day'];
  const fromDate = isoDay(host.cursor);
  const toDate = isoDay(
    handleClampWall(host, addUnits(host.cursor, amount, unit)),
  );
  let isCanceled = false;
  let target: string | undefined;
  const detail: WarKeyCommandEvent = {
    command,
    nativeEvent: event,
    fromDate,
    toDate,
    date: fromDate,
    view: host.view,
    preventDefault: () => {
      isCanceled = true;
    },
    setTarget: (date) => {
      target = date;
    },
  };
  handleCallback(host, detail);
  if (!isCanceled)
    isCanceled = !host.emit('keyboard-command', detail, { cancelable: true });
  if (!isCanceled && target === undefined) return false;
  event.preventDefault();
  if (!isCanceled && target !== undefined)
    handleRedirect(host, target, amount < 0 ? -1 : 1);
  return true;
}
