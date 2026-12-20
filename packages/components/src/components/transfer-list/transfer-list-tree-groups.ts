import { handleFire } from './transfer-list-events.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { getIds, handleC, handleEntriesFor, isObject } from './transfer-list-model.js';
import { handleVisibleCore } from './transfer-list-visible-entries.js';
import { transferPath, transferText } from './transfer-model.js';
import type { TransferEntry, TransferFieldNames, TransferKey } from './transfer-model.js';

/** Groups items by their parent value, returning roots and the children lookup. */
function groupByParent(host: TransferListHost, items: readonly unknown[], parentField: string) {
  const byParent = new Map<unknown, unknown[]>();
  const roots: unknown[] = [];
  for (const it of items) {
    const pv = isObject(it) ? transferPath(it, parentField) : undefined;
    if (pv === undefined || pv === null) roots.push(it);
    else byParent.set(handleC(host, pv), [...(byParent.get(handleC(host, pv)) ?? []), it]);
  }
  return { byParent, roots };
}

/** Executes flatten for WarTransferList. */
export function handleFlatten(host: TransferListHost, items: readonly unknown[], fn: TransferFieldNames): unknown[] {
  const internals = getTransferListInternals(host);
  const out: unknown[] = [];
  const keyOf = (it: unknown): unknown =>
    handleC(host, host.getItemKey ? host.getItemKey(it) : isObject(it) ? transferPath(it, fn.key ?? 'key') : it);
  const grouped = host.parentField ? groupByParent(host, items, host.parentField) : undefined;
  const childrenOf = (it: unknown, key: unknown): unknown[] =>
    grouped
      ? (grouped.byParent.get(key) ?? [])
      : isObject(it) && Array.isArray(it[host.childrenField])
        ? (it[host.childrenField] as unknown[])
        : [];
  const walk = (list: readonly unknown[], parent: unknown, depth: number): void => {
    for (const it of list) {
      const key = keyOf(it);
      const kids = childrenOf(it, key);
      internals.tree.set(key, { depth, parent, children: kids.map(keyOf) });
      out.push(it);
      walk(kids, key, depth + 1);
    }
  };
  walk(grouped ? grouped.roots : items, undefined, 0);
  return out;
}

/** Executes descendants for WarTransferList. */
export function handleDescendants(host: TransferListHost, canon: unknown): unknown[] {
  const internals = getTransferListInternals(host);
  const out: unknown[] = [];
  for (const c of internals.tree.get(canon)?.children ?? [])
    out.push(c, ...handleDescendants(host, c));
  return out;
}

/** Executes expanded for WarTransferList. */
export function handleExpanded(host: TransferListHost): Set<unknown> {
  const internals = getTransferListInternals(host);
  if (host.expandedKeys)
    return new Set(host.expandedKeys.map((k) => handleC(host, k)));
  internals.expandedInternal ??= new Set(
    [...internals.tree].filter(([, m]) => m.children.length).map(([k]) => k),
  );
  return internals.expandedInternal;
}

/** Executes hiddenByTree for WarTransferList. */
export function handleHiddenByTree(host: TransferListHost, _side: string, canon: unknown): boolean {
  const internals = getTransferListInternals(host);
  const open = handleExpanded(host);
  for (
    let p = internals.tree.get(canon)?.parent;
    p !== undefined;
    p = internals.tree.get(p)?.parent
  )
    if (!open.has(p)) return true;
  return false;
}

/** Executes toggleExpanded for WarTransferList. */
export function toggleExpanded(host: TransferListHost, key: TransferKey, open?: boolean): void {
  const internals = getTransferListInternals(host);
  const canon = handleC(host, key);
  const set = handleExpanded(host);
  const next = new Set(set);
  const will = open ?? !set.has(canon);
  if (will) next.add(canon);
  else next.delete(canon);
  if (!host.expandedKeys) internals.expandedInternal = next;
  host.requestUpdate();
  handleFire(host, will ? 'expand' : 'collapse', will ? 'onExpand' : 'onCollapse', {
    key,
    expandedKeys: [...next],
  });
}

/** Executes groupOf for WarTransferList. */
export function handleGroupOf(host: TransferListHost, e: TransferEntry): string {
  const g = host.groupBy;
  const v =
    typeof g === 'function' ? g(e.item) : g ? transferPath(e.item, g) : '';
  return v === undefined || v === null || v === '' ? '' : transferText(v);
}

/** Executes collapsedGroups for WarTransferList. */
export function handleCollapsedGroups(host: TransferListHost, side: string): Set<string> {
  const internals = getTransferListInternals(host);
  const g = host.groupsCollapsed;
  if (g) return new Set(Array.isArray(g) ? g : (g[side] ?? []));
  return internals.collapsedInternal.get(side) ?? new Set();
}

/** Executes toggleGroup for WarTransferList. */
export function toggleGroup(host: TransferListHost, side: string, group: string, collapse?: boolean): void {
  const internals = getTransferListInternals(host);
  const set = new Set(handleCollapsedGroups(host, side));
  const will = collapse ?? !set.has(group);
  if (will) set.add(group);
  else set.delete(group);
  if (!host.groupsCollapsed) internals.collapsedInternal.set(side, set);
  host.requestUpdate();
  handleFire(host, 'grouptoggle', 'onGroupToggle', {
    list: side,
    group,
    collapsed: will,
  });
}

/** Executes expandAllGroups for WarTransferList. */
export function handleExpandAllGroups(host: TransferListHost, side?: string): void {
  const internals = getTransferListInternals(host);
  for (const s of side ? [side] : ['source', ...getIds(host)])
    internals.collapsedInternal.set(s, new Set());
  host.requestUpdate();
}

/** Executes collapseAllGroups for WarTransferList. */
export function handleCollapseAllGroups(host: TransferListHost, side?: string): void {
  const internals = getTransferListInternals(host);
  for (const s of side ? [side] : ['source', ...getIds(host)])
    internals.collapsedInternal.set(
      s,
      new Set(handleVisibleCore(host, s).map((e) => handleGroupOf(host, e))),
    );
  host.requestUpdate();
}

/** Executes treeKeys for WarTransferList. */
export function handleTreeKeys(host: TransferListHost, side: string, keys: TransferKey[]): TransferKey[] {
  const internals = getTransferListInternals(host);
  if (!host.treeMode) return keys;
  const here = new Map(handleEntriesFor(host, side).map((e) => [e.canon, e]));
  const set = new Set(keys.map((k) => handleC(host, k)));
  if (host.treeTransferMode === 'parentsAndLeaves') return keys;
  if (host.treeTransferMode === 'topMost')
    return keys.filter((k) => {
      for (
        let p = internals.tree.get(handleC(host, k))?.parent;
        p !== undefined;
        p = internals.tree.get(p)?.parent
      )
        if (set.has(p)) return false;
      return true;
    });
  const out: TransferKey[] = [];
  const seen = new Set<unknown>();
  const add = (c: unknown): void => {
    const kids = internals.tree.get(c)?.children ?? [];
    if (kids.length) kids.forEach(add);
    else if (!seen.has(c) && here.has(c)) {
      seen.add(c);
      out.push(here.get(c)?.key);
    }
  };
  for (const k of keys) add(handleC(host, k));
  return out;
}
