
export { parseUnits, getBreakdown as breakdown, getTrimmedSegments as trimEmpty, getUnitLabel as unitLabel, getTemplateNeeds as templateNeeds, renderTemplate } from './countdown-segment-units.js';/** Pure display helpers for WarCountdown: units, fraction digits, templates, labels. */
export type CountdownUnit = 'd' | 'h' | 'm' | 's';

export interface CountdownCell {
  unit: CountdownUnit;
  value: number;
}
export interface CountdownBreakdown {
  cells: CountdownCell[];
  /** Fraction digits (already truncated to `fraction`), or an empty string. */
  fraction: string;
}

/** Number of fraction digits, limited to 0 to 3. */
export function parseFraction(value: unknown): 0 | 1 | 2 | 3 {
  const n = Math.floor(Number(value));
  return n === 1 || n === 2 || n === 3 ? n : 0;
}

export function pad(value: number, unit: CountdownUnit, on = true): string {
  return on && unit !== 'd' ? String(value).padStart(2, '0') : String(value);
}
