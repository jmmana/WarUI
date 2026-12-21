import type { DataListHost } from './data-list-host.js';
import { applyLimits,diffKeys,rangeBetween,sameKeys } from './selection.js';
import type { WarDataListKey,WarDataListSelectionChange,WarDataListSelectionSource } from './types.js';
import { selectableRow } from './data-list-selection-render.js';
import { getSelectableKeys } from './data-list-selection-render.js';

/** Executes commitSelection for WarDataList. */
export function getCommitSelection(host: DataListHost, proposed: WarDataListKey[], reason: string, source: WarDataListSelectionSource,): boolean {
  const current = host.selectedKeys;
  let keys = [...new Set(proposed)];
  const limited = applyLimits(
    keys,
    current,
    host.minSelection,
    host.maxSelection,
  );
  if (limited.limited) {
    host.event('selectionLimit', {
      limit: limited.limited,
      requested: keys,
      kept: limited.keys,
    });
    keys = limited.keys;
  }
  if (host.beforeSelectionChange) {
    const verdict = host.beforeSelectionChange({
      current: [...current],
      proposed: keys,
      reason,
    });
    if (verdict === false) return false;
    if (Array.isArray(verdict)) keys = verdict;
  }
  if (sameKeys(keys, current)) return false;
  const { added, removed } = diffKeys(current, keys);
  if (!host.selectionControlled) host.selectedKeys = keys;
  host.event('selectionChange', {
    keys,
    added,
    removed,
    reason,
    source,
  } satisfies WarDataListSelectionChange);
  announceSelection(host, keys.length);
  if (host.selectionControlled) host.requestUpdate();
  return true;
}

/** Executes announceSelection for WarDataList. */
export function announceSelection(host: DataListHost, count: number): void {
  if (!host.announceSelectionChanges) return;
  const total = host.totalCount ?? host.total ?? host.rows.length;
  host.selectionAnnouncement = host.selectionAnnouncementFormatter
    ? host.selectionAnnouncementFormatter({
        count,
        total,
        locale: host.lang || 'en',
      })
    : `${new Intl.NumberFormat(host.lang || 'en').format(count)} of ${new Intl.NumberFormat(host.lang || 'en').format(total)} selected`;
}

/** Executes selectKeys for WarDataList. */
export function setKeys(host: DataListHost, keys: WarDataListKey[], options: { additive?: boolean } = {},): void {
  const valid = keys.filter(
    (key) => host.byKey.has(key) && selectableRow(host, host.byKey.get(key)!),
  );
  getCommitSelection(host, 
    options.additive ? [...host.selectedKeys, ...valid] : valid,
    'api',
    'api',
  );
}

/** Executes deselectKeys for WarDataList. */
export function getDeselectKeys(host: DataListHost, keys: WarDataListKey[]): void {
  getCommitSelection(host, 
    host.selectedKeys.filter((key) => !keys.includes(key)),
    'api',
    'api',
  );
}

/** Executes toggleKey for WarDataList. */
export function toggleKey(host: DataListHost, key: WarDataListKey): void {
  if (host.isSelected(key)) host.deselectKeys([key]);
  else host.selectKeys([key], { additive: true });
}

/** Executes selectRange for WarDataList. */
export function setRange(host: DataListHost, from: WarDataListKey, to: WarDataListKey): void {
  const order = host.rows.map((row) => row.key);
  getCommitSelection(host, 
    [
      ...host.selectedKeys,
      ...rangeBetween(order, from, to, (key) =>
        selectableRow(host, host.byKey.get(key)!),
      ),
    ],
    'api',
    'api',
  );
}

/** Executes selectAll for WarDataList. */
export function setAll(host: DataListHost): void {
  getUserSelectAll(host, 'api');
}

/** Executes clearSelection for WarDataList. */
export function closeSelection(host: DataListHost): void {
  host.allMode = false;
  host.exceptions.clear();
  getCommitSelection(host, [], 'api', 'api');
}

/** Executes userSelectAll for WarDataList. */
export function getUserSelectAll(host: DataListHost, source: WarDataListSelectionSource): void {
  if (host.selectionMode !== 'multiple') return;
  const keys = getSelectableKeys(host, host.selectAllScope);
  const all =
    host.selectAllScope === 'dataset' && host.selectionModel === 'exclude';
  if (all) {
    host.allMode = true;
    host.exceptions.clear();
    host.event('selectAllDataset', { count: host.selectedCount });
  }
  getCommitSelection(host, keys, 'select-all', source);
  host.event('selectAllChange', {
    scope: host.selectAllScope,
    count: host.selectedCount,
    checked: true,
  });
}

/** Executes selectAllDataset for WarDataList. */
export function setAllDataset(host: DataListHost): void {
  host.allMode = true;
  host.exceptions.clear();
  getCommitSelection(host, 
    getSelectableKeys(host, 'loaded'),
    'select-all-dataset',
    'user',
  );
  host.event('selectAllDataset', { count: host.selectedCount });
}

/** Executes scrollToKey for WarDataList. */
export function scrollToKey(host: DataListHost, key: WarDataListKey): boolean {
  const index = host.rows.findIndex((row) => row.key === key);
  if (index < 0) return false;
  if (host.virtualize && !host.rangeMode)
    host.viewportStart = Math.max(
      0,
      index - Math.floor(host.viewportCount / 2),
    );
  void host.updateComplete.then(() =>
    host.shadowRoot
      ?.querySelector<HTMLElement>(`[data-index="${index}"]`)
      ?.scrollIntoView?.({ block: 'nearest' }),
  );
  return true;
}

/** Executes additive for WarDataList. */
export function additive(host: DataListHost, event: MouseEvent | KeyboardEvent): boolean {
  return host.additiveModifier === 'ctrl'
    ? event.ctrlKey
    : host.additiveModifier === 'meta'
      ? event.metaKey
      : event.ctrlKey || event.metaKey;
}
