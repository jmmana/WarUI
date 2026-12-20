import type { Buckets, TransferFilterState, TransferSelection, TransferViewState } from './transfer-list-data-types.js';
import { handleFire, handleStateChanged } from './transfer-list-events.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { getIds, handleC, handleEnsure, handleSnap } from './transfer-list-model.js';
import { applyScroll, handleSizeOf } from './transfer-list-scrolling.js';
import { handleVisible } from './transfer-list-visible-entries.js';
import type { TransferKey } from './transfer-model.js';
import { transferDefaultStorage, transferEnvelopeParse } from './transfer-state.js';
import type { TransferSnapshot, TransferStorage } from './transfer-state.js';

export const TRANSFER_PERSIST = new Set([
  'change',
  'selectionchange',
  'searchchange',
  'sortchange',
  'filterstatechange',
]);

/** Executes schedulePersist for WarTransferList. */
export function handleSchedulePersist(host: TransferListHost): void {
  const internals = getTransferListInternals(host);
  if (internals.restoring) return;
  queueMicrotask(() => void host.saveState());
}

/** Executes store for WarTransferList. */
export function handleStore(host: TransferListHost): TransferStorage | undefined {
  return host.storage ?? transferDefaultStorage();
}

/** Executes stateData for WarTransferList. */
export function handleStateData(host: TransferListHost): Record<string, unknown> {
  handleEnsure(host);
  const fields = host.storeKeysOnly
    ? ['value']
    : (host.persistFields ?? [
        'value',
        'selection',
        'search',
        'sort',
        'scroll',
      ]);
  const data: Record<string, unknown> = {};
  if (fields.includes('value')) data['value'] = handleSnap(host);
  if (fields.includes('selection')) data['selection'] = host.getSelection();
  const fs = host.getFilterState();
  if (fields.includes('search')) {
    const s: Record<string, unknown> = {};
    for (const id of ['source', ...getIds(host)]) {
      const v = fs[id] as TransferViewState;
      s[id] = { query: v.query, options: v.options, chips: v.chips };
    }
    data['search'] = s;
  }
  if (fields.includes('sort')) {
    const s: Record<string, unknown> = {};
    for (const id of ['source', ...getIds(host)])
      s[id] = (fs[id] as TransferViewState).sort;
    data['sort'] = s;
  }
  if (fields.includes('scroll')) {
    const s: Record<string, unknown> = {};
    for (const id of ['source', ...getIds(host)]) {
      const ul = host.renderRoot.querySelector<HTMLElement>(
        `[data-side="${id}"] .list`,
      );
      const top = ul?.scrollTop ?? 0;
      if (host.scrollAnchor === 'key') {
        const row = handleVisible(host, id)[Math.floor(top / handleSizeOf(host))];
        s[id] = { key: row?.key };
      } else s[id] = { top };
    }
    data['scroll'] = s;
  }
  return data;
}

/** Executes saveState for WarTransferList. */
export async function handleSaveState(host: TransferListHost): Promise<boolean> {
  const store = handleStore(host);
  if (!store || !host.stateKey) return false;
  try {
    let text = JSON.stringify({
      version: host.stateVersion ?? 1,
      savedAt: Date.now(),
      data: handleStateData(host),
    });
    if (host.stateTransform?.serialize)
      text = host.stateTransform.serialize(text);
    await store.set(host.stateKey, text);
    handleFire(host, 'statesaved', 'onStateSaved', {
      key: host.stateKey,
      version: host.stateVersion ?? 1,
    });
    return true;
  } catch (error) {
    handleFire(host, 'storageerror', 'onStorageError', { operation: 'set', error });
    return false;
  }
}

/** Executes clearState for WarTransferList. */
export async function handleClearState(host: TransferListHost): Promise<void> {
  const store = handleStore(host);
  if (!store || !host.stateKey) return;
  try {
    await store.remove(host.stateKey);
    handleFire(host, 'statecleared', 'onStateCleared', { key: host.stateKey });
  } catch (error) {
    handleFire(host, 'storageerror', 'onStorageError', {
      operation: 'remove',
      error,
    });
  }
}

/** Discards the stored state and reports why. */
async function discardStoredState(host: TransferListHost, store: NonNullable<ReturnType<typeof handleStore>>, key: string, reason?: string): Promise<undefined> {
  await store.remove(key);
  if (reason) handleFire(host, 'statediscarded', 'onStateDiscarded', { key, reason });
  return undefined;
}

