import type { PropertyValues } from 'lit';
import type { MonthYearPickerHost } from './month-year-picker-host.js';

/**
 * True when this update opens the picker. A feature that arrives late lists
 * `open` as changed with no previous value; a real change always has one.
 */
export function isJustOpened(changed: PropertyValues, host: MonthYearPickerHost): boolean {
  return changed.get('open') !== undefined && host.open;
}
