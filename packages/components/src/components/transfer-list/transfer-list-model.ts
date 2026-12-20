import type { Buckets } from './transfer-list-data-types.js';
import { handleFire } from './transfer-list-events.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { handleFlatten } from './transfer-list-tree-groups.js';
import { transferCanon, transferNormalize, transferPath } from './transfer-model.js';
import type { TransferEntry, TransferFieldNames, TransferKey } from './transfer-model.js';
import type { TransferSnapshot } from './transfer-state.js';

/** Executes sideOf for WarTransferList. */
export function handleSideOf(host: TransferListHost, list: string | undefined): string {
  if (list === 'left') return 'source';
  if (list === 'right') return getIds(host)[0] ?? 'target';
  return list ?? 'source';
}

/** Executes findSide for WarTransferList. */
export function handleFindSide(host: TransferListHost, key: TransferKey): string | undefined {
  const internals = getTransferListInternals(host);
  handleEnsure(host);
  const c = handleC(host, key);
  const b = handleBuckets(host);
  const hit = getIds(host).find((id) =>
    (b[id] ?? []).some((k) => handleC(host, k) === c),
  );
  if (hit) return hit;
  return internals.byCanon.has(c) ? 'source' : undefined;
}

export const isObject = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === 'object';

/** Executes ensure for WarTransferList. */
export function handleEnsure(host: TransferListHost): void {
  const internals = getTransferListInternals(host);
  if (!internals.stale) return;
  const fn: TransferFieldNames = { ...host.fieldNames };
  if (host.valueField && !fn.key) fn.key = host.valueField;
  if (host.textField && !fn.label) fn.label = host.textField;
  if (host.itemDisabledField && !fn.disabled)
    fn.disabled = host.itemDisabledField;
  internals.tree.clear();
  const raw = host.treeMode ? handleFlatten(host, host.items, fn) : host.items;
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
  internals.entries = r.entries;
  internals.byCanon = new Map(r.entries.map((e) => [e.canon, e]));
  internals.stale = false;
  const sig = JSON.stringify(
    r.issues.map((i) => [i.type, i.keys.map(String)]),
  );
  if (sig !== internals.lastIssues) {
    internals.lastIssues = sig;
    if (r.issues.length)
      handleFire(host, 'dataerror', 'onDataError', { issues: r.issues });
  }
}

/** Computes ids for WarTransferList. */
export function getIds(host: TransferListHost): string[] {
  return host.targets?.length ? host.targets.map((t) => t.id) : ['target'];
}

/** Computes multi for WarTransferList. */
export function getMulti(host: TransferListHost): boolean {
  return Boolean(host.targets?.length);
}

/** Computes shared for WarTransferList. */
export function getShared(host: TransferListHost): boolean {
  return host.membership === 'shared';
}

/** Executes c for WarTransferList. */
export function handleC(host: TransferListHost, key: TransferKey): unknown {
  return transferCanon(key, host.keyEquality);
}

/** Executes itemKey for WarTransferList. */
export function handleItemKey(host: TransferListHost, v: unknown): TransferKey {
  if (host.getItemKey) return host.getItemKey(v);
  if (isObject(v)) return transferPath(v, host.fieldNames?.key ?? 'key');
  return v;
}

/** Executes parse for WarTransferList. */
export function parse(host: TransferListHost, raw: unknown): Buckets {
  const out: Buckets = {};
  for (const id of getIds(host)) out[id] = [];
  const take = (id: string, list: unknown): void => {
    if (!Array.isArray(list)) return;
    const seen = new Set<unknown>();
    const bucket = out[id];
    if (!bucket) return;
    for (const v of list as unknown[]) {
      const key = host.valueFormat === 'items' ? handleItemKey(host, v) : v;
      const canon = handleC(host, key);
      if (seen.has(canon)) continue;
      seen.add(canon);
      bucket.push(key);
    }
  };
  if (Array.isArray(raw)) take(getIds(host)[0] ?? 'target', raw);
  else if (isObject(raw)) for (const id of getIds(host)) take(id, raw[id]);
  return out;
}

/** Executes buckets for WarTransferList. */
export function handleBuckets(host: TransferListHost): Buckets {
  const internals = getTransferListInternals(host);
  return parse(host, 
    host.value !== undefined ? host.value : internals.uncontrolled,
  );
}

