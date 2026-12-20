import type { MonthYearPickerHost } from './month-year-picker-host.js';
import {
  type WarMonthYearPickerMultiPeriodShortcut,
  type WarMonthYearPickerMultiValueItem,
  multiItemKey,
  multiItemIndex,
  indexToMultiItem,
} from './month-year-picker-multi.js';
import { clampMonth } from './month-year-picker-model.js';
import { getWorkingMultiList, _lockedKeys, _isMultiItemLocked, _isMultiItemDateDisabled } from './month-year-picker-multi-list.js';

/** Executes _togglePeriodShortcut for WarMonthYearPicker. */
export function _togglePeriodShortcut(
  host: MonthYearPickerHost,
  shortcut: WarMonthYearPickerMultiPeriodShortcut,
): void {
  const { next, prevKeys, current, truncated }: { next: WarMonthYearPickerMultiValueItem[]; prevKeys: Set<string>; current: WarMonthYearPickerMultiValueItem[]; truncated: boolean; } = computeItems(host, shortcut);
  const nextKeys = new Set(next.map((i) => multiItemKey(i, host.granularity)));
  const added = next.filter(
    (i) => !prevKeys.has(multiItemKey(i, host.granularity)),
  );
  const removed = current.filter(
    (i) => !nextKeys.has(multiItemKey(i, host.granularity)),
  );
  if (host._commitMultiList(next, 'bulk')) {
    host._emit('war-bulk-change', {
      action: 'period-shortcut',
      added,
      removed,
      truncated,
    });
  }
}
/** Computes items for _togglePeriodShortcut. */
function computeItems(host: MonthYearPickerHost, shortcut: WarMonthYearPickerMultiPeriodShortcut) {
  const items: WarMonthYearPickerMultiValueItem[] = [];
  const startMonth = clampMonth(host.fiscalYearStartMonth);
  for (const m of shortcut.months) {
    // Handle fiscal wrap across calendar year boundary
    const yr = startMonth > 1 && m < startMonth ? host.viewYear + 1 : host.viewYear;
    const item = { year: yr, month: m };
    if (!_isMultiItemDateDisabled(host, item)) {
      items.push(item);
    }
  }
  const current = getWorkingMultiList(host);
  const curKeys = new Set(
    current.map((i) => multiItemKey(i, host.granularity))
  );
  const allSelected = items.length > 0 &&
    items.every((i) => curKeys.has(multiItemKey(i, host.granularity)));
  const locked = _lockedKeys(host);

  let next: WarMonthYearPickerMultiValueItem[];
  let truncated = false;
  if (allSelected) {
    const targetKeys = new Set(
      items.map((i) => multiItemKey(i, host.granularity))
    );
    next = current.filter((i) => {
      const k = multiItemKey(i, host.granularity);
      return !targetKeys.has(k) || locked.has(k);
    });
  } else {
    next = [...current];
    for (const item of items) {
      const k = multiItemKey(item, host.granularity);
      if (curKeys.has(k)) continue;
      if (host.maxSelections !== null && next.length >= host.maxSelections) {
        truncated = true;
        break;
      }
      next.push(item);
    }
  }

  const prevKeys = new Set(curKeys);
  return { next, prevKeys, current, truncated };
}

type MultiItem = WarMonthYearPickerMultiValueItem;
type MultiList = { year: number; month?: number }[];

/** Applies the modifier-key selection model; returns true when the click was handled. */
function handleModifierSelection(
  host: MonthYearPickerHost,
  item: MultiItem,
  event: MouseEvent | undefined,
  current: MultiList,
  key: string,
): boolean {
  const isTouch =
    event &&
    'pointerType' in event &&
    (event as PointerEvent).pointerType === 'touch';
  const hasMod = Boolean(event?.metaKey || event?.ctrlKey);
  if (host.selectionModel === 'modifier' && !hasMod && !isTouch) {
    const locked = current.filter((i) => _isMultiItemLocked(host, i));
    const next = [...locked];
    if (!next.some((i) => multiItemKey(i, host.granularity) === key)) {
      next.push(item);
    }
    host._multiAnchor = item;
    host._commitMultiList(next, 'click');
    return true;
  }
  return false;
}

