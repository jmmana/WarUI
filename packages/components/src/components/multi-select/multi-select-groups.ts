import type { MultiSelectTreeRow } from './ms-nested.js';
import type { MultiSelectNode, MultiSelectTriState } from './ms-tree.js';
import type { MultiSelectHost } from './multi-select-host.js';
import type { OptionItem } from '@warlockcode/warui-core/listbox/options';
import { multiSelectColumns, multiSelectFlattenTree, multiSelectSetChildren } from './ms-nested.js';
import { multiSelectFindNode, multiSelectGroupSummary, multiSelectNodeState, multiSelectToggleNode, multiSelectTreeOutput, multiSelectTriState } from './ms-tree.js';
import { groupKeyOf, kbGroupOptions, kbGroupKeys, handleActivate } from './multi-select-keyboard.js';
import { computeResults } from './multi-select-open-state.js';

/** Executes toggleGroup for WarMultiSelect. */
export function toggleGroup(host: MultiSelectHost, key: string): void {
  host.groupModel?.toggle(key);
  host.results = computeResults(host);
  host.tracker.update(host.results);
  host.requestUpdate();
}

/** Executes selectGroup for WarMultiSelect. */
export function setGroup(host: MultiSelectHost, key: string): boolean {
  if (isGroupDisabled(host, key)) return false;
  return groupOptions(host, key).reduce(
    (changed, o) =>
      host.model.select(host.optionModel.committedOf(o), 'api') || changed,
    false,
  );
}

/** Executes deselectGroup for WarMultiSelect. */
export function applyDeselectGroup(host: MultiSelectHost, key: string): boolean {
  if (isGroupDisabled(host, key)) return false;
  return groupOptions(host, key).reduce(
    (changed, o) =>
      host.model.deselect(host.optionModel.committedOf(o), 'api') || changed,
    false,
  );
}

/** Executes groupOptions for WarMultiSelect. */
export function groupOptions(host: MultiSelectHost, key: string): OptionItem<unknown>[] {
  return (host.groupRows ?? []).flatMap((row) =>
    row.type === 'option' && row.group === key && !row.option.disabled
      ? [row.option]
      : [],
  );
}

/** Executes collapseGroups for WarMultiSelect. */
export function updateCollapseGroups(host: MultiSelectHost): void {
  host.groupModel?.collapseAll();
  host.results = computeResults(host);
  host.requestUpdate();
}

/** Executes expandGroups for WarMultiSelect. */
export function updateExpandGroups(host: MultiSelectHost): void {
  host.groupModel?.expandAll();
  host.results = computeResults(host);
  host.requestUpdate();
}

/** Executes groupOfValue for WarMultiSelect. */
export function getGroupOfValue(host: MultiSelectHost, value: unknown): string | null | undefined {
  const item = host.optionModel.find(value)?.item;
  return item === undefined ? undefined : groupKeyOf(host, item);
}

/** Executes groupState for WarMultiSelect. */
export function getGroupState(host: MultiSelectHost, key: string): MultiSelectTriState {
  const members = host.optionModel.options
    .filter((o) => groupKeyOf(host, o.item) === key && !o.disabled)
    .map((o) => host.optionModel.committedOf(o));
  return multiSelectTriState(members, host.model.values);
}

/** Executes groupSummary for WarMultiSelect. */
export function getGroupSummary(host: MultiSelectHost): { summaries: readonly { group: string; count: number }[]; singles: readonly unknown[]; } {
  const map = new Map<string, unknown[]>();
  for (const o of host.optionModel.options) {
    const k = groupKeyOf(host, o.item);
    if (k == null) continue;
    const list = map.get(k) ?? [];
    list.push(host.optionModel.committedOf(o));
    map.set(k, list);
  }
  return multiSelectGroupSummary(host.model.values, map);
}

/** Executes isGroupDisabled for WarMultiSelect. */
export function isGroupDisabled(host: MultiSelectHost, key: string | null | undefined): boolean {
  return key != null && host.groups.some((g) => g.id === key && g.disabled);
}

/** Executes selectNode for WarMultiSelect. */
export function selectNode(host: MultiSelectHost, id: unknown): boolean {
  const next = multiSelectToggleNode(
    host.treeData,
    id,
    host.model.values,
    host.cascade,
  );
  return host.model.setValue(next, { reason: 'api' });
}

/** Executes nodeState for WarMultiSelect. */
export function nodeState(host: MultiSelectHost, id: unknown): MultiSelectTriState {
  const n = multiSelectFindNode(host.treeData, id);
  return n ? multiSelectNodeState(n, host.model.values) : 'none';
}

/** Executes expandNode for WarMultiSelect. */
export async function expandNode(host: MultiSelectHost, id: unknown): Promise<boolean> {
  const node = multiSelectFindNode(host.treeData, id);
  const load = host.loadChildren;
  if (!node || !load || node.children || host.loadingNodes.has(id))
    return false;
  host.loadingNodes = new Set([...host.loadingNodes, id]);
  host.failedNodes = new Set([...host.failedNodes].filter((n) => n !== id));
  host.emit('node-loading', { id, loading: true });
  try {
    const kids = await load(node);
    host.treeData = multiSelectSetChildren(host.treeData, id, kids);
    return true;
  } catch (error) {
    host.failedNodes = new Set([...host.failedNodes, id]);
    host.emit('load-error', { id, error });
    return false;
  } finally {
    host.loadingNodes = new Set(
      [...host.loadingNodes].filter((n) => n !== id),
    );
    host.emit('node-loading', { id, loading: false });
  }
}

