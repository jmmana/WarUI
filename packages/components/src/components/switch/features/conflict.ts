/** Decides between a server value and a local edit. */
import type { WarSwitch } from '../war-switch.js';

interface SwitchInternals {
  conflict: 'server' | 'local' | 'ask';
  dirty: boolean;
  checked: boolean;
  setChecked(value: boolean): void;
  emit(name: string, detail: unknown): void;
}

const pending = new WeakMap<object, boolean>();

const internals = (host: WarSwitch) => host as unknown as SwitchInternals;

export function applyRemote(
  host: WarSwitch,
  checked: boolean,
): 'applied' | 'kept' | 'pending' {
  const h = internals(host);
  const local = h.dirty && h.checked !== checked;
  if (!local || h.conflict === 'server') {
    h.setChecked(checked);
    return 'applied';
  }
  h.emit('conflict', { local: h.checked, remote: checked });
  if (h.conflict === 'ask') {
    pending.set(host, checked);
    host.toggleAttribute('data-conflict', true);
    return 'pending';
  }
  return 'kept';
}

export function resolveConflict(host: WarSwitch, useRemote: boolean): void {
  const remote = pending.get(host);
  pending.delete(host);
  host.toggleAttribute('data-conflict', false);
  if (useRemote && remote !== undefined) internals(host).setChecked(remote);
}
