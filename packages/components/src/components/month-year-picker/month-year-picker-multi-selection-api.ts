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
import { getCommitMultiList } from './month-year-picker-multi-list.js';

/** Executes getSelection for WarMonthYearPicker. */
export function getSelection(
  host: MonthYearPickerHost,
): (WarMonthYearPickerMultiValueItem | string)[] {
  return formatMultiOutput(
    host._workingMultiList(),
    host.granularity,
    host.valueFormat,
  );
}
/** Executes serializeSelection for WarMonthYearPicker. */
export function serializeSelection(host: MonthYearPickerHost): string[] {
  const items = host._activeMultiList();
  return items.map((i) => multiItemKey(i, host.granularity));
}
/** Executes resetForm for WarMonthYearPicker. */
export function updateForm(host: MonthYearPickerHost): void {
  const prev = host._activeMultiList();
  if (multiListEquals(prev, host._initialMultiSnapshot, host.granularity)) {
    return;
  }
  host._multiDraft = null;
  getCommitMultiList(host, 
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
  const current = host._workingMultiList().map((i) => ({ ...i }));
  const keys = new Set(current.map((i) => multiItemKey(i, host.granularity)));
  const rejected: { item: WarMonthYearPickerMultiValueItem; reason: string; }[] = computeRejected(inputs, host, keys, options, current);

  getCommitMultiList(host, current, 'api', options);
  return { selection: host._workingMultiList(), rejected };
}
/** Computes rejected for selectValues. */
function computeRejected(inputs: WarMonthYearPickerMultiValueInput[], host: MonthYearPickerHost, keys: Set<string>, options: WarMonthYearPickerMultiApiOptions, current: { year: number; month?: number; }[]) {
  const rejected: { item: WarMonthYearPickerMultiValueItem; reason: string; }[] = [];

  for (const raw of inputs) {
    const item = normalizeMultiItem(raw, host.granularity);
    if (!item) continue;
    const key = multiItemKey(item, host.granularity);
    if (keys.has(key)) continue;
    if (!options.force && host._isMultiItemDateDisabled(item)) {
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
          (k) => keys.has(k) && !host._lockedKeys().has(k)
        )
        : [...host._multiOrderLog]
          .reverse()
          .find((k) => keys.has(k) && !host._lockedKeys().has(k));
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
  const current = host._workingMultiList().map((i) => ({ ...i }));
  const rejected: { item: WarMonthYearPickerMultiValueItem; reason: string }[] =
    [];
  const locked = host._lockedKeys();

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

  getCommitMultiList(host, current, 'api', options);
  return { selection: host._workingMultiList(), rejected };
}
/** Executes toggleValues for WarMonthYearPicker. */
export function toggleValues(
  host: MonthYearPickerHost,
  inputs: WarMonthYearPickerMultiValueInput[],
  options: WarMonthYearPickerMultiApiOptions = {},
): WarMonthYearPickerMultiApiResult {
  const existingKeys = new Set(
    host._workingMultiList().map((i) => multiItemKey(i, host.granularity)),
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
    : { selection: host._workingMultiList(), rejected: [] };
  const r2 = toAdd.length
    ? host.selectValues(toAdd, options)
    : { selection: host._workingMultiList(), rejected: [] };
  return {
    selection: host._workingMultiList(),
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
  const current = host._workingMultiList();
  const locked = host._lockedKeys();
  const preserved = options.force
    ? []
    : current.filter(
        (i) =>
          locked.has(multiItemKey(i, host.granularity)) ||
          host._isMultiItemDateDisabled(i),
      );
  getCommitMultiList(host, preserved, 'bulk', options);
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
