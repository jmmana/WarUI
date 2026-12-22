import { sortByLocale as sortChipsByLocale } from './chip-i18n.js';
import {
  type ChipGroupRow,
  getChipGroupText,
  isChipGroupRecord,
} from './chip-group-model.js';
import type { WarChipGroupHost } from './chip-group-host.js';

/** Applies the mode and the limit to a list of values. */
export function resolveChipGroupValue(
  host: WarChipGroupHost,
  values: readonly string[],
): string[] {
  if (host.selectionMode === 'none') return [];
  const unique = [...new Set(values)];
  if (host.selectionMode === 'single') return unique.slice(0, 1);
  return host.maxSelected > 0 ? unique.slice(0, host.maxSelected) : unique;
}

/** Resolve chip group item. */
export function resolveChipGroupItem(
  host: WarChipGroupHost,
  item: unknown,
): ChipGroupRow | undefined {
  const plain = getChipGroupText(item);
  if (plain !== undefined)
    return { value: plain, label: plain, data: item, record: {} };
  if (!isChipGroupRecord(item)) return undefined;
  const rawLabel = getChipGroupText(item[host.itemLabel]);
  const rawValue = getChipGroupText(item[host.itemValue]);
  const label = rawLabel ?? rawValue;
  if (label === undefined) return undefined;
  return { value: rawValue ?? label, label, data: item, record: item };
}

/** Drops invalid items so `items` and the rendered chips share their indexes. */
export function parseChipGroupItems(host: WarChipGroupHost): void {
  const source: unknown[] = Array.isArray(host.items) ? host.items : [];
  const rows: ChipGroupRow[] = [];
  const valid: unknown[] = [];
  for (const item of source) {
    const row = resolveChipGroupItem(host, item);
    if (!row) continue;
    rows.push(row);
    valid.push(item);
  }
  if (valid.length !== source.length || source !== host.items)
    host.items = valid;
  host.rows = rows;
}

/** Get chip group item index. */
export function getChipGroupItemIndex(
  host: WarChipGroupHost,
  target: unknown,
): number {
  const direct = host.items.indexOf(target);
  if (direct >= 0) return direct;
  const key = getChipGroupText(target);
  return key === undefined
    ? -1
    : host.rows.findIndex((row) => row.value === key);
}

/** Appends an item. Returns false when it is invalid, a duplicate under `unique`, or `war-add` was cancelled. Safe before the element is connected. */
export function applyChipGroupAdd(
  host: WarChipGroupHost,
  item: unknown,
): boolean {
  const source: unknown[] = Array.isArray(host.items) ? host.items : [];
  const row = resolveChipGroupItem(host, item);
  if (!row) return false;
  parseChipGroupItems(host);
  if (host.unique && host.rows.some((other) => other.value === row.value))
    return false;
  const detail = {
    value: row.value,
    label: row.label,
    data: row.data,
    index: source.length,
  };
  if (!emitChipGroupEvent(host, 'add', detail, true)) return false;
  host.items = [...host.items, item];
  parseChipGroupItems(host);
  emitChipGroupEvent(host, 'items-change', {
    items: [...host.items],
    reason: 'add',
  });
  syncChipGroupFilters(host, 'add');
  host.emitInteraction('add');
  return true;
}

/** Remove chip group item at. */
export function applyChipGroupRemoveAt(
  host: WarChipGroupHost,
  index: number,
  keepFocus = false,
): boolean {
  const row = host.rows[index];
  if (!row) return false;
  const detail = {
    value: row.value,
    label: row.label,
    data: row.data,
    index,
  };
  if (!emitChipGroupEvent(host, 'remove', detail, true)) return false;
  // A listener may have changed the items; find the entry again.
  const current =
    host.items[index] === row.data ? index : host.items.indexOf(row.data);
  if (current < 0) return false;
  if (keepFocus) host.pendingFocus = current;
  host.items = host.items.filter((_, i) => i !== current);
  parseChipGroupItems(host);
  emitChipGroupEvent(host, 'items-change', {
    items: [...host.items],
    reason: 'remove',
  });
  syncChipGroupFilters(host, 'remove');
  host.emitInteraction('remove');
  return true;
}

/** Removes every item and clears the selection. Returns false when there was nothing to clear or `war-clear` was cancelled. */
export function applyChipGroupClear(host: WarChipGroupHost): boolean {
  parseChipGroupItems(host);
  const hadSelection = host.selectionMode !== 'none' && host.value.length > 0;
  if (host.rows.length === 0 && !hadSelection) return false;
  const values = host.rows.map((row) => row.value);
  const count = getChipGroupActiveValues(host).length;
  if (!emitChipGroupEvent(host, 'clear', { values, count }, true)) return false;
  host.items = [];
  host.rows = [];
  if (hadSelection) {
    host.value = [];
    emitChipGroupEvent(host, 'selection-change', {
      value: [],
      mode: host.selectionMode,
    });
  }
  emitChipGroupEvent(host, 'items-change', { items: [], reason: 'clear' });
  syncChipGroupFilters(host, 'clear');
  host.emitInteraction('clear');
  return true;
}

/** Sets the count of the first chip with the given value; live update for facets. */
export function setChipGroupCount(
  host: WarChipGroupHost,
  value: string,
  count: number,
): boolean {
  const chip = host.chips.find(
    (candidate) => candidate.resolvedValue === value,
  );
  if (!chip) return false;
  chip.count = count;
  return true;
}

/** Sorts data-driven `items` using locale-aware collation (`Intl.Collator`). */
export function applyChipGroupSort(
  host: WarChipGroupHost,
  locale = host.ownerDocument.documentElement.lang || 'en',
  options?: Intl.CollatorOptions,
): void {
  parseChipGroupItems(host);
  const sorted = sortChipsByLocale(
    host.rows,
    (row) => row.label,
    locale,
    options,
  );
  host.items = sorted.map((row) => row.data);
  parseChipGroupItems(host);
  emitChipGroupEvent(host, 'items-change', {
    items: [...host.items],
    reason: 'sort',
  });
}

/** Values that count as active: the selection, or every enabled chip when nothing is selectable. */
export function getChipGroupActiveValues(host: WarChipGroupHost): string[] {
  if (host.selectionMode !== 'none') return [...host.value];
  const managed = new Set<Element>([...host.itemChips, ...host.recentChips]);
  const fixed = host.chips
    .filter((chip) => !managed.has(chip) && !chip.isDisabled)
    .map((chip) => chip.resolvedValue);
  return [...fixed, ...host.rows.map((row) => row.value)];
}

/** The `data` of the selected chips, or of every active chip when nothing is selectable. */
export function getChipGroupSelectedData(host: WarChipGroupHost): unknown[] {
  const values = new Set(getChipGroupActiveValues(host));
  return host.chips
    .filter((chip) => values.has(chip.resolvedValue))
    .map((chip) => chip.data);
}

/** Dispatches a group event; a throwing host listener never stops the change. */
export function emitChipGroupEvent<T>(
  host: WarChipGroupHost,
  name: string,
  detail: T,
  cancelable = false,
): boolean {
  try {
    return host.emit(name, detail, { cancelable });
  } catch {
    return true;
  }
}

/** Sync chip group filters. */
export function syncChipGroupFilters(
  host: WarChipGroupHost,
  reason: string,
): void {
  if (!host.filters) return;
  const values = getChipGroupActiveValues(host);
  emitChipGroupEvent(host, 'filters-change', {
    count: values.length,
    values,
    reason,
  });
}
