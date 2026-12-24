import type { MonthYearPickerHost } from './month-year-picker-host.js';
import type { PropertyValues } from 'lit';
import { isJustOpened } from './month-year-picker-open-change.js';
import { initializeOnMount } from './month-year-picker-update-on-mount.js';
import {
  syncModeValueView,
  syncNavigationProperties,
} from './month-year-picker-update-view-sync.js';
import {
  syncRangeSpanProperties,
  syncMultiRangeProperties,
  syncOpenedDraft,
} from './month-year-picker-update-selection-sync.js';
import { syncConstraintProperties } from './month-year-picker-update-constraint-sync.js';
import { syncBlockedSnapshot } from './month-year-picker-constraint-reconcile.js';
import { syncAvailabilitySummary } from './month-year-picker-validity.js';

/** Runs every willUpdate section of the month-year picker in order. */
export function willUpdate(
  host: MonthYearPickerHost,
  changed: PropertyValues,
): void {
  const isOpened = isJustOpened(changed, host);
  if (initializeOnMount(host, changed)) {
    // Created already open: stage the selection as any other opening does.
    if (isOpened) syncOpenedDraft(host);
    syncBlockedSnapshot(host);
    if (host.announceAvailability) syncAvailabilitySummary(host, host.viewYear);
    if (host.loadAvailability) void host._triggerAvailabilityLoad(host.viewYear);
    return;
  }
  syncModeValueView(host, changed);
  syncNavigationProperties(host, changed);
  syncRangeSpanProperties(host, changed);
  syncMultiRangeProperties(host, changed, isOpened);
  syncConstraintProperties(host, changed, isOpened);
}