/** Executes out for WarTransferList. */
export function handleOut(host: TransferListHost, buckets: Buckets): unknown {
  const internals = getTransferListInternals(host);
  const conv = (keys: TransferKey[]): unknown[] =>
    host.valueFormat === 'items'
      ? keys.map((k) => internals.byCanon.get(handleC(host, k))?.item ?? k)
      : [...keys];
  if (!getMulti(host)) return conv(buckets[getIds(host)[0] ?? 'target'] ?? []);
  const rec: Record<string, unknown> = {};
  for (const id of getIds(host)) rec[id] = conv(buckets[id] ?? []);
  return rec;
}

/** Executes getValue for WarTransferList. */
export function getValue(host: TransferListHost): unknown {
  handleEnsure(host);
  return handleOut(host, handleBuckets(host));
}

/** Executes setValue for WarTransferList. */
export function setValue(host: TransferListHost, value: unknown, options: { emit?: boolean } = {}): void {
  const internals = getTransferListInternals(host);
  internals.rev++;
  handleEnsure(host);
  const previous = handleBuckets(host);
  internals.uncontrolled = parse(host, value);
  host.requestUpdate();
  if (options.emit) {
    const detail = {
      value: host.getValue(),
      previousValue: handleOut(host, previous),
      trigger: 'api',
    };
    handleFire(host, 'input', 'onInput', detail, [detail.value, detail]);
    handleFire(host, 'change', 'onValueChange', detail, [detail.value, detail]);
  }
}

/** Executes entriesFor for WarTransferList. */
export function handleEntriesFor(host: TransferListHost, side: string): TransferEntry[] {
  const internals = getTransferListInternals(host);
  const list = handleEntriesRaw(host, side);
  if (
    !host.treeMode ||
    (side !== 'source' && host.targetTreeDisplay !== 'tree')
  )
    return list;
  const have = new Set(list.map((e) => e.canon));
  const ctx = new Set<unknown>();
  for (const e of list)
    for (
      let p = internals.tree.get(e.canon)?.parent;
      p !== undefined;
      p = internals.tree.get(p)?.parent
    )
      if (!have.has(p)) ctx.add(p);
  if (!ctx.size) return list;
  const more = internals.entries.filter((e) => ctx.has(e.canon));
  const pos = new Map(internals.entries.map((e, i) => [e.canon, i]));
  return [...list, ...more].sort(
    (a, b) => (pos.get(a.canon) ?? 0) - (pos.get(b.canon) ?? 0),
  );
}

/** Executes entriesRaw for WarTransferList. */
export function handleEntriesRaw(host: TransferListHost, side: string): TransferEntry[] {
  const internals = getTransferListInternals(host);
  handleEnsure(host);
  const buckets = handleBuckets(host);
  if (side === 'source') {
    const base =
      host.filterMode === 'server' && internals.remote.has('source')
        ? (internals.remote.get('source') ?? [])
        : internals.entries;
    let src = base;
    if (!(
      getShared(host) ||
      host.sourceRetainsItems ||
      host.transferMode === 'copy'
    )) {
      const taken = new Set<unknown>();
      for (const id of getIds(host))
        for (const k of buckets[id] ?? []) taken.add(handleC(host, k));
      src = base.filter((e) => !taken.has(e.canon));
    }
    if (internals.sourceOrder.length) {
      const pos = new Map(internals.sourceOrder.map((c, i) => [c, i]));
      src = [...src].sort(
        (a, b) => (pos.get(a.canon) ?? 1e9) - (pos.get(b.canon) ?? 1e9),
      );
    }
    return src;
  }
  const out: TransferEntry[] = [];
  for (const key of buckets[side] ?? []) {
    const found = internals.byCanon.get(handleC(host, key));
    if (found) out.push(found);
    else if (host.missingKeyPolicy === 'retain')
      out.push({
        key,
        canon: handleC(host, key),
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

/** Executes snap for WarTransferList. */
export function handleSnap(host: TransferListHost, b: Buckets = handleBuckets(host)): TransferSnapshot {
  const out: TransferSnapshot = {};
  for (const id of getIds(host)) out[id] = [...(b[id] ?? [])];
  return out;
}

/** Executes count for WarTransferList. */
export function handleCount(host: TransferListHost): number {
  const b = handleBuckets(host);
  return getIds(host).reduce((a, id) => a + (b[id]?.length ?? 0), 0);
}

/** Executes inBucket for WarTransferList. */
export function handleInBucket(host: TransferListHost, canon: unknown): boolean {
  const b = handleBuckets(host);
  return getIds(host).some((id) =>
    (b[id] ?? []).some((k) => handleC(host, k) === canon),
  );
}

/** Executes groupName for WarTransferList. */
export function handleGroupName(host: TransferListHost): string | undefined {
  return typeof host.dragGroup === 'string'
    ? host.dragGroup
    : host.dragGroup?.name;
}
