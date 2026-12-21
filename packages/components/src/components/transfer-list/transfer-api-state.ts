import { type TransferKey } from './transfer-model.js';

import { type TransferSelection } from './transfer-types.js';

import { type TransferMiddlewareContext, type TransferPluginContext, type TransferListPlugin, type TransferApi } from './transfer-api-types.js';

import { type Buckets } from './transfer-data-types.js';

import { getCanonKey, getBuckets } from './transfer-value.js';

import { syncEntries } from './transfer-entries.js';

import { emitTransferEvent } from './transfer-events.js';

import { getSideSelection, getSelection, applySelection } from './transfer-selection.js';

import { getValidationSnapshot } from './transfer-validation.js';

import { getStateData, applyState } from './transfer-persist.js';

import { emitStateChanged, emitWarning } from './transfer-api-bus.js';

import { getApi } from './transfer-api-object.js';

import type { WarTransferListHost } from './transfer-host.js';


/** Reloads derived state after the data changed outside the element. */
export async function applyRefresh(host: WarTransferListHost, o: {
      preserveSelection?: boolean;
      preserveScroll?: boolean;
      reload?: boolean;
    } = {}): Promise<void> {
    host.rev++;
    host.isStale = true;
    syncEntries(host);
    const b = getBuckets(host);
    const known = host.byCanon;
    if (host.value === undefined && !host.controlled) {
      const next: Buckets = {};
      for (const id of host.ids)
        next[id] = (b[id] ?? []).filter((k) => known.has(getCanonKey(host, k)));
      host.uncontrolled = next;
    }
    const sel = getSideSelection(host);
    for (const side of ['source', ...host.ids]) {
      const keep =
        o.preserveSelection === false
          ? []
          : (sel[side] ?? []).filter((k) => known.has(getCanonKey(host, k)));
      applySelection(host, side, keep, 'refresh');
    }
    if (o.preserveScroll === false) host.scrollTopInternal.clear();
    if (o.reload && host.dataSource) await host.reload();
    host.requestUpdate();
    await host.updateComplete;
    if (o.preserveScroll === false)
      for (const ul of host.renderRoot.querySelectorAll<HTMLElement>('.list'))
        ul.scrollTop = 0;
    emitTransferEvent(host, 'refresh', '__none', { reload: Boolean(o.reload) });
  }

/** A JSON-safe snapshot of the value, selection, filters and scroll. */
export function getState(host: WarTransferListHost): Record<string, unknown> {
    return JSON.parse(
      JSON.stringify({ version: host.stateVersion ?? 1, ...getStateData(host) }),
    ) as Record<string, unknown>;
  }

/** Applies part of a snapshot in one render and one state event. */
export function setState(host: WarTransferListHost, partial: Record<string, unknown>, o: { silent?: boolean; merge?: boolean } = {}): void {
    syncEntries(host);
    const data: Record<string, unknown> = { ...partial };
    delete data['version'];
    const value = data['value'];
    if (Array.isArray(value))
      data['value'] = { [host.ids[0] ?? 'target']: value };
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
      const cur = getSelection(host) as TransferSelection;
      const inc = data['selection'] as TransferSelection;
      data['selection'] = { ...cur, ...inc };
    }
    if (o.silent) host.silent++;
    host.searchSource = 'api';
    host.sortSource = 'api';
    host.tx++;
    try {
      applyState(host, data);
    } finally {
      host.tx--;
      host.searchSource = 'user';
      host.sortSource = 'user';
      if (o.silent) host.silent--;
    }
    emitStateChanged(host, 'setState');
  }

