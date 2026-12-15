/** Saves the choice in localStorage and restores it. */
import type { WarRadioGroup } from '../war-radio-group.js';
import type { RadioGroupInternals } from './internals.js';

const restored = new WeakSet<object>();

const internals = (host: WarRadioGroup) =>
  host as unknown as RadioGroupInternals;

export function storage(host: WarRadioGroup): Storage | undefined {
  try {
    return host.ownerDocument.defaultView?.localStorage;
  } catch {
    return undefined;
  }
}

export function persist(host: WarRadioGroup, value: string): void {
  const h = internals(host);
  if (!h.persistKey || h.sensitive) return;
  try {
    storage(host)?.setItem(h.persistKey, value);
  } catch (error) {
    h.emit('error', { source: 'storage', error });
  }
}

export function forget(host: WarRadioGroup): void {
  const h = internals(host);
  if (h.persistKey) storage(host)?.removeItem(h.persistKey);
}

/** Restores the stored choice once, when the group has none; called after updates. */
export function restore(host: WarRadioGroup): void {
  const h = internals(host);
  if (restored.has(host) || !h.persistKey) return;
  restored.add(host);
  if (h.sensitive || h.value) return;
  const stored = storage(host)?.getItem(h.persistKey);
  if (stored) h.value = stored;
}
