import { getSelectionMode } from './date-time-picker-multi-select.js';
import type { PickerMode } from '@warlockcode/warui-core/datetime/period';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import type { PropertyValues } from 'lit';
import { cleanDays } from './multi-selection.js';
import { snapRange } from './range-granularity.js';
import { sameRange as sameRangeValue } from './range-shape.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';
import { syncOpenCursor } from './date-time-picker-availability.js';
import { handleCoerceToMode, handlePeriodOfDay, handleResetView } from './date-time-picker-periods.js';
import { handleWarnOnce } from './date-time-picker-validation.js';
import { handleConfig } from './date-time-picker-model.js';
import { handleCheckConfiguration } from './date-time-picker-constraints.js';


/** Tracks the narrow-preset media query when the breakpoint changes. */
export function syncPresetBreakpoint(host: DateTimePickerHost, changed: PropertyValues<WarDateTimePicker>): void {
  if (!changed.has('presetBreakpoint') || !host.presetBreakpoint) return;
  const query = globalThis.matchMedia?.(
    `(max-width: ${host.presetBreakpoint - 1}px)`,
  );
  host.narrowPresets = !!query?.matches;
  query?.addEventListener('change', (e) => {
    host.narrowPresets = e.matches;
    host.requestUpdate();
  });
}

/** Snaps the current range to the new granularity. */
export function applyRangeToGranularity(host: DateTimePickerHost, changed: PropertyValues<WarDateTimePicker>): void {
  if (
    !changed.has('rangeGranularity') ||
    !host.hasUpdated ||
    getSelectionMode(host) !== 'range' ||
    !host.rangeValue?.start
  )
    return;
  const snapped = snapRange(host.rangeValue, (d) => handlePeriodOfDay(host, d));
  if (!sameRangeValue(snapped, host.rangeValue)) host.applyRange(snapped);
}

/** Warns once when rangeValue switches between controlled and uncontrolled. */
export function emitRangeControlSwitch(host: DateTimePickerHost, changed: PropertyValues<WarDateTimePicker>): void {
  if (!changed.has('rangeValue') || getSelectionMode(host) !== 'range') return;
  if (host.internalRange) {
    host.internalRange = false;
    return;
  }
  if (changed.get('rangeValue') === undefined && !host.hasUpdated) return;
  const was = changed.get('rangeValue') === undefined;
  if (host.hasUpdated && was !== (host.rangeValue === undefined))
    handleWarnOnce(host, 'range-controlled', 'WarDateTimePicker: rangeValue switched between controlled and uncontrolled.');
}

/** Fills default range and dates and trims dates over maxSelections. */
export function applyValueDefaults(host: DateTimePickerHost, changed: PropertyValues<WarDateTimePicker>): void {
  if (host.rangeValue === undefined && host.defaultRangeValue)
    host.rangeValue = { ...host.defaultRangeValue };
  if (changed.has('rangeValue' as never)) host.rangeProblem = undefined;
  // A range that arrives reversed is read as the same two days in order.
  const { start, end } = host.rangeValue ?? {};
  if (host.mode === 'date' && start && end && end < start)
    host.rangeValue = { start: end, end: start };
  if (host.selectedDates === undefined && host.defaultSelectedDates)
    host.selectedDates = cleanDays(host.defaultSelectedDates);
  const max = host.maxSelections;
  if (host.selectedDates && max !== undefined) {
    if (host.selectedDates.length > Math.max(max, 0)) {
      handleWarnOnce(host, 'maxSelections', 'war-date-time-picker: more dates than maxSelections; the extra ones were dropped');
      host.selectedDates = host.selectedDates.slice(0, Math.max(max, 0));
    }
  }
}

/** Pushes the changed configuration into the model. */
export function applyModel(host: DateTimePickerHost, changed: PropertyValues<WarDateTimePicker>): void {
  const patch = handleConfig(host);
  delete patch.defaultValue;
  if (changed.has('value')) patch.value = host.value;
  // Removing a bound must reach the model too.
  for (const bound of ['min', 'max'] as const)
    if (changed.has(bound) && host[bound] === undefined)
      Object.assign(patch, { [bound]: undefined });
  host.model?.update(patch);
}

/** Coerces the value to the new mode when the mode changed. */
export function resolveChangedMode(host: DateTimePickerHost): void {
  if (host.mode === host.lastMode) return;
  const previous = host.lastMode as PickerMode;
  host.lastMode = host.mode;
  handleCoerceToMode(host, previous);
}

const shownOpen = new WeakMap<DateTimePickerHost, boolean>();

/**
 * Tells whether the picker went from closed to open since the last update. A
 * loaded feature reports `open` as changed too, so the change map is not enough.
 */
export function isJustOpened(host: DateTimePickerHost): boolean {
  const before = shownOpen.get(host);
  shownOpen.set(host, host.open);
  return host.open && !before;
}

/** Rechecks the configuration and resets the view after a config change. */
export function applyViewOnConfigChange(host: DateTimePickerHost, changed: PropertyValues<WarDateTimePicker>): void {
  const opened = isJustOpened(host);
  if (
    changed.has('mode') ||
    changed.has('format') ||
    changed.has('locale') ||
    changed.has('startView') ||
    changed.has('minView') ||
    changed.has('maxView') ||
    changed.has('showQuarterView')
  ) {
    handleCheckConfiguration(host);
    if (!opened) handleResetView(host);
  }
  if (opened) {
    host.draft = undefined;
    host.staged = undefined;
    host.customOpen = false;
    host.wheelOpen = false;
    host.tab = 'date';
    handleResetView(host);
    syncOpenCursor(host);
  }
}
