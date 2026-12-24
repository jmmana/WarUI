import type { ValueType } from '@warlockcode/warui-core/datetime/codec';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { isoDay } from './day-rules.js';
import type { WarDateTimePickerRange } from './range-selection.js';
import { handleApi } from './date-time-picker-api-events.js';
import { syncRefresh } from './date-time-picker-form-state.js';
import { getMultipleValue } from './date-time-picker-value-format.js';

/** Executes getValue for WarDateTimePicker. */
export function getValue(host: DateTimePickerHost): unknown {
  return getMultipleValue(host) ?? handleApi(host, 'getValue').getValue();
}

/** Executes setValue for WarDateTimePicker. */
export function setValue(host: DateTimePickerHost, value: unknown, options: { silent?: boolean; commit?: boolean } = {},): boolean {
  const changed = handleApi(host, 'setValue').setValue(value, options);
  host.editing = undefined;
  syncRefresh(host);
  return changed;
}

/** Executes clear for WarDateTimePicker. */
export function handleClear(host: DateTimePickerHost, options: { silent?: boolean } = {}): boolean {
  const changed = handleApi(host, 'clear').clear(options);
  host.editing = undefined;
  syncRefresh(host);
  return changed;
}

/** Executes commit for WarDateTimePicker. */
export function handleCommit(host: DateTimePickerHost): boolean {
  const changed = handleApi(host, 'commit').commit();
  host.editing = undefined;
  syncRefresh(host);
  return changed;
}

/** Computes resolvedValueType for WarDateTimePicker. */
export function getResolvedValueType(host: DateTimePickerHost): ValueType | undefined {
  return host.model?.resolvedValueType;
}

/** Executes getState for WarDateTimePicker. */
export function getState(host: DateTimePickerHost): { value: WarDateTimePickerRange | null; isOpen: boolean; visibleMonth: string; activeView: string; } {
  return {
    value: host.rangeValue ? { ...host.rangeValue } : null,
    isOpen: !!host.open,
    visibleMonth: isoDay(host.cursor).slice(0, 7),
    activeView: host.view,
  };
}

/** Executes getPendingValue for WarDateTimePicker. */
export function getPendingValue(host: DateTimePickerHost): string | null {
  if (host.draft === undefined) return null;
  return new Date(host.draft).toISOString().slice(11, 19);
}

/** Executes writeValue for WarDateTimePicker. */
export function handleWriteValue(host: DateTimePickerHost, value: string | null): void {
  host.silent = true;
  try {
    if (value === null || value === '') host.clear();
    else host.setTime(value);
  } finally {
    host.silent = false;
  }
}
