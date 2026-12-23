import type { DateTimePickerHost } from './date-time-picker-host.js';
import { addToRanges } from './range-compare.js';
import type { WarDateTimePickerNamedRange } from './range-compare.js';
import { rangeViolation } from './range-selection.js';
import { emitCombined, handleBeginCombined } from './date-time-picker-combined-value.js';
import { handleRangeRules } from './date-time-picker-range-validation.js';

/** Executes addRange for WarDateTimePicker. */
export function handleAddRange(host: DateTimePickerHost, range: WarDateTimePickerNamedRange): boolean {
  handleBeginCombined(host);
  const violation = rangeViolation(range, handleRangeRules(host));
  if (violation && violation !== 'incomplete') {
    host.emit('range-invalid', { reason: violation, day: range.end });
    return false;
  }
  const next = addToRanges(
    host.ranges ?? [],
    range,
    host.rangeOverlapPolicy ?? 'merge',
    host.maxRanges,
  );
  if (!next) {
    host.emit('range-invalid', { reason: 'range-limit', day: range.end });
    return false;
  }
  host.ranges = next;
  emitCombined(host, 'range-added');
  return true;
}

/** Executes removeRange for WarDateTimePicker. */
export function handleRemoveRange(host: DateTimePickerHost, index: number): boolean {
  handleBeginCombined(host);
  const list = [...(host.ranges ?? [])];
  if (index < 0 || index >= list.length) return false;
  list.splice(index, 1);
  host.ranges = list;
  emitCombined(host, 'range-removed');
  return true;
}

/** Executes updateRange for WarDateTimePicker. */
export function updateRange(host: DateTimePickerHost, index: number, patch: Partial<WarDateTimePickerNamedRange>,): boolean {
  const list = [...(host.ranges ?? [])];
  const cur = list[index];
  if (!cur) return false;
  list[index] = { ...cur, ...patch };
  host.ranges = list;
  emitCombined(host, 'range-updated');
  return true;
}

/** Executes moveRange for WarDateTimePicker. */
export function handleMoveRange(host: DateTimePickerHost, from: number, to: number): boolean {
  handleBeginCombined(host);
  const list = [...(host.ranges ?? [])];
  if (!list[from] || to < 0 || to >= list.length) return false;
  list.splice(to, 0, ...list.splice(from, 1));
  host.ranges = list;
  emitCombined(host, 'range-moved');
  return true;
}

/** Executes clearRanges for WarDateTimePicker. */
export function handleClearRanges(host: DateTimePickerHost): void {
  handleBeginCombined(host);
  host.ranges = [];
  emitCombined(host, 'ranges-cleared');
}
