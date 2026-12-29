import type { DateTimePickerHost } from './date-time-picker-host.js';
import { isoDay } from './day-rules.js';
import { EMPTY_RANGE } from './range-selection.js';
import { handlePeriodOfDay } from './date-time-picker-periods.js';

/** Which caps of a drawn end differ: one day has both, a backward preview swaps them. */
export function getRangeCap(host: DateTimePickerHost): 'single' | 'backward' | undefined {
  const { start, end } = host.rangeValue ?? EMPTY_RANGE;
  const other = end || (host.hoverWall === undefined ? undefined : isoDay(host.hoverWall));
  if (!start || !other) return undefined;
  if (other === start) return 'single';
  return other < start ? 'backward' : undefined;
}

/** Executes rangePosition for WarDateTimePicker. */
export function handleRangePosition(host: DateTimePickerHost, wall: number): { part?: 'start' | 'middle' | 'end'; preview: boolean; } {
  const { start, end } = host.rangeValue ?? EMPTY_RANGE;
  const pre = host.presetPreviewRange;
  if (pre && isoDay(wall) >= pre.start && isoDay(wall) <= pre.end)
    return { preview: true };
  if (!start) return { preview: false };
  const day = isoDay(wall);
  if (end || host.hoverWall === undefined) {
    const part =
      day === start
        ? 'start'
        : day === end
          ? 'end'
          : end && day > start && day < end
            ? 'middle'
            : undefined;
    return part ? { part, preview: false } : { preview: false };
  }
  const other = isoDay(host.hoverWall);
  const hp = handlePeriodOfDay(host, other);
  const fp = handlePeriodOfDay(host, start);
  if (hp && fp) {
    const low = hp.start < fp.start ? hp.start : fp.start;
    const high = hp.end > fp.end ? hp.end : fp.end;
    return { preview: day >= low && day <= high };
  }
  const [low, high] = other < start ? [other, start] : [start, other];
  if (day === start) return { part: 'start', preview: false };
  return { preview: day >= low && day <= high };
}
