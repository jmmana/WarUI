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

// Names published in 2.0.0.
export { getReselectedRange as reselectRange, getAdvancedEdge as advanceEdge } from './range-pick-rules.js';