/** Applies transaction. */
export async function applyTransaction<T>(host: WarTransferListHost, fn: (api: TransferApi) => T | Promise<T>): Promise<T> {
    const outer = host.tx === 0;
    let snap: { value: Buckets; sel: TransferSelection } | undefined;
    if (outer) {
      syncEntries(host);
      snap = {
        value: getValidationSnapshot(host),
        sel: getSelection(host) as TransferSelection,
      };
      host.txId++;
      host.isTxDirty = false;
      host.txGate = new Promise<void>((r) => (host.txRelease = r));
      emitTransferEvent(host, 'transactionstart', '__none', { id: host.txId });
    }
    host.tx++;
    let isFailed = false;
    try {
      return await fn(getApi(host));
    } catch (error) {
      if (outer && snap) {
        isFailed = true;
        host.rev++;
        if (host.value === undefined && !host.controlled)
          host.uncontrolled = { ...snap.value };
        if (host.selectedKeys === undefined) host.selection = { ...snap.sel };
      }
      throw error;
    } finally {
      host.tx--;
      if (outer) {
        const changed = host.isTxDirty && !isFailed;
        host.txRelease?.();
        host.txGate = undefined;
        host.requestUpdate();
        emitTransferEvent(host, 'transactionend', '__none', {
          id: host.txId,
          rolledBack: isFailed,
          changed,
        });
        if (changed)
          emitTransferEvent(host, 'stateupdate', '__none', {
            cause: 'transaction',
            id: host.txId,
          });
      }
    }
  }

/** Applies middleware. */
export async function applyMiddleware(host: WarTransferListHost, stage: string, items: TransferKey[], from: string, to: string, meta: Record<string, unknown>): Promise<{ aborted?: string; items: TransferKey[] }> {
    const known = new Set(items.map((k) => getCanonKey(host, k)));
    const ctx: TransferMiddlewareContext = {
      items: [...items],
      from,
      to,
      meta,
      next: () => undefined,
      abort: (reason = 'aborted') => {
        ctx.aborted = reason;
      },
    };
    for (const fn of host.mw[stage] ?? []) {
      let isAdvanced = false;
      ctx.next = () => {
        isAdvanced = true;
      };
      const timeout = host.transferTimeout;
      const run = Promise.resolve(fn(ctx));
      if (timeout > 0) {
        const hit = await Promise.race([
          run.then(() => 'ok'),
          new Promise<string>((r) => setTimeout(() => r('timeout'), timeout)),
        ]);
        if (hit === 'timeout') return { aborted: 'timeout', items };
      } else await run;
      if (ctx.aborted !== undefined) return { aborted: ctx.aborted, items };
      if (!isAdvanced)
        emitWarning(host, 'WTL-W004', `the ${stage} middleware did not call next()`);
    }
    return { items: ctx.items.filter((k) => known.has(getCanonKey(host, k))) };
  }

/** Applies plugin. */
export function applyPlugin(host: WarTransferListHost, plugin: TransferListPlugin): void {
    if (host.pluginMap.has(plugin.name))
      throw new Error(`Duplicate plugin "${plugin.name}"`);
    const entry: {
      plugin: TransferListPlugin;
      offs: Array<() => void>;
      slots: string[];
      teardown?: () => void;
    } = { plugin, offs: [], slots: [] };
    host.pluginMap.set(plugin.name, entry);
    const api = getApi(host);
    const ctx: TransferPluginContext = {
      api,
      on: (event, handler) => {
        const off = api.on(event, (...a: unknown[]) => {
          try {
            handler(...a);
          } catch (error) {
            emitTransferEvent(host, 'pluginerror', '__none', { plugin: plugin.name, error });
          }
        });
        entry.offs.push(off);
        return off;
      },
      registerSlot: (name, render) => {
        host.slots.set(name, render);
        entry.slots.push(name);
        host.requestUpdate();
      },
    };
    try {
      const out = plugin.setup(ctx);
      entry.teardown = typeof out === 'function' ? out : plugin.teardown;
    } catch (error) {
      emitTransferEvent(host, 'pluginerror', '__none', { plugin: plugin.name, error });
    }
  }

/** Applies unuse. */
export function applyUnuse(host: WarTransferListHost, name: string): boolean {
    const entry = host.pluginMap.get(name);
    if (!entry) return false;
    try {
      entry.teardown?.();
    } catch (error) {
      emitTransferEvent(host, 'pluginerror', '__none', { plugin: name, error });
    }
    for (const off of entry.offs) off();
    for (const slot of entry.slots) host.slots.delete(slot);
    host.pluginMap.delete(name);
    host.requestUpdate();
    return true;
  }
