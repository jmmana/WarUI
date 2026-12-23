import { type WarDateTimePickerReselectMode, type WarDateTimePickerEdgeAdvance } from './range-extras.js';

/** What a click does once a full range exists; null means "start over". */
export function getReselectedRange(
  range: { start: string; end: string },
  day: string,
  mode: WarDateTimePickerReselectMode,
): { start: string; end: string } | null {
  if (mode === 'restart') return null;
  const { start, end } = range;
  if (mode === 'outside-extends') {
    if (day < start) return { start: day, end };
    if (day > end) return { start, end: day };
    return null;
  }
  const toStart = Math.abs(Date.parse(day) - Date.parse(start));
  const toEnd = Math.abs(Date.parse(day) - Date.parse(end));
  return toStart < toEnd ? { start: day, end } : { start, end: day };
}

/** The edge to edit after one was set: undefined means the natural order. */
export function getAdvancedEdge(
  policy: WarDateTimePickerEdgeAdvance | undefined,
  edited: 'start' | 'end' | undefined,
): 'start' | 'end' | undefined {
  if (!policy || !edited) return undefined;
  if (policy === 'stay') return edited;
  if (policy === 'toggle') return edited === 'start' ? 'end' : 'start';
  return undefined;
}
