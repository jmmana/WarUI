import { TRANSFER_API_VERSION } from './transfer-list-api-types.js';
import type { TransferApi, TransferListPlugin, TransferPluginContext, TransferTestIdPart } from './transfer-list-api-types.js';
import { handleApiGuard, handleEvName, handleFire } from './transfer-list-events.js';
import { focusId, handleFocusedItem } from './transfer-list-focus.js';
import { handleTransactionValue } from './transfer-list-history.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { getIds, handleEntriesFor, handleSideOf } from './transfer-list-model.js';
import { handleScrollTo } from './transfer-list-scrolling.js';
import { handleCommitSelection, handleSel, handleSelectBy } from './transfer-list-selection.js';
import { handleEmptyResult } from './transfer-list-move-commit.js';
import { handleMoveSpec, handleMoveTo } from './transfer-list-move.js';
import { handleVisible } from './transfer-list-visible-entries.js';
import type { TransferKey } from './transfer-model.js';

/** Executes unuse for WarTransferList. */
export function handleUnuse(host: TransferListHost, name: string): boolean {
  const internals = getTransferListInternals(host);
  const entry = internals.pluginMap.get(name);
  if (!entry) return false;
  try {
    entry.teardown?.();
  } catch (error) {
    handleFire(host, 'pluginerror', '__none', { plugin: name, error });
  }
  for (const off of entry.offs) off();
  for (const slot of entry.slots) internals.slots.delete(slot);
  internals.pluginMap.delete(name);
  host.requestUpdate();
  return true;
}

type ApiPart<K extends keyof TransferApi> = Pick<TransferApi, K>;

/** Moves every movable entry of one side to the other. */
function moveAllEntries(host: TransferListHost, direction: 'toTarget' | 'toSource', o: { scope?: string; includeDisabled?: boolean }) {
  const first = getIds(host)[0] ?? 'target';
  const to = direction === 'toTarget' ? first : 'source';
  const from = direction === 'toTarget' ? 'source' : first;
  const pool = o.scope === 'visible' ? handleVisible(host, from) : handleEntriesFor(host, from);
  const keys = pool.filter((e) => o.includeDisabled || !e.disabled).map((e) => e.key);
  return host.moveKeys(keys, handleMoveSpec(host, from, to), 'api', 'moveAll').then((r) => ({ ...r, skipped: r.skippedKeys }));
}

/** Creates the moving part of the plugin API. */
function createMoveApi(host: TransferListHost): ApiPart<'moveTo' | 'moveAll' | 'moveWithin'> {
  return {
    moveTo: (ids, target, o) =>
      handleApiGuard(host, Promise.resolve(handleEmptyResult(host)), () => handleMoveTo(host, ids, target, o)),
    moveAll: (direction, o = {}) =>
      handleApiGuard(host, Promise.resolve(handleEmptyResult(host)), () => moveAllEntries(host, direction, o)),
    moveWithin: (ids, index) => handleApiGuard(host, false, () => host.moveWithin(ids, index)),
  };
}

/** Creates the selection part of the plugin API. */
function createSelectionApi(host: TransferListHost): ApiPart<'select' | 'clear' | 'getSelection'> {
  return {
    select: (ids, o) => handleApiGuard(host, [], () => handleSelectBy(host, ids, o)),
    clear: (scope = 'all') =>
      handleApiGuard(host, undefined, () => {
        const sides = scope === 'left' ? ['source'] : scope === 'right' ? getIds(host) : ['source', ...getIds(host)];
        for (const side of sides) handleCommitSelection(host, side, [], 'api');
      }),
    getSelection: () =>
      handleApiGuard(host, { left: [], right: [] }, () => {
        const sel = handleSel(host);
        return { left: [...(sel['source'] ?? [])], right: getIds(host).flatMap((id) => sel[id] ?? []) };
      }),
  };
}

/** Creates the focus and scroll part of the plugin API. */
function createFocusApi(host: TransferListHost): ApiPart<'scrollToItem' | 'focusItem' | 'focusList' | 'getFocusedItem'> {
  return {
    scrollToItem: (id, o) => handleApiGuard(host, Promise.resolve(false), () => handleScrollTo(host, id, o)),
    focusItem: (id, o) => handleApiGuard(host, Promise.resolve(false), () => focusId(host, id, o)),
    focusList: (list) =>
      handleApiGuard(host, false, () => {
        const side = handleSideOf(host, list);
        const el = host.renderRoot.querySelector<HTMLElement>(
          `[data-side="${side}"] .item[tabindex="0"], [data-side="${side}"] .list`,
        );
        el?.focus();
        return Boolean(el);
      }),
    getFocusedItem: () => handleApiGuard(host, undefined, () => handleFocusedItem(host)),
  };
}