/** Toggles an already selected item off, honouring lock and minimum rules. */
function toggleSelectedItem(
  host: MonthYearPickerHost,
  item: MultiItem,
  current: MultiList,
  existingIdx: number,
): void {
  if (!host.toggleOnReselect) return;
  if (_isMultiItemLocked(host, item)) return;
  if (
    host.minSelections !== null &&
    host.minEnforcement === 'prevent-deselect' &&
    current.length - 1 < host.minSelections
  ) {
    return;
  }
  current.splice(existingIdx, 1);
  host._multiAnchor = item;
  host._commitMultiList(current, 'click');
}

/** Makes room for a new item when the maximum is reached; returns false when blocked. */
function getEvictForMaximum(host: MonthYearPickerHost, current: MultiList): boolean {
  if (host.maxBehavior === 'block') return false;
  const locked = _lockedKeys(host);
  const curKeys = new Set(
    current.map((i) => multiItemKey(i, host.granularity)),
  );
  const evictKey =
    host.maxBehavior === 'replace-oldest'
      ? host._multiOrderLog.find((k) => curKeys.has(k) && !locked.has(k))
      : [...host._multiOrderLog]
          .reverse()
          .find((k) => curKeys.has(k) && !locked.has(k));
  if (!evictKey) return false;
  const evictIdx = current.findIndex(
    (i) => multiItemKey(i, host.granularity) === evictKey,
  );
  if (evictIdx >= 0) current.splice(evictIdx, 1);
  return true;
}

/** Executes _handleMultiCellClick for WarMonthYearPicker. */
export function _handleMultiCellClick(
  host: MonthYearPickerHost,
  item: WarMonthYearPickerMultiValueItem,
  event?: MouseEvent,
): void {
  if (_isMultiItemDateDisabled(host, item)) return;
  const key = multiItemKey(item, host.granularity);
  const current = getWorkingMultiList(host).map((i) => ({ ...i }));
  const existingIdx = current.findIndex(
    (i) => multiItemKey(i, host.granularity) === key,
  );

  // Shift-click contiguous run (A03-F16)
  if (host.shiftRangeSelect && event?.shiftKey && host._multiAnchor) {
    const a = multiItemIndex(host._multiAnchor, host.granularity);
    computeB(item, host, a, current);
    return;
  }

  // Modifier-key selection model (A03-F17)
  if (handleModifierSelection(host, item, event, current, key)) return;

  if (existingIdx >= 0) {
    toggleSelectedItem(host, item, current, existingIdx);
    return;
  }

  // Adding new item
  if (host.maxSelections !== null && current.length >= host.maxSelections) {
    if (!getEvictForMaximum(host, current)) return;
  }

  current.push(item);
  host._multiAnchor = item;
  host._commitMultiList(current, 'click');
}
/** Computes b for _handleMultiCellClick. */
function computeB(item: WarMonthYearPickerMultiValueItem, host: MonthYearPickerHost, a: number, current: { year: number; month?: number; }[]) {
  const b = multiItemIndex(item, host.granularity);
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  const curKeys = new Set(
    current.map((i) => multiItemKey(i, host.granularity))
  );
  for (let idx = lo; idx <= hi; idx++) {
    const pt = indexToMultiItem(idx, host.granularity);
    if (_isMultiItemDateDisabled(host, pt)) continue;
    const pk = multiItemKey(pt, host.granularity);
    if (curKeys.has(pk)) continue;
    if (host.maxSelections !== null && current.length >= host.maxSelections) {
      break;
    }
    current.push(pt);
    curKeys.add(pk);
  }
  host._commitMultiList(current, 'click');
}

/** Executes _handleChipDismiss for WarMonthYearPicker. */
export function _handleChipDismiss(
  host: MonthYearPickerHost,
  item: WarMonthYearPickerMultiValueItem,
): void {
  if (!host.chipRemovable || _isMultiItemLocked(host, item)) return;
  const current = getWorkingMultiList(host).map((i) => ({ ...i }));
  if (
    host.minSelections !== null &&
    host.minEnforcement === 'prevent-deselect' &&
    current.length - 1 < host.minSelections
  ) {
    return;
  }
  const key = multiItemKey(item, host.granularity);
  const next = current.filter((i) => multiItemKey(i, host.granularity) !== key);
  if (host._commitMultiList(next, 'chip')) {
    host._emit('war-chip-remove', { item });
    void host.updateComplete.then(() => {
      const nextBtn =
        host.shadowRoot?.querySelector<HTMLElement>('.myp-chip-remove') ??
        host.shadowRoot?.querySelector<HTMLElement>('.myp-control');
      nextBtn?.focus();
    });
  }
}
