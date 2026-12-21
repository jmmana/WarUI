import { emitTransferEvent } from './transfer-events.js';
import { getFlatItems } from './transfer-tree.js';
import { transferNormalize, type TransferEntry, type TransferFieldNames } from './transfer-model.js';
import { getCanonKey, getBuckets } from './transfer-value.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Syncs entries. */
export function syncEntries(host: WarTransferListHost): void {
    if (!host.isStale) return;
    const fn: TransferFieldNames = { ...host.fieldNames };
    if (host.valueField && !fn.key) fn.key = host.valueField;
    if (host.textField && !fn.label) fn.label = host.textField;
    if (host.itemDisabledField && !fn.disabled)
      fn.disabled = host.itemDisabledField;
    host.tree.clear();
    const raw = host.treeMode ? getFlatItems(host, host.items, fn) : host.items;
    const r = transferNormalize(raw, {
      fieldNames: fn,
      getItemKey: host.getItemKey,
      getItemLabel: host.getItemLabel,
      isItemDisabled: host.isItemDisabled,
      isItemLocked: host.isItemLocked,
      keyEquality: host.keyEquality,
      disabledField: host.disabledField,
      lockedField: host.lockedField,
      disabledReasonField: host.disabledReasonField,
      lockedReasonField: host.lockedReasonField,
    });
    host.entries = r.entries;
    host.byCanon = new Map(r.entries.map((e) => [e.canon, e]));
    host.isStale = false;
    const sig = JSON.stringify(
      r.issues.map((i) => [i.type, i.keys.map(String)]),
    );
    if (sig !== host.lastIssues) {
      host.lastIssues = sig;
      if (r.issues.length)
        emitTransferEvent(host, 'dataerror', 'onDataError', { issues: r.issues });
    }
  }

/** Gets entries for. */
export function getEntriesFor(host: WarTransferListHost, side: string): TransferEntry[] {
    const list = getRawEntries(host, side);
    if (
      !host.treeMode ||
      (side !== 'source' && host.targetTreeDisplay !== 'tree')
    )
      return list;
    const have = new Set(list.map((e) => e.canon));
    const ctx = new Set<unknown>();
    for (const e of list)
      for (
        let p = host.tree.get(e.canon)?.parent;
        p !== undefined;
        p = host.tree.get(p)?.parent
      )
        if (!have.has(p)) ctx.add(p);
    if (!ctx.size) return list;
    const more = host.entries.filter((e) => ctx.has(e.canon));
    const pos = new Map(host.entries.map((e, i) => [e.canon, i]));
    return [...list, ...more].sort(
      (a, b) => (pos.get(a.canon) ?? 0) - (pos.get(b.canon) ?? 0),
    );
  }

/** Gets raw entries. */
export function getRawEntries(host: WarTransferListHost, side: string): TransferEntry[] {
    syncEntries(host);
    const buckets = getBuckets(host);
    if (side === 'source') {
      const base =
        host.filterMode === 'server' && host.remote.has('source')
          ? (host.remote.get('source') ?? [])
          : host.entries;
      let src = base;
      if (!(
        host.shared ||
        host.sourceRetainsItems ||
        host.transferMode === 'copy'
      )) {
        const taken = new Set<unknown>();
        for (const id of host.ids)
          for (const k of buckets[id] ?? []) taken.add(getCanonKey(host, k));
        src = base.filter((e) => !taken.has(e.canon));
      }
      if (host.sourceOrder.length) {
        const pos = new Map(host.sourceOrder.map((c, i) => [c, i]));
        src = [...src].sort(
          (a, b) => (pos.get(a.canon) ?? 1e9) - (pos.get(b.canon) ?? 1e9),
        );
      }
      return src;
    }
    const out: TransferEntry[] = [];
    for (const key of buckets[side] ?? []) {
      const found = host.byCanon.get(getCanonKey(host, key));
      if (found) out.push(found);
      else if (host.missingKeyPolicy === 'retain')
        out.push({
          key,
          canon: getCanonKey(host, key),
          item: key,
          label: host.renderMissingItem
            ? host.renderMissingItem(key)
            : String(key),
          description: undefined,
          disabled: false,
          locked: false,
          reason: undefined,
          missing: true,
        });
    }
    return out;
  }
