import { serializeValue, type WarSwitchState } from './switch-state.js';
import type { SwitchHost } from './switch-host.js';
import { getSwitchInternals } from './switch-internals.js';
import type { WarSwitch } from './war-switch.js';

/** Executes exportState for WarSwitch. */
export function exportState(host: SwitchHost): { [name: string]: WarSwitchState } {
  const out: { [name: string]: WarSwitchState } = {};
  for (const m of host.group ? host.members() : [host])
    if (m.name) out[m.name] = m.state;
  return out;
}

/** Executes importState for WarSwitch. */
export function importState(host: SwitchHost, data: unknown): number {
  if (typeof data !== 'object' || data === null) return 0;
  let applied = 0;
  for (const m of host.group ? host.members() : [host]) {
    const value = (data as { [name: string]: unknown })[m.name];
    if (value === 'on' || value === 'off' || value === 'mixed') {
      m.setChecked(value === 'mixed' ? 'mixed' : value === 'on');
      applied += 1;
    }
  }
  return applied;
}

/** Handles onOnline callback for WarSwitch. */
export function onOnline(host: SwitchHost): void {
  if (host.offlineQueue) host.flushQueue();
}

/** Computes history for WarSwitch. */
export function history(host: SwitchHost): readonly { at: number; from: WarSwitchState; to: WarSwitchState; cause: string }[] {
  const internals = getSwitchInternals(host);
  return [...internals.log];
}

/** Executes undo for WarSwitch. */
export function undo(host: SwitchHost): boolean {
  const internals = getSwitchInternals(host);
  const last = internals.log.pop();
  if (!last) return false;
  const untrack = host.trackHistory;
  host.trackHistory = false;
  host.setChecked(last.from === 'mixed' ? 'mixed' : last.from === 'on');
  host.trackHistory = untrack;
  return true;
}

/** Executes getStats for WarSwitch. */
export function getStats(host: SwitchHost): { changes: number; pointer: number; keyboard: number; programmatic: number; reset: number; lastChangeAt: number } {
  const internals = getSwitchInternals(host);
  return { ...internals.stats };
}

/** Executes getState for WarSwitch. */
export function getState(host: SwitchHost): { state: WarSwitchState; checked: boolean; indeterminate: boolean; value: string; disabled: boolean; readOnly: boolean; locked: boolean; loading: boolean; dirty: boolean; valid: boolean; } {
  return {
    state: host.state,
    checked: host.checked,
    indeterminate: host.indeterminate,
    value: serializeValue(host.mapped(host.state)) ?? '',
    disabled: host.effectivelyDisabled,
    readOnly: host.readOnly,
    locked: host.locked,
    loading: host.loading,
    dirty: host.dirty,
    valid: !host.missing && !host.error && !host.invalid,
  };
}

/** Executes historySummary for WarSwitch. */
export function historySummary(host: SwitchHost): { kept: number; summarised: number } {
  const internals = getSwitchInternals(host);
  return { kept: internals.log.length, summarised: internals.dropped };
}