/** Creates the event bus part of the plugin API. */
function createEventApi(host: TransferListHost): ApiPart<'on' | 'off' | 'once'> {
  const internals = getTransferListInternals(host);
  const on = (event: string, fn: (...a: unknown[]) => void): (() => void) => {
    const name = handleEvName(host, event);
    const set = internals.bus.get(name) ?? new Set();
    set.add(fn);
    internals.bus.set(name, set);
    return () => internals.bus.get(name)?.delete(fn);
  };
  return {
    on,
    off: (event, fn) => {
      internals.bus.get(handleEvName(host, event))?.delete(fn);
    },
    once: (event, fn) => {
      const off = on(event, (...a: unknown[]) => {
        off();
        fn(...a);
      });
      return off;
    },
  };
}

/** Creates the middleware registration of the plugin API. */
function createMiddlewareApi(host: TransferListHost): TransferApi['addMiddleware'] {
  const internals = getTransferListInternals(host);
  return (stage, fn) => {
    const list = internals.mw[stage] ?? [];
    list.push(fn);
    internals.mw[stage] = list;
    return () => {
      internals.mw[stage] = (internals.mw[stage] ?? []).filter((x) => x !== fn);
    };
  };
}

/** Executes getApi for WarTransferList. */
export function getApi(host: TransferListHost): TransferApi {
  const internals = getTransferListInternals(host);
  if (internals.api) return internals.api;
  const api: TransferApi = {
    version: TRANSFER_API_VERSION,
    isReady: () => internals.ready && host.isConnected,
    ...createMoveApi(host),
    ...createSelectionApi(host),
    ...createFocusApi(host),
    ...createEventApi(host),
    refresh: (o) => handleApiGuard(host, Promise.resolve(), () => host.refresh(o)),
    getState: () => handleApiGuard(host, {}, () => host.getState()),
    setState: (p, o) => handleApiGuard(host, undefined, () => host.setState(p, o)),
    transaction: (fn) => handleTransactionValue(host, fn),
    use: (plugin) => handleUse(host, plugin),
    unuse: (name) => handleUnuse(host, name),
    addMiddleware: createMiddlewareApi(host),
  };
  internals.api = api;
  return api;
}

/** Executes getTestId for WarTransferList. */
export function getTestId(host: TransferListHost, part: TransferTestIdPart | 'item', key?: TransferKey, side = 'source',): string {
  const prefix = host.testIdPrefix ?? 'transfer';
  if (part === 'item')
    return `${prefix}-${side}-item-${encodeURIComponent(typeof key === 'string' || typeof key === 'number' ? String(key) : JSON.stringify(key ?? ''))}`;
  return host.testIds?.[part] ?? `${prefix}-${part}`;
}

/** Executes use for WarTransferList. */
export function handleUse(host: TransferListHost, plugin: TransferListPlugin): void {
  const internals = getTransferListInternals(host);
  if (internals.pluginMap.has(plugin.name))
    throw new Error(`Duplicate plugin "${plugin.name}"`);
  const entry: {
    plugin: TransferListPlugin;
    offs: Array<() => void>;
    slots: string[];
    teardown?: () => void;
  } = { plugin, offs: [], slots: [] };
  internals.pluginMap.set(plugin.name, entry);
  const api = host.getApi();
  const ctx: TransferPluginContext = {
    api,
    on: (event, handler) => {
      const off = api.on(event, (...a: unknown[]) => {
        try {
          handler(...a);
        } catch (error) {
          handleFire(host, 'pluginerror', '__none', { plugin: plugin.name, error });
        }
      });
      entry.offs.push(off);
      return off;
    },
    registerSlot: (name, render) => {
      internals.slots.set(name, render);
      entry.slots.push(name);
      host.requestUpdate();
    },
  };
  try {
    const out = plugin.setup(ctx);
    entry.teardown = typeof out === 'function' ? out : plugin.teardown;
  } catch (error) {
    handleFire(host, 'pluginerror', '__none', { plugin: plugin.name, error });
  }
}
