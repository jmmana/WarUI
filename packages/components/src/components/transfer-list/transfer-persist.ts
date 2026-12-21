import { type TransferKey } from './transfer-model.js';
import { transferDefaultStorage, transferEnvelopeParse, type TransferSnapshot, type TransferStorage } from './transfer-state.js';
import { type TransferSelection, type TransferViewState, type TransferFilterState } from './transfer-types.js';
import { type Buckets } from './transfer-data-types.js';
import { getCanonKey } from './transfer-value.js';
import { syncEntries } from './transfer-entries.js';
import { getFilterState, setFilterState } from './transfer-filter.js';
import { getVisibleEntries } from './transfer-visible.js';
import { emitTransferEvent } from './transfer-events.js';
import { getSelection } from './transfer-selection.js';
import { getValidationSnapshot, applyValidate } from './transfer-validation.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Gets store. */
export function getStore(host: WarTransferListHost): TransferStorage | undefined {
    return host.storage ?? transferDefaultStorage();
  }

/** Measures side size. */
export function measureSideSize(host: WarTransferListHost): number {
    return typeof host.itemHeight === 'number' ? host.itemHeight : 36;
  }

/** Gets state data. */
export function getStateData(host: WarTransferListHost): Record<string, unknown> {
    syncEntries(host);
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
    if (fields.includes('value')) data['value'] = getValidationSnapshot(host);
    if (fields.includes('selection')) data['selection'] = getSelection(host);
    const fs = getFilterState(host);
    if (fields.includes('search')) {
      const s: Record<string, unknown> = {};
      for (const id of ['source', ...host.ids]) {
        const v = fs[id] as TransferViewState;
        s[id] = { query: v.query, options: v.options, chips: v.chips };
      }
      data['search'] = s;
    }
    if (fields.includes('sort')) {
      const s: Record<string, unknown> = {};
      for (const id of ['source', ...host.ids])
        s[id] = (fs[id] as TransferViewState).sort;
      data['sort'] = s;
    }
    if (fields.includes('scroll')) {
      const s: Record<string, unknown> = {};
      for (const id of ['source', ...host.ids]) {
        const ul = host.renderRoot.querySelector<HTMLElement>(
          `[data-side="${id}"] .list`,
        );
        const top = ul?.scrollTop ?? 0;
        if (host.scrollAnchor === 'key') {
          const row = getVisibleEntries(host, id)[Math.floor(top / measureSideSize(host))];
          s[id] = { key: row?.key };
        } else s[id] = { top };
      }
      data['scroll'] = s;
    }
    return data;
  }

/** Writes the persisted state to the storage adapter. */
export async function applySaveState(host: WarTransferListHost): Promise<boolean> {
    const store = getStore(host);
    if (!store || !host.stateKey) return false;
    try {
      let text = JSON.stringify({
        version: host.stateVersion ?? 1,
        savedAt: Date.now(),
        data: getStateData(host),
      });
      if (host.stateTransform?.serialize)
        text = host.stateTransform.serialize(text);
      await store.set(host.stateKey, text);
      emitTransferEvent(host, 'statesaved', 'onStateSaved', {
        key: host.stateKey,
        version: host.stateVersion ?? 1,
      });
      return true;
    } catch (error) {
      emitTransferEvent(host, 'storageerror', 'onStorageError', { operation: 'set', error });
      return false;
    }
  }

/** Handles clear state. */
export async function applyClearState(host: WarTransferListHost): Promise<void> {
    const store = getStore(host);
    if (!store || !host.stateKey) return;
    try {
      await store.remove(host.stateKey);
      emitTransferEvent(host, 'statecleared', 'onStateCleared', { key: host.stateKey });
    } catch (error) {
      emitTransferEvent(host, 'storageerror', 'onStorageError', {
        operation: 'remove',
        error,
      });
    }
  }

/** Syncs the flags that mark a state restore in progress. */
function syncRestoring(host: WarTransferListHost, on: boolean): void {
    host.isRestoring = on;
    host.stateLoading = on;
    host.toggleAttribute('data-state-loading', on);
  }

/** Emits the event of a saved state that was thrown away. */
function emitDiscarded(host: WarTransferListHost, key: string, reason: 'expired' | 'version'): void {
    emitTransferEvent(host, 'statediscarded', 'onStateDiscarded', { key, reason });
  }

