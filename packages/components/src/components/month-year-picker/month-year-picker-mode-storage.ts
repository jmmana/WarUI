import type { MonthYearPickerHost } from './month-year-picker-host.js';
import {
  type WarMonthYearPickerFiscalConfig,
  clampMonth,
  type WarMonthYearPickerMode,
  ALL_MONTH_YEAR_PICKER_MODES,
  isPickerMode,
  type WarMonthYearPickerStorageAdapter,
  type WarMonthYearPickerView,
  type WarMonthYearPickerValue,
  normalizeValueInput,
} from './month-year-picker-model.js';

/** Executes _now for WarMonthYearPicker. */
export function _now(host: MonthYearPickerHost): Date {
  return host.clock ? new Date(host.clock()) : new Date();
}
/** Executes _fiscalConfig for WarMonthYearPicker. */
export function _fiscalConfig(
  host: MonthYearPickerHost,
): WarMonthYearPickerFiscalConfig {
  return {
    fiscalYearStartMonth: clampMonth(host.fiscalYearStartMonth),
    fiscalGranularity: host.fiscalGranularity,
    fiscalYearNaming: host.fiscalYearNaming,
  };
}
/** Executes _getAllowedModes for WarMonthYearPicker. */
export function _getAllowedModes(
  host: MonthYearPickerHost,
): WarMonthYearPickerMode[] {
  if (!host.allowedModes) return [...ALL_MONTH_YEAR_PICKER_MODES];
  const valid = host.allowedModes.filter((m) => isPickerMode(m));
  if (valid.length === 0) {
    console.warn(
      '[war-month-year-picker] allowedModes is empty; falling back to all modes.',
    );
    return [...ALL_MONTH_YEAR_PICKER_MODES];
  }
  // Preserve stable unique order
  const seen = new Set<WarMonthYearPickerMode>();
  return valid.filter((m) => {
    if (seen.has(m)) return false;
    seen.add(m);
    return true;
  });
}
/** Executes _storage for WarMonthYearPicker. */
export function _storage(
  host: MonthYearPickerHost,
): WarMonthYearPickerStorageAdapter | null {
  if (host.storageAdapter) return host.storageAdapter;
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}
/** Executes _readPersistedMode for WarMonthYearPicker. */
export function _readPersistedMode(
  host: MonthYearPickerHost,
): WarMonthYearPickerMode | null {
  if (!host.persistMode || !host.persistKey) return null;
  const store = host._storage();
  if (!store) return null;
  try {
    const saved = store.getItem(host.persistKey);
    if (isPickerMode(saved)) return saved;
  } catch {
    // Storage failure must not throw
  }
  return null;
}
/** Executes _writePersistedMode for WarMonthYearPicker. */
export function _writePersistedMode(
  host: MonthYearPickerHost,
  mode: WarMonthYearPickerMode,
): void {
  if (!host.persistMode || !host.persistKey) return;
  const store = host._storage();
  if (!store) return;
  try {
    store.setItem(host.persistKey, mode);
  } catch {
    // Storage failure must not throw
  }
}
/** Executes _computePageStart for WarMonthYearPicker. */
export function _computePageStart(
  host: MonthYearPickerHost,
  year: number,
  perPage: number,
): number {
  const size = Math.max(1, perPage);
  return Math.floor(year / size) * size;
}
/** Executes _defaultViewForMode for WarMonthYearPicker. */
export function _defaultViewForMode(
  host: MonthYearPickerHost,
  mode: WarMonthYearPickerMode,
): WarMonthYearPickerView {
  return mode === 'year' ? 'year' : 'month';
}
/** Executes _isControlledValue for WarMonthYearPicker. */
export function _isControlledValue(host: MonthYearPickerHost): boolean {
  return host.value !== undefined;
}
/** Executes _activeValue for WarMonthYearPicker. */
export function _activeValue(
  host: MonthYearPickerHost,
): WarMonthYearPickerValue | null {
  if (host._isControlledValue()) {
    const normalized = normalizeValueInput(
      host.value ?? null,
      host._internalMode,
      host._fiscalConfig(),
      host.rangeEndInclusive,
    );
    return normalized.value;
  }
  return host._internalValue;
}
