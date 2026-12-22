import type { DateTimePickerHost } from './date-time-picker-host.js';
import type { WarDateTimePickerRange } from './range-selection.js';

/** Executes spanProblem for WarDateTimePicker. */
export function handleSpanProblem(host: DateTimePickerHost, range: WarDateTimePickerRange): string | undefined {
  if (!range.start || !range.end) return undefined;
  const len = host.getSpanLength(range);
  const min = host.minSpanFor?.(range.start) ?? undefined;
  const max = host.maxSpanFor?.(range.start) ?? undefined;
  if (min !== undefined && len < min) return 'min-length';
  if (max !== undefined && len > max) return 'max-length';
  if (host.spanExcludesDisabled) {
    if (host.minRangeLength !== undefined && len < host.minRangeLength)
      return 'min-length';
    if (host.maxRangeLength !== undefined && len > host.maxRangeLength)
      return 'max-length';
  }
  return undefined;
}
