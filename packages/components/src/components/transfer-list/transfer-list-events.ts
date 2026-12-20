import { devWarn } from '../../base/dev-warn.js';
import { transferWarningUrl } from './transfer-list-api-types.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { TRANSFER_PERSIST, handleSchedulePersist } from './transfer-list-persistence.js';
import { handleSel } from './transfer-list-selection.js';

/** Executes evName for WarTransferList. */
export function handleEvName(host: TransferListHost, event: string): string {
  const n = event.toLowerCase();
  return n === 'statechange' ? 'stateupdate' : n;
}

/** Executes emitBus for WarTransferList. */
export function emitBus(host: TransferListHost, name: string, detail: unknown): void {
  const internals = getTransferListInternals(host);
  for (const fn of internals.bus.get(name) ?? []) fn(detail);
  for (const fn of internals.bus.get('*') ?? []) fn(name, detail);
}

/** Executes stateChanged for WarTransferList. */
export function handleStateChanged(host: TransferListHost, cause: string): void {
  const internals = getTransferListInternals(host);
  if (internals.tx > 0) internals.txDirty = true;
  else handleFire(host, 'stateupdate', '__none', { cause });
}

/** Executes apiGuard for WarTransferList. */
export function handleApiGuard<T>(host: TransferListHost, fallback: T, fn: () => T): T {
  const internals = getTransferListInternals(host);
  if (!host.isConnected) {
    if (!internals.warned) {
      internals.warned = true;
      handleWarn(host, 'WTL-W003', 'the API was used on a destroyed instance');
    }
    return fallback;
  }
  return fn();
}

export const TRANSFER_ALIAS: Record<string, string> = {
  change: 'modelValue',
  searchchange: 'search',
  selectionchange: 'selection',
};

export const TRANSFER_STATE_EVENTS = new Set([
  'change',
  'selectionchange',
  'filterstatechange',
  'reorder',
]);

/** Executes warn for WarTransferList. */
export function handleWarn(host: TransferListHost, code: string, message: string): void {
  const internals = getTransferListInternals(host);
  if (
    host.devWarnings === 'silent' ||
    internals.warned2.has(`${code}|${message}`)
  )
    return;
  internals.warned2.add(`${code}|${message}`);
  const w = { code, message, url: transferWarningUrl(code) };
  host.onDevWarning?.(w);
  handleFire(host, 'devwarning', '__none', w);
  if (host.devWarnings === 'throw') throw new Error(`${code} ${message}`);
  devWarn('war-transfer-list', `${code} ${message} (${w.url})`);
}

/** Executes fire for WarTransferList. */
export function handleFire(host: TransferListHost, name: string, callback: string, detail: Record<string, unknown>, args: unknown[] = [detail], cancelable = false,): boolean {
  const internals = getTransferListInternals(host);
  if (internals.silent > 0) return true;
  const event = new CustomEvent(`war-${name}`, {
    detail,
    bubbles: true,
    composed: true,
    cancelable,
  });
  host.dispatchEvent(event);
  emitBus(host, name, detail);
  if (TRANSFER_STATE_EVENTS.has(name)) handleStateChanged(host, name);
  const cb = (host as unknown as Record<string, unknown>)[callback];
  if (typeof cb === 'function') (cb as (...a: unknown[]) => void)(...args);
  const alias = TRANSFER_ALIAS[name];
  if (alias) {
    const value =
      name === 'change'
        ? detail['value']
        : name === 'searchchange'
          ? detail['query']
          : handleSel(host);
    host.dispatchEvent(
      new CustomEvent(`war-update:${alias}`, {
        detail: { value },
        bubbles: true,
        composed: true,
      }),
    );
  }
  if (host.persist && host.stateKey && TRANSFER_PERSIST.has(name))
    handleSchedulePersist(host);
  return !event.defaultPrevented;
}

/** Executes notifyState for WarTransferList. */
export function handleNotifyState(host: TransferListHost): void {
  const internals = getTransferListInternals(host);
  const s = {
    dirty: host.dirty,
    touched: internals.touched,
    pristine: !host.dirty,
    submitted: internals.submitted,
    valid: host.validity.valid,
  };
  const sig = JSON.stringify(s);
  if (sig === internals.stateSig) return;
  const first = internals.stateSig === '';
  internals.stateSig = sig;
  host.toggleAttribute('data-dirty', s.dirty);
  host.toggleAttribute('data-touched', s.touched);
  host.toggleAttribute('data-invalid', !s.valid);
  if (!first) handleFire(host, 'statechange', 'onStateChange', s);
}
