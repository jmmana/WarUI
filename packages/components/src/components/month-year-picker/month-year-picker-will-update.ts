import type { MonthYearPickerHost } from './month-year-picker-host.js';
import type { PropertyValues } from 'lit';
import { initializeOnMount } from './month-year-picker-update-on-mount.js';
import {
  syncModeValueView,
  syncNavigationProperties,
} from './month-year-picker-update-view-sync.js';
import {
  syncRangeSpanProperties,
  syncMultiRangeProperties,
} from './month-year-picker-update-selection-sync.js';
import { syncConstraintProperties } from './month-year-picker-update-constraint-sync.js';

/** Runs every willUpdate section of the month-year picker in order. */
export function willUpdate(
  host: MonthYearPickerHost,
  changed: PropertyValues,
): void {
  if (initializeOnMount(host, changed)) return;
  syncModeValueView(host, changed);
  syncNavigationProperties(host, changed);
  syncRangeSpanProperties(host, changed);
  syncMultiRangeProperties(host, changed);
  syncConstraintProperties(host, changed);
}