/** Executes columns for WarMultiSelect. */
export function columns(host: MultiSelectHost, path: readonly unknown[] = []): MultiSelectNode[][] {
  return multiSelectColumns(host.treeData, path);
}

/** Executes jumpGroup for WarMultiSelect. */
export function updateJumpGroup(host: MultiSelectHost, direction: 1 | -1): boolean {
  const keys = kbGroupKeys(host);
  if (!host.groupRows || keys.length === 0) return false;
  const current = host.results[host.tracker.index];
  const here = current
    ? keys.findIndex((k) => kbGroupOptions(host, k).includes(current))
    : -1;
  for (
    let i =
      here < 0 ? (direction === 1 ? 0 : keys.length - 1) : here + direction;
    i >= 0 && i < keys.length;
    i += direction
  ) {
    const first = kbGroupOptions(host, keys[i] ?? '').find((o) => !o.disabled);
    if (first) {
      handleActivate(host, host.results.indexOf(first));
      return true;
    }
  }
  return false;
}

/** Executes treeRows for WarMultiSelect. */
export function treeRows(host: MultiSelectHost): readonly MultiSelectTreeRow[] {
  return multiSelectFlattenTree(host.treeData, {
    indentSize: host.indentSize,
    maxDepth: host.maxDepth,
  });
}

/** Executes treeValue for WarMultiSelect. */
export function treeValue(host: MultiSelectHost): readonly unknown[] {
  return multiSelectTreeOutput(
    host.treeData,
    host.model.values,
    host.treeStrategy,
  );
}

/** Executes moveAcrossGroups for WarMultiSelect. */
export function updateMoveAcrossGroups(host: MultiSelectHost, direction: 1 | -1): boolean {
  if (!host.groupKeyboard || !host.groupRows) return false;
  const keys = kbGroupKeys(host);
  if (host.activeGroup !== undefined) {
    updateStepFromGroupHeader(host, keys, direction);
    return true;
  }
  const current = host.results[host.tracker.index];
  if (!current) return false;
  return direction === -1
    ? handleEnterPreviousGroupHeader(host, keys, current)
    : handleEnterNextGroupHeader(host, keys, current);
}

/** Index in the results of the first or last enabled option of a group, or -1. */
function getEnabledGroupIndex(host: MultiSelectHost, opts: OptionItem<unknown>[], end: 'first' | 'last'): number {
  const list = opts.filter((o) => !o.disabled);
  const o = end === 'first' ? list[0] : list.at(-1);
  return o ? host.results.indexOf(o) : -1;
}

/** Leaves the focused group header into its options or the neighbouring header. */
function updateStepFromGroupHeader(host: MultiSelectHost, keys: string[], direction: 1 | -1): void {
  const at = keys.indexOf(host.activeGroup ?? '');
  if (direction === 1) {
    const to = getEnabledGroupIndex(host, kbGroupOptions(host, host.activeGroup ?? ''), 'first');
    host.activeGroup = undefined;
    if (to >= 0) handleActivate(host, to);
    else if (keys[at + 1] !== undefined) host.activeGroup = keys[at + 1];
  } else if (at > 0) {
    const to = getEnabledGroupIndex(host, kbGroupOptions(host, keys[at - 1] ?? ''), 'last');
    host.activeGroup = undefined;
    if (to >= 0) handleActivate(host, to);
    else host.activeGroup = keys[at - 1];
  }
  host.requestUpdate();
}

/** Moves from the first option of a group up onto its header; true when it did. */
function handleEnterPreviousGroupHeader(host: MultiSelectHost, keys: string[], current: OptionItem<unknown>): boolean {
  const key = keys.find((k) => kbGroupOptions(host, k).includes(current));
  const firstEnabled =
    key === undefined ? -1 : getEnabledGroupIndex(host, kbGroupOptions(host, key), 'first');
  if (key === undefined || firstEnabled !== host.tracker.index) return false;
  host.activeGroup = key;
  host.tracker.setActiveIndex(-1);
  host.requestUpdate();
  return true;
}

/** Moves from the last option of a group down onto the next header; true when it did. */
function handleEnterNextGroupHeader(host: MultiSelectHost, keys: string[], current: OptionItem<unknown>): boolean {
  const key = keys.find((k) => kbGroupOptions(host, k).includes(current));
  const opts = key === undefined ? [] : kbGroupOptions(host, key);
  const nextKey = key === undefined ? undefined : keys[keys.indexOf(key) + 1];
  if (nextKey === undefined || getEnabledGroupIndex(host, opts, 'last') !== host.tracker.index) return false;
  host.activeGroup = nextKey;
  host.tracker.setActiveIndex(-1);
  host.requestUpdate();
  return true;
}

/** Executes toggleGroupSelection for WarMultiSelect. */
export function toggleGroupSelection(host: MultiSelectHost, key: string): boolean {
  const opts = kbGroupOptions(host, key).filter((o) => !o.disabled);
  if (opts.length === 0) return false;
  const all = opts.every((o) =>
    host.model.has(host.optionModel.committedOf(o)),
  );
  for (const o of opts) {
    const v = host.optionModel.committedOf(o);
    host.labelCache.set(v, o.label);
    if (all) host.model.deselect(v, 'deselect');
    else host.model.select(v, 'select');
  }
  host.requestUpdate();
  return true;
}
