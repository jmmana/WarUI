import { type TransferKey } from './transfer-model.js';

import { type TransferResult } from './transfer-types.js';

import { TRANSFER_API_VERSION, type TransferTestIdPart, type TransferApi } from './transfer-api-types.js';

import { getBuckets, formatBuckets } from './transfer-value.js';

import { getEntriesFor } from './transfer-entries.js';

import { getVisibleEntries } from './transfer-visible.js';

import { getSideSelection, applySelection } from './transfer-selection.js';
import { applyMoveKeys } from './transfer-move-keys.js';

import { getEventName, getApiGuard, getSideOf, getMoveSpec } from './transfer-api-bus.js';

import { applyMoveWithin, applyMoveTo, applySelectBy, applyScrollTo, focusItemById, getFocusedItem } from './transfer-api-actions.js';

import { applyRefresh, getState, setState, applyTransaction, applyPlugin, applyUnuse } from './transfer-api-state.js';

import type { WarTransferListHost } from './transfer-host.js';


/** Handles one event listener of the API and returns its remover. */
function handleApiEvent(host: WarTransferListHost, event: string, fn: (...a: unknown[]) => void): () => void {
    const name = getEventName(host, event);
    const set = host.bus.get(name) ?? new Set();
    set.add(fn);
    host.bus.set(name, set);
    return () => host.bus.get(name)?.delete(fn);
  }

/** Moves every item of one list to the other, as the API asks. */
function applyApiMoveAll(host: WarTransferListHost, direction: Parameters<TransferApi['moveAll']>[0], o: NonNullable<Parameters<TransferApi['moveAll']>[1]>) {
          const to =
            direction === 'toTarget' ? (host.ids[0] ?? 'target') : 'source';
          const from =
            direction === 'toTarget' ? 'source' : (host.ids[0] ?? 'target');
          const pool =
            o.scope === 'visible'
              ? getVisibleEntries(host, from)
              : getEntriesFor(host, from);
          const keys = pool
            .filter((e) => o.includeDisabled || !e.disabled)
            .map((e) => e.key);
          return applyMoveKeys(host, keys,
            getMoveSpec(host, from, to),
            'api',
            'moveAll',
          ).then((r) => ({ ...r, skipped: r.skippedKeys }));
  }

/** Gets the selected keys of both sides. */
function getApiSelection(host: WarTransferListHost) {
          const sel = getSideSelection(host);
          return {
            left: [...(sel['source'] ?? [])],
            right: host.ids.flatMap((id) => sel[id] ?? []),
          };
  }

/** Applies focus to one list and tells whether it was found. */
function applyFocusList(host: WarTransferListHost, list: Parameters<TransferApi['focusList']>[0]): boolean {
          const side = getSideOf(host, list);
          const el = host.renderRoot.querySelector<HTMLElement>(
            `[data-side="${side}"] .item[tabindex="0"], [data-side="${side}"] .list`,
          );
          el?.focus();
          return Boolean(el);
  }

/** Adds one middleware of the API and returns its remover. */
function setApiMiddleware(host: WarTransferListHost, stage: Parameters<TransferApi['addMiddleware']>[0], fn: Parameters<TransferApi['addMiddleware']>[1]): () => void {
    const list = host.mw[stage] ?? [];
    list.push(fn);
    host.mw[stage] = list;
    return () => {
      host.mw[stage] = (host.mw[stage] ?? []).filter((x) => x !== fn);
    };
  }

/** Applies an empty selection to the sides the API scope names. */
function applyApiClear(host: WarTransferListHost, scope: Parameters<TransferApi['clear']>[0]): void {
          const sides =
            scope === 'left'
              ? ['source']
              : scope === 'right'
                ? host.ids
                : ['source', ...host.ids];
          for (const side of sides) applySelection(host, side, [], 'api');
  }

/** The imperative handle: one stable object per element. */
export function getApi(host: WarTransferListHost): TransferApi {
    if (host.api) return host.api;
    const on = (event: string, fn: (...a: unknown[]) => void): (() => void) => handleApiEvent(host, event, fn);
    const api: TransferApi = {
      version: TRANSFER_API_VERSION,
      isReady: () => host.isReady && host.isConnected,
      moveTo: (ids, target, o) =>
        getApiGuard(host, Promise.resolve(getEmptyResult(host)), () =>
          applyMoveTo(host, ids, target, o),
        ),
      moveAll: (direction, o = {}) =>
        getApiGuard(host, Promise.resolve(getEmptyResult(host)), () => applyApiMoveAll(host, direction, o)),
      select: (ids, o) => getApiGuard(host, [], () => applySelectBy(host, ids, o)),
      clear: (scope = 'all') =>
        getApiGuard(host, undefined, () => applyApiClear(host, scope)),
      getSelection: () =>
        getApiGuard(host, { left: [], right: [] }, () => getApiSelection(host)),
      scrollToItem: (id, o) =>
        getApiGuard(host, Promise.resolve(false), () => applyScrollTo(host, id, o)),
      focusItem: (id, o) =>
        getApiGuard(host, Promise.resolve(false), () => focusItemById(host, id, o)),
      focusList: (list) =>
        getApiGuard(host, false, () => applyFocusList(host, list)),
      getFocusedItem: () =>
        getApiGuard(host, undefined, () => getFocusedItem(host)),
      refresh: (o) => getApiGuard(host, Promise.resolve(), () => applyRefresh(host, o)),
      getState: () => getApiGuard(host, {}, () => getState(host)),
      setState: (p, o) => getApiGuard(host, undefined, () => setState(host, p, o)),
      moveWithin: (ids, index) =>
        getApiGuard(host, false, () => applyMoveWithin(host, ids, index)),
      on,
      off: (event, fn) => {
        host.bus.get(getEventName(host, event))?.delete(fn);
      },
      once: (event, fn) => {
        const off = on(event, (...a: unknown[]) => {
          off();
          fn(...a);
        });
        return off;
      },
      transaction: (fn) => applyTransaction(host, fn),
      use: (plugin) => applyPlugin(host, plugin),
      unuse: (name) => applyUnuse(host, name),
      addMiddleware: (stage, fn) => setApiMiddleware(host, stage, fn),
    };
    host.api = api;
    return api;
  }

/** Gets empty result. */
export function getEmptyResult(host: WarTransferListHost): TransferResult {
    const b = getBuckets(host);
    return {
      value: formatBuckets(host, b),
      previousValue: formatBuckets(host, b),
      direction: undefined,
      from: 'source',
      to: host.ids[0] ?? 'target',
      movedKeys: [],
      movedItems: [],
      skippedKeys: [],
      targetKeys: [],
      trigger: 'api',
      cancelled: true,
      skipped: [],
    };
  }

/** The stable data-testid of one part (or of one item when a key is given). */
export function getTestId(host: WarTransferListHost, part: TransferTestIdPart | 'item', key?: TransferKey, side = 'source'): string {
    const prefix = host.testIdPrefix ?? 'transfer';
    if (part === 'item')
      return `${prefix}-${side}-item-${encodeURIComponent(typeof key === 'string' || typeof key === 'number' ? String(key) : JSON.stringify(key ?? ''))}`;
    return host.testIds?.[part] ?? `${prefix}-${part}`;
  }
