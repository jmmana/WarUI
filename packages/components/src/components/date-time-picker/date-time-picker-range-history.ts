import type { DateTimePickerHost } from './date-time-picker-host.js';
import { EMPTY_RANGE } from './range-selection.js';

/** Executes undo for WarDateTimePicker. */
export function handleUndo(host: DateTimePickerHost): boolean {
  const prev = host.past.pop();
  if (!prev) return false;
  host.future.push({ ...(host.rangeValue ?? EMPTY_RANGE) });
  host.applyRange(prev, false);
  return true;
}

/** Executes redo for WarDateTimePicker. */
export function handleRedo(host: DateTimePickerHost): boolean {
  const next = host.future.pop();
  if (!next) return false;
  host.past.push({ ...(host.rangeValue ?? EMPTY_RANGE) });
  host.applyRange(next, false);
  return true;
}
