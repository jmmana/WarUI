import { emitBus, emitStateChanged } from './transfer-api-bus.js';
import { syncPersist } from './transfer-persist.js';
import { TRANSFER_ALIAS, TRANSFER_STATE_EVENTS, TRANSFER_PERSIST } from './transfer-constants.js';
import { getSideSelection } from './transfer-selection.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Emits transfer event. */
export function emitTransferEvent(host: WarTransferListHost, name: string, callback: string, detail: Record<string, unknown>, args: unknown[] = [detail], cancelable = false): boolean {
    if (host.silent > 0) return true;
    const event = new CustomEvent(`war-${name}`, {
      detail,
      bubbles: true,
      composed: true,
      cancelable,
    });
    host.dispatchEvent(event);
    emitBus(host, name, detail);
    if (TRANSFER_STATE_EVENTS.has(name)) emitStateChanged(host, name);
    const cb = (host as unknown as Record<string, unknown>)[callback];
    if (typeof cb === 'function') (cb as (...a: unknown[]) => void)(...args);
    const alias = TRANSFER_ALIAS[name];
    if (alias) {
      const value =
        name === 'change'
          ? detail['value']
          : name === 'searchchange'
            ? detail['query']
            : getSideSelection(host);
      host.dispatchEvent(
        new CustomEvent(`war-update:${alias}`, {
          detail: { value },
          bubbles: true,
          composed: true,
        }),
      );
    }
    if (host.persist && host.stateKey && TRANSFER_PERSIST.has(name))
      syncPersist(host);
    return !event.defaultPrevented;
  }
