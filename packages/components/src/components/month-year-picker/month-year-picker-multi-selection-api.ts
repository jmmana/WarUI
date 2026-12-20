import type { MonthYearPickerHost } from './month-year-picker-host.js';
import {
  type WarMonthYearPickerMultiValueItem,
  formatMultiOutput,
  multiItemKey,
  multiListEquals,
  type WarMonthYearPickerMultiValueInput,
  type WarMonthYearPickerMultiApiOptions,
  type WarMonthYearPickerMultiApiResult,
  normalizeMultiItem,
} from './month-year-picker-multi.js';
import { getActiveMultiList, getWorkingMultiList, _lockedKeys, _isMultiItemDateDisabled } from './month-year-picker-multi-list.js';

/** Executes getSelection for WarMonthYearPicker. */
export function getSelection(
  host: MonthYearPickerHost,
): (WarMonthYearPickerMultiValueItem | string)[] {
  return formatMultiOutput(
    getWorkingMultiList(host),
    host.granularity,
    host.valueFormat,
  );
}
/** Executes serializeSelection for WarMonthYearPicker. */
export function getSerializeSelection(host: MonthYearPickerHost): string[] {
  const items = getActiveMultiList(host);
  return items.map((i) => multiItemKey(i, host.granularity));
}
/** Executes resetForm for WarMonthYearPicker. */
export function updateForm(host: MonthYearPickerHost): void {
  const prev = getActiveMultiList(host);
  if (multiListEquals(prev, host._initialMultiSnapshot, host.granularity)) {
    return;
  }
  host._multiDraft = null;
  host._commitMultiList(
    host._initialMultiSnapshot.map((i) => ({ ...i })),
    'form-reset',
  );
}
/** Executes selectValues for WarMonthYearPicker. */
export function setValues(
  host: MonthYearPickerHost,
  inputs: WarMonthYearPickerMultiValueInput[],
  options: WarMonthYearPickerMultiApiOptions = {},
): WarMonthYearPickerMultiApiResult {
  const current = getWorkingMultiList(host).map((i) => ({ ...i }));
  const keys = new Set(current.map((i) => multiItemKey(i, host.granularity)));
  const rejected: { item: WarMonthYearPickerMultiValueItem; reason: string; }[] = computeRejected(inputs, host, keys, options, current);

  host._commitMultiList(current, 'api', options);
  return { selection: getWorkingMultiList(host), rejected };
}
/** Computes rejected for selectValues. */
function computeRejected(inputs: WarMonthYearPickerMultiValueInput[], host: MonthYearPickerHost, keys: Set<string>, options: WarMonthYearPickerMultiApiOptions, current: { year: number; month?: number; }[]) {
  const rejected: { item: WarMonthYearPickerMultiValueItem; reason: string; }[] = [];

  for (const raw of inputs) {
    const item = normalizeMultiItem(raw, host.granularity);
    if (!item) continue;
    const key = multiItemKey(item, host.granularity);
    if (keys.has(key)) continue;
    if (!options.force && _isMultiItemDateDisabled(host, item)) {
      rejected.push({ item, reason: 'disabled' });
      continue;
    }
    if (!options.force &&
      host.maxSelections !== null &&
      current.length >= host.maxSelections) {
      if (host.maxBehavior === 'block') {
        rejected.push({ item, reason: 'max-selections' });
        continue;
      }
      const evictKey = host.maxBehavior === 'replace-oldest'
        ? host._multiOrderLog.find(
          (k) => keys.has(k) && !_lockedKeys(host).has(k)
        )
        : [...host._multiOrderLog]
          .reverse()
          .find((k) => keys.has(k) && !_lockedKeys(host).has(k));
      if (!evictKey) {
        rejected.push({ item, reason: 'max-selections' });
        continue;
      }
      const idx = current.findIndex(
        (i) => multiItemKey(i, host.granularity) === evictKey
      );
      if (idx >= 0) {
        current.splice(idx, 1);
        keys.delete(evictKey);
      }
    }
    current.push(item);
    keys.add(key);
  }
  return rejected;
}