/** Reads, validates and migrates the stored state, or returns undefined. */
async function loadStoredData(host: TransferListHost, store: NonNullable<ReturnType<typeof handleStore>>, key: string): Promise<{ data: Record<string, unknown>; version: number } | undefined> {
  let raw = await store.get(key);
  if (raw === null || raw === undefined) return undefined;
  if (host.stateTransform?.deserialize) raw = host.stateTransform.deserialize(raw);
  const env = transferEnvelopeParse(raw);
  if (!env) return discardStoredState(host, store, key);
  if (host.stateTtl && Date.now() - env.savedAt > host.stateTtl) return discardStoredState(host, store, key, 'expired');
  const current = host.stateVersion ?? 1;
  if (env.version === current) return { data: env.data, version: current };
  if (!host.migrate) return discardStoredState(host, store, key, 'version');
  return { data: await host.migrate(env.data, env.version, current), version: current };
}

/** Executes restoreState for WarTransferList. */
export async function handleRestoreState(host: TransferListHost): Promise<boolean> {
  const internals = getTransferListInternals(host);
  const store = handleStore(host);
  const key = host.stateKey;
  if (!store || !key) return false;
  internals.restoring = true;
  host.stateLoading = true;
  host.toggleAttribute('data-state-loading', true);
  try {
    const loaded = await loadStoredData(host, store, key);
    if (!loaded) return false;
    const stale = applyState(host, loaded.data);
    handleFire(host, 'staterestored', 'onStateRestored', { key, version: loaded.version, staleKeys: stale });
    await host.updateComplete;
    applyScroll(host);
    if (host.restoreValidation) await host.validate();
    return true;
  } catch (error) {
    handleFire(host, 'storageerror', 'onStorageError', { operation: 'get', error });
    return false;
  } finally {
    internals.restoring = false;
    host.stateLoading = false;
    host.toggleAttribute('data-state-loading', false);
  }
}

/** Executes applyState for WarTransferList. */
export function applyState(host: TransferListHost, data: Record<string, unknown>): TransferKey[] {
  const internals = getTransferListInternals(host);
  handleEnsure(host);
  const stale: TransferKey[] = [];
  const saved = data['value'] as TransferSnapshot | undefined;
  if (saved && typeof saved === 'object') {
    const next: Buckets = {};
    const known = internals.entries.length > 0;
    for (const id of getIds(host)) {
      next[id] = (saved[id] ?? []).filter((k) => {
        if (!known || internals.byCanon.has(handleC(host, k))) return true;
        stale.push(k);
        return host.reconcile === 'keep';
      });
    }
    if (host.value === undefined && !host.controlled) {
      internals.rev++;
      internals.uncontrolled = next;
    }
    if (stale.length) {
      handleFire(host, 'staleitems', 'onStaleItems', { keys: stale });
    }
  }
  const sel = data['selection'] as TransferSelection | undefined;
  if (sel && typeof sel === 'object' && host.selectedKeys === undefined)
    internals.selection = { ...sel };
  const search = data['search'] as
    Record<string, Partial<TransferViewState>> | undefined;
  const sort = data['sort'] as
    Record<string, TransferViewState['sort']> | undefined;
  if (search || sort) {
    const fs: TransferFilterState = { version: 1 };
    for (const id of ['source', ...getIds(host)]) {
      const cur = host.getFilterState()[id] as TransferViewState;
      fs[id] = {
        ...cur,
        ...(search?.[id] ?? {}),
        ...(sort && sort[id] ? { sort: sort[id] } : {}),
      };
    }
    host.setFilterState(fs);
  }
  internals.pendingScroll = data['scroll'] as Record<string, unknown> | undefined;
  host.requestUpdate();
  return stale;
}

/** Executes getState for WarTransferList. */
export function getState(host: TransferListHost): Record<string, unknown> {
  return JSON.parse(
    JSON.stringify({ version: host.stateVersion ?? 1, ...handleStateData(host) }),
  ) as Record<string, unknown>;
}

/** Executes setState for WarTransferList. */
export function setState(host: TransferListHost, partial: Record<string, unknown>, o: { silent?: boolean; merge?: boolean } = {},): void {
  const internals = getTransferListInternals(host);
  handleEnsure(host);
  const data: Record<string, unknown> = { ...partial };
  delete data['version'];
  const value = data['value'];
  if (Array.isArray(value))
    data['value'] = { [getIds(host)[0] ?? 'target']: value };
  const search = data['search'];
  if (typeof search === 'string')
    data['search'] = { source: { query: search } };
  else if (search && typeof search === 'object')
    data['search'] = Object.fromEntries(
      Object.entries(search).map(([k, v]) => [
        k,
        typeof v === 'string' ? { query: v } : v,
      ]),
    );
  if (o.merge && data['selection']) {
    const cur = host.getSelection() as TransferSelection;
    const inc = data['selection'] as TransferSelection;
    data['selection'] = { ...cur, ...inc };
  }
  if (o.silent) internals.silent++;
  internals.searchSource = 'api';
  internals.sortSource = 'api';
  internals.tx++;
  try {
    applyState(host, data);
  } finally {
    internals.tx--;
    internals.searchSource = 'user';
    internals.sortSource = 'user';
    if (o.silent) internals.silent--;
  }
  handleStateChanged(host, 'setState');
}
