export type WarDateTimePickerReversePolicy = 'swap' | 'restart' | 'reject';

export type WarDateTimePickerRangeValidator = (range: {
  start: string;
  end: string;
}) => string | undefined;

/** `3 days, 2 nights`. */
export function rangeSummaryText(start: string, end: string): string {
  const nights = Math.round(
    (Date.parse(`${end}T00:00Z`) - Date.parse(`${start}T00:00Z`)) / 86_400_000,
  );
  const word = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`;
  return `${word(nights + 1, 'day')}, ${word(nights, 'night')}`;
}

/** Real hours between two wall times in a zone; DST days are 23 or 25 hours long. */
export function elapsedHours(start: number, end: number): number {
  return Math.round(((end - start) / 3_600_000) * 100) / 100;
}

export type WarDateTimePickerReselectMode =
  'restart' | 'nearest-edge' | 'outside-extends';
export type WarDateTimePickerEdgeAdvance = 'toggle' | 'stay' | 'start-then-end';
export type WarDateTimePickerIncompleteOnClose =
  'keep' | 'revert' | 'single-day';

/** What a click does once a full range exists; null means "start over". */
export function reselectRange(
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
export function advanceEdge(
  policy: WarDateTimePickerEdgeAdvance | undefined,
  edited: 'start' | 'end' | undefined,
): 'start' | 'end' | undefined {
  if (!policy || !edited) return undefined;
  if (policy === 'stay') return edited;
  if (policy === 'toggle') return edited === 'start' ? 'end' : 'start';
  return undefined;
}