/** Executes deselectValues for WarMonthYearPicker. */
export function getDeselectValues(
  host: MonthYearPickerHost,
  inputs: WarMonthYearPickerMultiValueInput[],
  options: WarMonthYearPickerMultiApiOptions = {},
): WarMonthYearPickerMultiApiResult {
  const current = getWorkingMultiList(host).map((i) => ({ ...i }));
  const rejected: { item: WarMonthYearPickerMultiValueItem; reason: string }[] =
    [];
  const locked = _lockedKeys(host);

  for (const raw of inputs) {
    const item = normalizeMultiItem(raw, host.granularity);
    if (!item) continue;
    const key = multiItemKey(item, host.granularity);
    const idx = current.findIndex(
      (i) => multiItemKey(i, host.granularity) === key,
    );
    if (idx < 0) continue;
    if (!options.force && locked.has(key)) {
      rejected.push({ item, reason: 'locked' });
      continue;
    }
    if (
      !options.force &&
      host.minSelections !== null &&
      host.minEnforcement === 'prevent-deselect' &&
      current.length - 1 < host.minSelections
    ) {
      rejected.push({ item, reason: 'min-selections' });
      continue;
    }
    current.splice(idx, 1);
  }

  host._commitMultiList(current, 'api', options);
  return { selection: getWorkingMultiList(host), rejected };
}
/** Executes toggleValues for WarMonthYearPicker. */
export function toggleValues(
  host: MonthYearPickerHost,
  inputs: WarMonthYearPickerMultiValueInput[],
  options: WarMonthYearPickerMultiApiOptions = {},
): WarMonthYearPickerMultiApiResult {
  const existingKeys = new Set(
    getWorkingMultiList(host).map((i) => multiItemKey(i, host.granularity)),
  );
  const toAdd: WarMonthYearPickerMultiValueInput[] = [];
  const toRemove: WarMonthYearPickerMultiValueInput[] = [];
  for (const raw of inputs) {
    const item = normalizeMultiItem(raw, host.granularity);
    if (!item) continue;
    if (existingKeys.has(multiItemKey(item, host.granularity))) {
      toRemove.push(item);
    } else {
      toAdd.push(item);
    }
  }
  const r1 = toRemove.length
    ? host.deselectValues(toRemove, options)
    : { selection: getWorkingMultiList(host), rejected: [] };
  const r2 = toAdd.length
    ? host.selectValues(toAdd, options)
    : { selection: getWorkingMultiList(host), rejected: [] };
  return {
    selection: getWorkingMultiList(host),
    rejected: [...r1.rejected, ...r2.rejected],
  };
}
/** Executes clearSelection for WarMonthYearPicker. */
export function closeSelection(
  host: MonthYearPickerHost,
  options: WarMonthYearPickerMultiApiOptions = {},
): void {
  if (
    !options.force &&
    host.minSelections !== null &&
    host.minEnforcement === 'prevent-deselect' &&
    host.minSelections > 0
  ) {
    return;
  }
  const current = getWorkingMultiList(host);
  const locked = _lockedKeys(host);
  const preserved = options.force
    ? []
    : current.filter(
        (i) =>
          locked.has(multiItemKey(i, host.granularity)) ||
          _isMultiItemDateDisabled(host, i),
      );
  host._commitMultiList(preserved, 'bulk', options);
  host._emit('war-clear', { preserved });
}
/** Executes _visibleMultiItems for WarMonthYearPicker. */
export function _visibleMultiItems(
  host: MonthYearPickerHost,
): WarMonthYearPickerMultiValueItem[] {
  if (host.granularity === 'year') {
    const perPage = Math.max(1, host.yearsPerPage);
    return Array.from({ length: perPage }, (_, i) => ({
      year: host._pageStartYear + i,
    }));
  }
  return Array.from({ length: 12 }, (_, i) => ({
    year: host.viewYear,
    month: i + 1,
  }));
}
