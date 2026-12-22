import type { MultiSelectHost } from './multi-select-host.js';
import type { OptionItem } from '@warlockcode/warui-core/listbox/options';
import { multiSelectBulkMessage, multiSelectSnapshot } from './ms-commands.js';
import { multiSelectStep } from './ms-keys.js';
import { MultiSelectKeySet } from './ms-large.js';
import { multiSelectCanReorder } from './ms-pointer.js';
import { BulkSelection } from '@warlockcode/warui-core/listbox/bulk-selection';
import { isGroupDisabled, updateMoveAcrossGroups } from './multi-select-groups.js';
import { groupKeyOf, handleActivate } from './multi-select-keyboard.js';
import { setOpen } from './multi-select-open-state.js';

/** Executes setValueSilently for WarMultiSelect. */
export function setValueSilently(host: MultiSelectHost, values: readonly unknown[]): void {
  host.silent = true;
  try {
    host.model.setValue([...values], { force: true, reason: 'api' });
  } finally {
    host.silent = false;
  }
}

/** Executes batch for WarMultiSelect. */
export function batch(host: MultiSelectHost, run: () => void): void {
  const previous = [...host.model.values];
  host.silent = true;
  try {
    run();
  } catch (error) {
    host.model.setValue(previous, { force: true, reason: 'api' });
    throw error;
  } finally {
    host.silent = false;
  }
  const value = [...host.model.values];
  const operations = [
    ...value
      .filter((v) => !previous.includes(v))
      .map((v) => ({ op: 'add', value: v })),
    ...previous
      .filter((v) => !value.includes(v))
      .map((v) => ({ op: 'remove', value: v })),
  ];
  host.emit('change', {
    value,
    added: operations.filter((o) => o.op === 'add').map((o) => o.value),
    removed: operations.filter((o) => o.op === 'remove').map((o) => o.value),
    reason: 'api',
    batched: true,
    transaction: ++host.txCounter,
    operations,
  });
}

/** Computes selectedValues for WarMultiSelect. */
export function selectedValues(host: MultiSelectHost): readonly unknown[] {
  return host.model.values;
}

/** Executes show for WarMultiSelect. */
export function openSrc(host: MultiSelectHost): void {
  setOpen(host, true);
}

/** Executes hide for WarMultiSelect. */
export function closeSrc(host: MultiSelectHost): void {
  setOpen(host, false);
}

/** Executes select for WarMultiSelect. */
export function select(host: MultiSelectHost, value: unknown): boolean {
  return host.model.select(value, 'api');
}

/** Executes deselect for WarMultiSelect. */
export function deselect(host: MultiSelectHost, value: unknown): boolean {
  return host.model.deselect(value, 'api');
}

/** Executes clear for WarMultiSelect. */
export function clear(host: MultiSelectHost): boolean {
  return host.model.clear();
}

/** Executes invert for WarMultiSelect. */
export function applyInvertedSelection(host: MultiSelectHost): boolean {
  const result = bulk(host).invert('visible');
  host.requestUpdate();
  return result.applied;
}

/** Executes canonicalValue for WarMultiSelect. */
export function canonicalValue(host: MultiSelectHost, v: unknown): unknown {
  const eq = host.isOptionEqual ?? host.valueEquals;
  if (!eq) return v;
  const hit = host.seenValues.find((x) => eq(x, v));
  if (hit !== undefined || host.seenValues.some((x) => Object.is(x, v)))
    return hit ?? v;
  host.seenValues.push(v);
  return v;
}

/** Executes normalizeAll for WarMultiSelect. */
export function normalizeAll(host: MultiSelectHost, items: readonly unknown[]): readonly unknown[] {
  const fn = host.normalizeOption;
  if (!fn) return items;
  const out: unknown[] = [];
  const bad: unknown[] = [];
  for (const raw of items) {
    const n = fn(raw);
    if (n === null || n === undefined) bad.push(raw);
    else out.push(n);
  }
  host.invalidOptions = bad;
  if (bad.length > 0) host.emit('option-diagnostics', { invalid: bad });
  return out;
}

/** Executes bulkSelectAll for WarMultiSelect. */
export function applyBulkSelectAll(host: MultiSelectHost, scope: 'all' | 'visible' = 'all'): boolean {
  const result = bulk(host).selectAll(scope);
  host.requestUpdate();
  return result.applied;
}

/** Computes selectionSummary for WarMultiSelect. */
export function selectionSummary(host: MultiSelectHost): string {
  return multiSelectBulkMessage(
    host.model.size,
    host.bulkTemplates,
    host.locale || undefined,
  );
}

/** Executes exportSelection for WarMultiSelect. */
export function exportSelection(host: MultiSelectHost, descriptor?: Record<string, unknown>): string {
  return multiSelectSnapshot(host.model.values, descriptor);
}

