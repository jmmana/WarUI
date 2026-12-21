import { devWarn } from '../../base/dev-warn.js';
import { type TransferKey } from './transfer-model.js';
import { getTransferWarningUrl } from './transfer-api-types.js';
import { type Move } from './transfer-data-types.js';
import { getCanonKey, getBuckets } from './transfer-value.js';
import { syncEntries } from './transfer-entries.js';
import { emitTransferEvent } from './transfer-events.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Gets event name. */
export function getEventName(host: WarTransferListHost, event: string): string {
    const n = event.toLowerCase();
    return n === 'statechange' ? 'stateupdate' : n;
  }

/** Emits bus. */
export function emitBus(host: WarTransferListHost, name: string, detail: unknown): void {
    for (const fn of host.bus.get(name) ?? []) fn(detail);
    for (const fn of host.bus.get('*') ?? []) fn(name, detail);
  }

/** Emits state changed. */
export function emitStateChanged(host: WarTransferListHost, cause: string): void {
    if (host.tx > 0) host.isTxDirty = true;
    else emitTransferEvent(host, 'stateupdate', '__none', { cause });
  }

/** Gets api guard. */
export function getApiGuard<T>(host: WarTransferListHost, fallback: T, fn: () => T): T {
    if (!host.isConnected) {
      if (!host.isWarned) {
        host.isWarned = true;
        emitWarning(host, 'WTL-W003', 'the API was used on a destroyed instance');
      }
      return fallback;
    }
    return fn();
  }

/** Gets side of. */
export function getSideOf(host: WarTransferListHost, list: string | undefined): string {
    if (list === 'left') return 'source';
    if (list === 'right') return host.ids[0] ?? 'target';
    return list ?? 'source';
  }

/** Gets side for key. */
export function getSideForKey(host: WarTransferListHost, key: TransferKey): string | undefined {
    syncEntries(host);
    const c = getCanonKey(host, key);
    const b = getBuckets(host);
    const hit = host.ids.find((id) =>
      (b[id] ?? []).some((k) => getCanonKey(host, k) === c),
    );
    if (hit) return hit;
    return host.byCanon.has(c) ? 'source' : undefined;
  }

/** Gets move spec. */
export function getMoveSpec(host: WarTransferListHost, from: string, to: string): Move {
    return host.multi
      ? { from, to }
      : to === 'source'
        ? 'toSource'
        : 'toTarget';
  }

/** Emits warning. */
export function emitWarning(host: WarTransferListHost, code: string, message: string): void {
    if (
      host.devWarnings === 'silent' ||
      host.warned2.has(`${code}|${message}`)
    )
      return;
    host.warned2.add(`${code}|${message}`);
    const w = { code, message, url: getTransferWarningUrl(code) };
    host.onDevWarning?.(w);
    emitTransferEvent(host, 'devwarning', '__none', w);
    if (host.devWarnings === 'throw') throw new Error(`${code} ${message}`);
    devWarn('war-transfer-list', `${code} ${message} (${w.url})`);
  }
