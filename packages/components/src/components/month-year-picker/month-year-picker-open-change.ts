import type { PropertyValues } from 'lit';
import type { MonthYearPickerHost } from './month-year-picker-host.js';

const shownOpen = new WeakMap<MonthYearPickerHost, boolean>();

/**
 * Tells whether this update opens the picker: call it once in every update. A
 * late feature lists `open` as changed with no previous value, so the last shown
 * state decides; a previous value also tells a close and reopen in one update.
 */
export function isJustOpened(changed: PropertyValues, host: MonthYearPickerHost): boolean {
  const before = shownOpen.get(host);
  shownOpen.set(host, host.open);
  return host.open && (!before || changed.get('open') !== undefined);
}
