import { emitTransferEvent } from './transfer-events.js';
import { transferPath, transferText, type TransferEntry, type TransferFieldNames, type TransferKey } from './transfer-model.js';
import { isObject } from './transfer-constants.js';
import { getCanonKey } from './transfer-value.js';
import { getVisibleCore } from './transfer-visible.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Gets flat items. */
export function getFlatItems(host: WarTransferListHost, items: readonly unknown[], fn: TransferFieldNames): unknown[] {
    const out: unknown[] = [];
    const keyOf = (it: unknown): unknown =>
      getCanonKey(host, host.getItemKey
          ? host.getItemKey(it)
          : isObject(it)
            ? transferPath(it, fn.key ?? 'key')
            : it,
      );
    let kidsOf: (it: unknown, key: unknown) => readonly unknown[] = (it) =>
      isObject(it) && Array.isArray(it[host.childrenField])
        ? (it[host.childrenField] as unknown[])
        : [];
    let roots = items;
    if (host.parentField) {
      const { byParent, top } = getParentIndex(host, items, host.parentField);
      roots = top;
      kidsOf = (_it, key) => byParent.get(key) ?? [];
    }
    const walk = (
      list: readonly unknown[],
      parent: unknown,
      depth: number,
    ): void => {
      for (const it of list) {
        const key = keyOf(it);
        const kids = kidsOf(it, key);
        host.tree.set(key, { depth, parent, children: kids.map(keyOf) });
        out.push(it);
        walk(kids, key, depth + 1);
      }
    };
    walk(roots, undefined, 0);
    return out;
  }

/** Gets the parent index of a flat list: top items and children by parent key. */
function getParentIndex(host: WarTransferListHost, items: readonly unknown[], field: string) {
    const byParent = new Map<unknown, unknown[]>();
    const top: unknown[] = [];
    for (const it of items) {
      const pv = isObject(it) ? transferPath(it, field) : undefined;
      if (pv === undefined || pv === null) top.push(it);
      else
        byParent.set(getCanonKey(host, pv), [...(byParent.get(getCanonKey(host, pv)) ?? []), it]);
    }
    return { byParent, top };
  }

/** Gets descendants. */
export function getDescendants(host: WarTransferListHost, canon: unknown): unknown[] {
    const out: unknown[] = [];
    for (const c of host.tree.get(canon)?.children ?? [])
      out.push(c, ...getDescendants(host, c));
    return out;
  }

/** Gets expanded keys. */
export function getExpandedKeys(host: WarTransferListHost): Set<unknown> {
    if (host.expandedKeys)
      return new Set(host.expandedKeys.map((k) => getCanonKey(host, k)));
    host.expandedInternal ??= new Set(
      [...host.tree].filter(([, m]) => m.children.length).map(([k]) => k),
    );
    return host.expandedInternal;
  }

/** Tells whether hidden by tree. */
export function isHiddenByTree(host: WarTransferListHost, _side: string, canon: unknown): boolean {
    const open = getExpandedKeys(host);
    for (
      let p = host.tree.get(canon)?.parent;
      p !== undefined;
      p = host.tree.get(p)?.parent
    )
      if (!open.has(p)) return true;
    return false;
  }

/** Opens or closes one tree node. */
export function toggleExpanded(host: WarTransferListHost, key: TransferKey, open?: boolean): void {
    const canon = getCanonKey(host, key);
    const set = getExpandedKeys(host);
    const next = new Set(set);
    const will = open ?? !set.has(canon);
    if (will) next.add(canon);
    else next.delete(canon);
    if (!host.expandedKeys) host.expandedInternal = next;
    host.requestUpdate();
    emitTransferEvent(host, will ? 'expand' : 'collapse', will ? 'onExpand' : 'onCollapse', {
      key,
      expandedKeys: [...next],
    });
  }

/** Gets group of. */
export function getGroupOf(host: WarTransferListHost, e: TransferEntry): string {
    const g = host.groupBy;
    const v =
      typeof g === 'function' ? g(e.item) : g ? transferPath(e.item, g) : '';
    return v === undefined || v === null || v === '' ? '' : transferText(v);
  }

/** Gets collapsed groups. */
export function getCollapsedGroups(host: WarTransferListHost, side: string): Set<string> {
    const g = host.groupsCollapsed;
    if (g) return new Set(Array.isArray(g) ? g : (g[side] ?? []));
    return host.collapsedInternal.get(side) ?? new Set();
  }

/** Opens or closes one group header of a list. */
export function toggleGroup(host: WarTransferListHost, side: string, group: string, collapse?: boolean): void {
    const set = new Set(getCollapsedGroups(host, side));
    const will = collapse ?? !set.has(group);
    if (will) set.add(group);
    else set.delete(group);
    if (!host.groupsCollapsed) host.collapsedInternal.set(side, set);
    host.requestUpdate();
    emitTransferEvent(host, 'grouptoggle', 'onGroupToggle', {
      list: side,
      group,
      collapsed: will,
    });
  }

/** Handles expand all groups. */
export function applyExpandAllGroups(host: WarTransferListHost, side?: string): void {
    for (const s of side ? [side] : ['source', ...host.ids])
      host.collapsedInternal.set(s, new Set());
    host.requestUpdate();
  }

/** Handles collapse all groups. */
export function applyCollapseAllGroups(host: WarTransferListHost, side?: string): void {
    for (const s of side ? [side] : ['source', ...host.ids])
      host.collapsedInternal.set(
        s,
        new Set(getVisibleCore(host, s).map((e) => getGroupOf(host, e))),
      );
    host.requestUpdate();
  }
