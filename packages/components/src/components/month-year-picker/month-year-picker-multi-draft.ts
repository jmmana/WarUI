import type { MonthYearPickerHost } from './month-year-picker-host.js';
import {
  type WarMonthYearPickerMultiApiOptions,
  multiItemKey,
  type WarMonthYearPickerMultiValueItem,
  multiItemIndex,
  formatMultiOutput,
  type WarMonthYearPickerMultiValueInput,
  normalizeMultiList,
  type WarMonthYearPickerMultiPreset,
} from './month-year-picker-multi.js';
import { _now } from './month-year-picker-mode-storage.js';
import { _isControlledMulti, getWorkingMultiList, _lockedKeys, _isMultiItemLocked, _isMultiItemDateDisabled } from './month-year-picker-multi-list.js';
import { _visibleMultiItems } from './month-year-picker-multi-selection-api.js';

/** Removes the visible unlocked items; returns null when the minimum blocks it. */
function getDeselectVisible(
  host: MonthYearPickerHost,
  visible: WarMonthYearPickerMultiValueItem[],
  current: WarMonthYearPickerMultiValueItem[],
  options: WarMonthYearPickerMultiApiOptions,
): WarMonthYearPickerMultiValueItem[] | null {
  const locked = _lockedKeys(host);
  const visKeys = new Set(
      visible.map((i) => multiItemKey(i, host.granularity)),
    );
  const next = current.filter((i) => {
      const k = multiItemKey(i, host.granularity);
      return !visKeys.has(k) || locked.has(k);
    });
    if (
      !options.force &&
      host.minSelections !== null &&
      host.minEnforcement === 'prevent-deselect' &&
      next.length < host.minSelections
    ) {
      return null;
    }
  return next;
}

/** Executes selectAll for WarMonthYearPicker. */
export function setAll(
  host: MonthYearPickerHost,
  options: WarMonthYearPickerMultiApiOptions = {},
): void {
  const visible = _visibleMultiItems(host)
    .filter((i) => !_isMultiItemDateDisabled(host, i));
  const current = getWorkingMultiList(host);
  const curKeys = new Set(
    current.map((i) => multiItemKey(i, host.granularity)),
  );
  const allSelected =
    visible.length > 0 &&
    visible.every((i) => curKeys.has(multiItemKey(i, host.granularity)));

  let next: WarMonthYearPickerMultiValueItem[];
  let truncated = false;
  let action: 'select-all' | 'deselect-all';

  if (allSelected) {
    action = 'deselect-all';
    const kept = getDeselectVisible(host, visible, current, options);
    if (!kept) return;
    next = kept;
  } else {
    action = 'select-all';
    next = [...current];
    truncated = computeExistingOfSelectAllEarly(curKeys, visible, host, options, next, truncated);
  }

  const prevKeys = new Set(curKeys);
  const nextKeys = new Set(next.map((i) => multiItemKey(i, host.granularity)));
  const added = next.filter(
    (i) => !prevKeys.has(multiItemKey(i, host.granularity)),
  );
  const removed = current.filter(
    (i) => !nextKeys.has(multiItemKey(i, host.granularity)),
  );
  if (host._commitMultiList(next, 'bulk', options)) {
    host._emit('war-bulk-change', { action, added, removed, truncated });
  }
}
/** Computes existing of select all early for selectAll. */
function computeExistingOfSelectAllEarly(curKeys: Set<string>, visible: WarMonthYearPickerMultiValueItem[], host: MonthYearPickerHost, options: WarMonthYearPickerMultiApiOptions, next: WarMonthYearPickerMultiValueItem[], truncated: boolean) {
  const existing = new Set(curKeys);
  const toAdd = visible
    .filter((i) => !existing.has(multiItemKey(i, host.granularity)))
    .sort(
      (a, b) => multiItemIndex(a, host.granularity) -
        multiItemIndex(b, host.granularity)
    );
  for (const item of toAdd) {
    if (!options.force &&
      host.maxSelections !== null &&
      next.length >= host.maxSelections) {
      truncated = true;
      break;
    }
    next.push(item);
  }
  return truncated;
}

