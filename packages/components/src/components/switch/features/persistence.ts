/** Saves the state under `persistKey` and restores it, also across tabs. */
import type { WarSwitch } from '../war-switch.js';

/** Members of WarSwitch that stay private but are shared with this feature. */
interface SwitchInternals {
  persistKey: string;
  syncTabs: boolean;
  conflictRule: string;
  failSafe: string;
  updatedAt: number;
  checked: boolean;
  indeterminate: boolean;
  state: unknown;
  restoring: boolean;
  now(): number;
  emit(name: string, detail: unknown): void;
}

const internals = (host: WarSwitch) => host as unknown as SwitchInternals;

function stored(
  host: WarSwitch,
): { c: boolean; i: boolean; t: number } | undefined {
  const h = internals(host);
  if (!h.persistKey) return undefined;
  try {
    const raw = localStorage.getItem(h.persistKey);
    if (raw === null) return undefined;
    const data = JSON.parse(raw) as { c?: unknown; i?: unknown; t?: unknown };
    if (typeof data.c !== 'boolean') throw new Error('bad state');
    return { c: data.c, i: data.i === true, t: Number(data.t) || 0 };
  } catch {
    if (h.failSafe) {
      h.checked = h.failSafe === 'on';
      h.emit('failsafe', { state: h.state });
    }
    return undefined;
  }
}

export function restore(host: WarSwitch): void {
  const h = internals(host);
  const saved = stored(host);
  if (!saved) return;
  const useIt =
    h.conflictRule === 'default'
      ? false
      : h.conflictRule === 'newest'
        ? saved.t >= h.updatedAt
        : true;
  if (!useIt) return;
  h.restoring = true;
  h.checked = saved.c;
  h.indeterminate = saved.i;
  h.restoring = false;
}

export function persist(host: WarSwitch): void {
  const h = internals(host);
  if (!h.persistKey || h.restoring) return;
  try {
    localStorage.setItem(
      h.persistKey,
      JSON.stringify({ c: h.checked, i: h.indeterminate, t: h.now() }),
    );
  } catch {
    /* storage may be unavailable */
  }
}

/** Another tab saved the state: restores it and reports the sync. */
export function onStorage(host: WarSwitch, event: StorageEvent): void {
  const h = internals(host);
  if (!h.syncTabs || !h.persistKey || event.key !== h.persistKey) return;
  restore(host);
  h.emit('tab-sync', { state: h.state });
}
