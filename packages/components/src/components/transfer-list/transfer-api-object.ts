import { type TransferKey } from './transfer-model.js';
import { type TransferResult } from './transfer-types.js';
import { TRANSFER_API_VERSION, type TransferTestIdPart, type TransferApi } from './transfer-api-types.js';
import { getBuckets, formatBuckets } from './transfer-value.js';
import { getEntriesFor } from './transfer-entries.js';
import { getVisibleEntries } from './transfer-visible.js';
import { getSideSelection, getSelection, applySelection } from './transfer-selection.js';
import { moveKeys } from './transfer-move-keys.js';
import { moveAll } from './transfer-move-actions.js';
import { transaction } from './transfer-history-actions.js';
import { getEventName, getApiGuard, getSideOf, getMoveSpec } from './transfer-api-bus.js';
import { moveWithin, applyMoveTo, applySelectBy, applyScrollTo, focusItemById, getFocusedItem } from './transfer-api-actions.js';
import { refresh, getState, setState, applyTransaction, applyPlugin, applyUnuse } from './transfer-api-state.js';
import type { WarTransferListHost } from './transfer-host.js';

/** The imperative handle: one stable object per element. */
export function getApi(host: WarTransferListHost): TransferApi {
    if (host.api) return host.api;
    const on = (event: string, fn: (...a: unknown[]) => void): (() => void) => {
      const name = getEventName(host, event);
      const set = host.bus.get(name) ?? new Set();
      set.add(fn);
      host.bus.set(name, set);
      return () => host.bus.get(name)?.delete(fn);
    };
    const api: TransferApi = {
      version: TRANSFER_API_VERSION,
      isReady: () => host.ready && host.isConnected,
      moveTo: (ids, target, o) =>
        getApiGuard(host, Promise.resolve(getEmptyResult(host)), () =>
          applyMoveTo(host, ids, target, o),
        ),
      moveAll: (direction, o = {}) =>
        getApiGuard(host, Promise.resolve(getEmptyResult(host)), () => {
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
          return moveKeys(host, keys,
            getMoveSpec(host, from, to),
            'api',
            'moveAll',
          ).then((r) => ({ ...r, skipped: r.skippedKeys }));
        }),
      select: (ids, o) => getApiGuard(host, [], () => applySelectBy(host, ids, o)),
      clear: (scope = 'all') =>
        getApiGuard(host, undefined, () => {
          const sides =
            scope === 'left'
              ? ['source']
              : scope === 'right'
                ? host.ids
                : ['source', ...host.ids];
          for (const side of sides) applySelection(host, side, [], 'api');
        }),
      getSelection: () =>
        getApiGuard(host, { left: [], right: [] }, () => {
          const sel = getSideSelection(host);
          return {
            left: [...(sel['source'] ?? [])],
            right: host.ids.flatMap((id) => sel[id] ?? []),
          };
        }),
      scrollToItem: (id, o) =>
        getApiGuard(host, Promise.resolve(false), () => applyScrollTo(host, id, o)),
      focusItem: (id, o) =>
        getApiGuard(host, Promise.resolve(false), () => focusItemById(host, id, o)),
      focusList: (list) =>
        getApiGuard(host, false, () => {
          const side = getSideOf(host, list);
          const el = host.renderRoot.querySelector<HTMLElement>(
            `[data-side="${side}"] .item[tabindex="0"], [data-side="${side}"] .list`,
          );
          el?.focus();
          return Boolean(el);
        }),
      getFocusedItem: () =>
        getApiGuard(host, undefined, () => getFocusedItem(host)),
      refresh: (o) => getApiGuard(host, Promise.resolve(), () => refresh(host, o)),
      getState: () => getApiGuard(host, {}, () => getState(host)),
      setState: (p, o) => getApiGuard(host, undefined, () => setState(host, p, o)),
      moveWithin: (ids, index) =>
        getApiGuard(host, false, () => moveWithin(host, ids, index)),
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
      addMiddleware: (stage, fn) => {
        const list = host.mw[stage] ?? [];
        list.push(fn);
        host.mw[stage] = list;
        return () => {
          host.mw[stage] = (host.mw[stage] ?? []).filter((x) => x !== fn);
        };
      },
    };
    host.api = api;
    return api;
  }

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