/** Reads the persisted state and applies it; resolves false when none applies. */
export async function applyRestoreState(host: WarTransferListHost): Promise<boolean> {
    const store = getStore(host);
    const key = host.stateKey;
    if (!store || !key) return false;
    syncRestoring(host, true);
    try {
      let raw = await store.get(key);
      if (raw === null || raw === undefined) return false;
      if (host.stateTransform?.deserialize)
        raw = host.stateTransform.deserialize(raw);
      const env = transferEnvelopeParse(raw);
      if (!env) {
        await store.remove(key);
        return false;
      }
      if (host.stateTtl && Date.now() - env.savedAt > host.stateTtl) {
        await store.remove(key);
        emitDiscarded(host, key, 'expired');
        return false;
      }
      const current = host.stateVersion ?? 1;
      let data = env.data;
      if (env.version !== current) {
        if (!host.migrate) {
          await store.remove(key);
          emitDiscarded(host, key, 'version');
          return false;
        }
        data = await host.migrate(data, env.version, current);
      }
      const stale = applyState(host, data);
      emitTransferEvent(host, 'staterestored', 'onStateRestored', {
        key,
        version: current,
        staleKeys: stale,
      });
      await host.updateComplete;
      applyScroll(host);
      if (host.restoreValidation) await applyValidate(host);
      return true;
    } catch (error) {
      emitTransferEvent(host, 'storageerror', 'onStorageError', { operation: 'get', error });
      return false;
    } finally {
      syncRestoring(host, false);
    }
  }

/** Applies state. */
export function applyState(host: WarTransferListHost, data: Record<string, unknown>): TransferKey[] {
    syncEntries(host);
    const stale: TransferKey[] = [];
    const saved = data['value'] as TransferSnapshot | undefined;
    if (saved && typeof saved === 'object') {
      const next: Buckets = {};
      const known = host.entries.length > 0;
      for (const id of host.ids) {
        next[id] = (saved[id] ?? []).filter((k) => {
          if (!known || host.byCanon.has(getCanonKey(host, k))) return true;
          stale.push(k);
          return host.reconcile === 'keep';
        });
      }
      if (host.value === undefined && !host.controlled) {
        host.rev++;
        host.uncontrolled = next;
      }
      if (stale.length) {
        emitTransferEvent(host, 'staleitems', 'onStaleItems', { keys: stale });
      }
    }
    const sel = data['selection'] as TransferSelection | undefined;
    if (sel && typeof sel === 'object' && host.selectedKeys === undefined)
      host.selection = { ...sel };
    const search = data['search'] as
      Record<string, Partial<TransferViewState>> | undefined;
    const sort = data['sort'] as
      Record<string, TransferViewState['sort']> | undefined;
    if (search || sort) {
      const fs: TransferFilterState = { version: 1 };
      for (const id of ['source', ...host.ids]) {
        const cur = getFilterState(host)[id] as TransferViewState;
        fs[id] = {
          ...cur,
          ...(search?.[id] ?? {}),
          ...(sort && sort[id] ? { sort: sort[id] } : {}),
        };
      }
      setFilterState(host, fs);
    }
    host.pendingScroll = data['scroll'] as Record<string, unknown> | undefined;
    host.requestUpdate();
    return stale;
  }

/** Applies scroll. */
export function applyScroll(host: WarTransferListHost): void {
    const sc = host.pendingScroll;
    host.pendingScroll = undefined;
    if (!sc || host.restoreScroll === false) return;
    const positions: Record<string, number> = {};
    for (const [id, pos] of Object.entries(sc)) {
      const ul = host.renderRoot.querySelector<HTMLElement>(
        `[data-side="${id}"] .list`,
      );
      if (!ul || !pos || typeof pos !== 'object') continue;
      const p = pos as { top?: number; key?: TransferKey };
      let top = p.top ?? 0;
      if (p.key !== undefined) {
        const at = getVisibleEntries(host, id).findIndex(
          (e) => e.canon === getCanonKey(host, p.key),
        );
        top = at < 0 ? 0 : at * measureSideSize(host);
      }
      ul.scrollTop = top;
      positions[id] = top;
    }
    emitTransferEvent(host, 'scrollrestored', 'onScrollRestored', { positions });
  }

/** Syncs persist. */
export function syncPersist(host: WarTransferListHost): void {
    if (host.isRestoring) return;
    queueMicrotask(() => void applySaveState(host));
  }