/** Executes applyDraft for WarMonthYearPicker. */
export function applyDraft(host: MonthYearPickerHost): void {
  if (host.commitMode !== 'apply' || host._multiDraft === null) return;
  const draft = host._multiDraft;
  host._multiDraft = null;
  if (!_isControlledMulti(host)) {
    host._internalMulti = draft;
  }
  const formatted = formatMultiOutput(
    draft,
    host.granularity,
    host.valueFormat,
  );
  host._emit('war-selection-change', {
    value: formatted,
    added: draft,
    removed: [],
    source: 'api',
  });
  host._emit('war-apply', { value: formatted });
  host.hide('apply');
}
/** Executes cancelDraft for WarMonthYearPicker. */
export function cancelDraft(host: MonthYearPickerHost): void {
  if (host.commitMode !== 'apply') return;
  const discarded = host._multiDraft ?? [];
  host._multiDraft = null;
  host._emit('war-cancel', { discarded });
  host.hide('cancel');
}
/** Executes jumpToNextSelectedYear for WarMonthYearPicker. */
export function getJumpToNextSelectedYear(
  host: MonthYearPickerHost,
): number | null {
  const years = Array.from(
    new Set(getWorkingMultiList(host).map((i) => i.year)),
  ).sort((a, b) => a - b);
  if (years.length === 0) return null;
  const next = years.find((y) => y > host.viewYear) ?? years[0]!;
  host.viewYear = next;
  host._emit('war-navigate', {
    viewYear: host.viewYear,
    pageStartYear: host._pageStartYear,
  });
  return next;
}
/** Executes applyMultiPreset for WarMonthYearPicker. */
export function applyMultiPreset(
  host: MonthYearPickerHost,
  presetId: string,
): boolean {
  const preset = host.multiPresets?.find((p) => p.id === presetId);
  if (!preset) return false;
  const ref = host.presetReferenceDate ?? _now(host);
  let rawItems: WarMonthYearPickerMultiValueInput[];
  try {
    rawItems = preset.resolve(ref);
  } catch {
    return false;
  }

  const candidates = normalizeMultiList(
    rawItems,
    host.granularity,
    'chronological',
  );
  return computeSkipped(candidates, host, preset);
}

/** Computes skipped for applyMultiPreset. */
function computeSkipped(candidates: WarMonthYearPickerMultiValueItem[], host: MonthYearPickerHost, preset: WarMonthYearPickerMultiPreset) {
  const skipped: WarMonthYearPickerMultiValueItem[] = [];
  const valid: WarMonthYearPickerMultiValueItem[] = [];
  for (const item of candidates) {
    if (_isMultiItemDateDisabled(host, item)) {
      skipped.push(item);
    } else {
      valid.push(item);
    }
  }

  const base = host.presetMode === 'merge'
    ? getWorkingMultiList(host).map((i) => ({ ...i }))
    : getWorkingMultiList(host).filter((i) => _isMultiItemLocked(host, i));
  const existingKeys = new Set(
    base.map((i) => multiItemKey(i, host.granularity))
  );
  let truncated = false;
  const added: WarMonthYearPickerMultiValueItem[] = [];

  for (const item of valid) {
    const k = multiItemKey(item, host.granularity);
    if (existingKeys.has(k)) continue;
    if (host.maxSelections !== null && base.length >= host.maxSelections) {
      truncated = true;
      break;
    }
    base.push(item);
    existingKeys.add(k);
    added.push(item);
  }

  host._multiActivePresetId = preset.id;
  host._commitMultiList(base, 'preset');
  host._emit('war-preset-apply', {
    id: preset.id,
    added,
    skipped,
    truncated,
  });
  return true;
}
