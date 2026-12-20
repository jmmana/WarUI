import type { MonthYearPickerHost } from './month-year-picker-host.js';
import {
  type WarMonthYearPickerMultiValueItem,
  normalizeMultiList,
  multiItemKey,
  multiItemIndex,
  type WarMonthYearPickerMultiSource,
  type WarMonthYearPickerMultiApiOptions,
  formatMultiOutput,
} from './month-year-picker-multi.js';
import {
  type WarMonthYearPickerRangePoint,
  compareRangePoints,
} from './month-year-picker-range.js';
import { getRangeBoundsPoints } from './month-year-picker-range-state.js';

/** Executes _checkMultiMinMaxWarning for WarMonthYearPicker. */
export function _checkMultiMinMaxWarning(host: MonthYearPickerHost): void {
  if (
    host.minSelections !== null &&
    host.maxSelections !== null &&
    host.minSelections > host.maxSelections &&
    !host._warnedMinMaxMulti
  ) {
    host._warnedMinMaxMulti = true;
    console.error(
      '[war-month-year-picker] minSelections cannot be greater than maxSelections.',
    );
  }
}
/** Executes _isControlledMulti for WarMonthYearPicker. */
export function _isControlledMulti(host: MonthYearPickerHost): boolean {
  return host.multiValue !== undefined;
}
/** Executes _activeMultiList for WarMonthYearPicker. */
export function getActiveMultiList(
  host: MonthYearPickerHost,
): WarMonthYearPickerMultiValueItem[] {
  if (_isControlledMulti(host)) {
    return normalizeMultiList(
      host.multiValue ?? [],
      host.granularity,
      host.valueOrder,
    );
  }
  return host._internalMulti;
}
/** Executes _workingMultiList for WarMonthYearPicker. */
export function getWorkingMultiList(
  host: MonthYearPickerHost,
): WarMonthYearPickerMultiValueItem[] {
  if (host.commitMode === 'apply' && host._multiDraft !== null) {
    return host._multiDraft;
  }
  return getActiveMultiList(host);
}
/** Executes _lockedKeys for WarMonthYearPicker. */
export function _lockedKeys(host: MonthYearPickerHost): Set<string> {
  const items = normalizeMultiList(
    host.lockedValues ?? [],
    host.granularity,
    'selection',
  );
  return new Set(items.map((i) => multiItemKey(i, host.granularity)));
}
/** Executes _isMultiItemLocked for WarMonthYearPicker. */
export function _isMultiItemLocked(
  host: MonthYearPickerHost,
  item: WarMonthYearPickerMultiValueItem,
): boolean {
  return _lockedKeys(host).has(multiItemKey(item, host.granularity));
}
/** Executes _isMultiItemDateDisabled for WarMonthYearPicker. */
export function _isMultiItemDateDisabled(
  host: MonthYearPickerHost,
  item: WarMonthYearPickerMultiValueItem,
): boolean {
  const { minPoint, maxPoint } = getRangeBoundsPoints(host);
  const pt: WarMonthYearPickerRangePoint = {
    year: item.year,
    month: item.month ?? 1,
  };
  if (minPoint && compareRangePoints(pt, minPoint, host.granularity) < 0) {
    return true;
  }
  if (maxPoint && compareRangePoints(pt, maxPoint, host.granularity) > 0) {
    return true;
  }
  if (host.isItemDisabled && host.isItemDisabled(item)) {
    return true;
  }
  return false;
}
/** Executes _orderMultiList for WarMonthYearPicker. */
export function _orderMultiList(
  host: MonthYearPickerHost,
  items: WarMonthYearPickerMultiValueItem[],
): WarMonthYearPickerMultiValueItem[] {
  const copy = items.map((i) =>
    host.granularity === 'year'
      ? { year: i.year }
      : { year: i.year, month: i.month ?? 1 },
  );
  if (host.valueOrder === 'chronological') {
    copy.sort(
      (a, b) =>
        multiItemIndex(a, host.granularity) -
        multiItemIndex(b, host.granularity),
    );
  }
  return copy;
}
/** Executes _commitMultiList for WarMonthYearPicker. */
export function getCommitMultiList(
  host: MonthYearPickerHost,
  nextRaw: WarMonthYearPickerMultiValueItem[],
  source: WarMonthYearPickerMultiSource,
  options: WarMonthYearPickerMultiApiOptions = {},
): boolean {
  const prev = getWorkingMultiList(host);
  const next = _orderMultiList(host, nextRaw);
  const prevKeys = new Set(prev.map((i) => multiItemKey(i, host.granularity)));
  const nextKeys = new Set(next.map((i) => multiItemKey(i, host.granularity)));
  const added = next.filter(
    (i) => !prevKeys.has(multiItemKey(i, host.granularity)),
  );
  const removed = prev.filter(
    (i) => !nextKeys.has(multiItemKey(i, host.granularity)),
  );

  if (added.length === 0 && removed.length === 0) return false;

  if (host.beforeToggle) {
    const ok = host.beforeToggle({ added, removed, next, source });
    if (ok === false) return false;
  }

  // Track selection-time order for replace-oldest/replace-newest
  for (const r of removed) {
    const k = multiItemKey(r, host.granularity);
    host._multiOrderLog = host._multiOrderLog.filter((x) => x !== k);
  }
  for (const a of added) {
    const k = multiItemKey(a, host.granularity);
    host._multiOrderLog = host._multiOrderLog.filter((x) => x !== k);
    host._multiOrderLog.push(k);
  }

  if (source !== 'preset') {
    host._multiActivePresetId = null;
  }

  if (host.commitMode === 'apply' && host.open) {
    host._multiDraft = next;
    host._emit('war-draft-change', { draft: next });
    return true;
  }

  return computeFormatted(host, next, options, added, removed, source);
}

/** Computes formatted for _commitMultiList. */
function computeFormatted(host: MonthYearPickerHost, next: WarMonthYearPickerMultiValueItem[], options: WarMonthYearPickerMultiApiOptions, added: WarMonthYearPickerMultiValueItem[], removed: WarMonthYearPickerMultiValueItem[], source: string) {
  if (!_isControlledMulti(host)) {
    host._internalMulti = next;
  }

  const formatted = formatMultiOutput(next, host.granularity, host.valueFormat);
  if (!options.silent) {
    host._emit('war-selection-change', {
      value: formatted,
      added,
      removed,
      source,
    });
  }

  const reached = host.maxSelections !== null && next.length >= host.maxSelections;
  if (reached && !host._wasMaxReached) {
    host._emit('war-max-reached', {
      maxSelections: host.maxSelections!,
      count: next.length,
    });
  }
  host._wasMaxReached = reached;

  host._emit('war-validate', { validity: host.validity });

  if (source !== 'api' || options.announce) {
    const msg = (
      host.messages?.selectedCount ?? `${next.length} selected`
    ).replace('{count}', String(next.length));
    if (msg !== host._lastAnnouncement) {
      host._lastAnnouncement = msg;
      host._liveAnnouncement = msg;
    }
  }

  if (host.closeOnSelect && source === 'click' && !host.inline) {
    host.hide('select');
  }
  return true;
}
