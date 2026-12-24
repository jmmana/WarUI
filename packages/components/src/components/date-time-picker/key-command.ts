import { addUnits } from '@warlockcode/warui-core/datetime/period';
import { devWarn } from '../../base/dev-warn.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { handleClampWall } from './date-time-picker-time-limits.js';
import { handleRules } from './date-time-picker-constraints.js';
import { dayProblem, dayWall, isoDay } from './day-rules.js';
import { getKeyTarget } from './key-targets.js';
import type { WarDateTimePickerCommand } from './keymap.js';

/** What `onKeyCommand` and `war-keyboard-command` receive. */
export interface WarDateTimePickerKeyCommandEvent {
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
  detail: WarDateTimePickerKeyCommandEvent,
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
  const fromDate = isoDay(host.cursor);
  const wall = getKeyTarget(host, event, command);
  const toDate = isoDay(wall);
  // The way the command goes, which a redirect keeps when it skips.
  const direction = wall < host.cursor ? -1 : 1;
  let isCanceled = false;
  let target: string | undefined;
  const detail: WarDateTimePickerKeyCommandEvent = {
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
    handleRedirect(host, target, direction);
  return true;
}