/** Executes apply for WarMultiSelect. */
export function apply(host: MultiSelectHost): void {
  host.draftBase = undefined;
  setOpen(host, false);
  host.emit('apply', { value: [...host.model.values] });
}

/** Executes cancel for WarMultiSelect. */
export function handleCancel(host: MultiSelectHost): void {
  setOpen(host, false);
}

/** Executes moveValue for WarMultiSelect. */
export function moveValue(host: MultiSelectHost, from: number, to: number): boolean {
  if (
    !multiSelectCanReorder(
      host.model.values,
      from,
      to,
      new Set(host.pinnedValues),
      host.canReorder,
    )
  ) {
    host.emit('reorder-rejected', { from, to });
    return false;
  }
  const ok = host.model.reorder(from, to);
  if (ok) host.emit('reorder', { from, to });
  return ok;
}

/** Executes orderedValue for WarMultiSelect. */
export function orderedValue(host: MultiSelectHost): readonly unknown[] {
  if (host.selectionOrder !== 'option') return host.model.values;
  const rank = new Map(
    host.results.map((o, i) => [host.optionModel.committedOf(o), i]),
  );
  return [...host.model.values].sort(
    (a, b) => (rank.get(a) ?? Infinity) - (rank.get(b) ?? Infinity),
  );
}

/** Executes isSelected for WarMultiSelect. */
export function isSelected(host: MultiSelectHost, value: unknown): boolean {
  const src = host.model.values;
  if (host.selectedKeys?.src !== src)
    host.selectedKeys = { src, set: new MultiSelectKeySet(src) };
  return host.selectedKeys.set.has(value);
}

/** Executes siblingValues for WarMultiSelect. */
export function siblingValues(host: MultiSelectHost): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  const form = host.form;
  if (form) for (const [k, v] of new FormData(form)) out[k] = v;
  return { ...out, ...host.siblings };
}

/** Executes setValue for WarMultiSelect. */
export function setValue(host: MultiSelectHost, values: readonly unknown[], options: { silent?: boolean } = {},): void {
  if (host.destroyed) return;
  if (options.silent) host.setValueSilently(values);
  else host.model.setValue([...values], { force: true, reason: 'api' });
}

/** Executes bulk for WarMultiSelect. */
export function bulk(host: MultiSelectHost): BulkSelection<unknown> {
  const toBulk = (list: readonly OptionItem<unknown>[]) =>
    list.map((o) => ({
      value: host.optionModel.committedOf(o),
      disabled: o.disabled,
    }));
  return new BulkSelection<unknown>({
    model: host.model,
    options: () => toBulk(host.optionModel.options),
    visible: () => toBulk(host.results),
    onAnnounce: (message) => {
      host.bulkMessage = message;
    },
  });
}

/** Handles onBulk callback for WarMultiSelect. */
export function handleBulkToggle(host: MultiSelectHost): void {
  if (host.locked) return;
  const selection = bulk(host);
  for (const o of host.results)
    host.labelCache.set(host.optionModel.committedOf(o), o.label);
  if (selection.state('visible') === 'all') selection.clearAll('visible');
  else selection.selectAll('visible');
  host.requestUpdate();
}

/** Executes toggle for WarMultiSelect. */
export function toggle(host: MultiSelectHost, option: OptionItem<unknown>): void {
  if (
    option.disabled ||
    host.locked ||
    isGroupDisabled(host, groupKeyOf(host, option.item))
  )
    return;
  const committed = host.optionModel.committedOf(option);
  host.labelCache.set(committed, option.label);
  host.model.toggle(committed);
  if (host.filterResetOn.includes('select') && host.query !== '')
    host.setFilter('');
  if (host.closeOnSelect) setOpen(host, false);
  host.input?.focus();
  host.requestUpdate();
}

/** Executes move for WarMultiSelect. */
export function updateMove(host: MultiSelectHost, direction: 1 | -1): void {
  if (updateMoveAcrossGroups(host, direction)) return;
  const next = multiSelectStep(
    host.tracker.index,
    host.results.length,
    direction,
    (i) => !!host.results[i]?.disabled,
    host.wrapNavigation,
  );
  if (next < 0) return;
  handleActivate(host, next);
}

/** Executes isLockedValue for WarMultiSelect. */
export function isLockedValue(host: MultiSelectHost, value: unknown): boolean {
  if (host.lockedValues.some((l) => Object.is(l, value))) return true;
  if (!host.lockedField) return false;
  const item = host.optionModel.find(value);
  const raw = item?.item as Record<string, unknown> | undefined;
  return raw?.[host.lockedField] === true;
}
