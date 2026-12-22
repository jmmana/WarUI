import { stateOf, type SwitchModel, type WarSwitchState } from './switch-state.js';
import type { SwitchHost } from './switch-host.js';
import { getSwitchInternals } from './switch-internals.js';

/** Computes state for WarSwitch. @exception default-path */
export function state(host: SwitchHost): WarSwitchState {
  return stateOf(host.model);
}

/** Computes currentValue for WarSwitch. */
export function currentValue(host: SwitchHost): unknown {
  return host.mapped(host.state);
}

/** Computes effectivelyDisabled for WarSwitch. @exception default-path */
export function effectivelyDisabled(host: SwitchHost): boolean {
  return host.disabled || host.formDisabled || host.dependencyOff();
}

/** Computes model for WarSwitch. @exception default-path */
export function model(host: SwitchHost): SwitchModel {
  return { checked: !!host.checked, indeterminate: !!host.indeterminate };
}

/** Computes button for WarSwitch. @exception default-path */
export function button(host: SwitchHost): HTMLButtonElement | null {
  return host.shadowRoot?.querySelector('button[role="switch"]') ?? null;
}

/** Executes mapped for WarSwitch. @exception default-path */
export function mapped(host: SwitchHost, state: WarSwitchState): unknown {
  if (state === 'on')
    return host.onValue !== undefined ? host.onValue : host.value || 'on';
  return state === 'off' ? host.offValue : host.unsetValue;
}

/** Executes applyPattern for WarSwitch. @exception default-path */
export function applyPattern(host: SwitchHost): void {
  const presets: { [key: string]: { on?: string; off?: string; unset?: string; tri?: boolean } } = {
    theme: { on: 'dark', off: 'light', unset: 'system', tri: true },
    consent: { on: 'granted', off: 'denied' },
    flags: { on: 'enabled', off: 'disabled' },
    permissions: { on: 'allow', off: 'deny' },
    device: { on: 'connected', off: 'disconnected' },
  };
  const preset = presets[host.pattern];
  if (!preset) return;
  if (host.onValue === undefined) host.onValue = preset.on;
  if (host.offValue === undefined) host.offValue = preset.off;
  if (preset.tri && host.unsetValue === undefined) {
    host.unsetValue = preset.unset;
    host.triState = true;
    if (!host.cycle) host.cycle = 'off on unset';
  }
}

/** Executes lazyHidden for WarSwitch. @exception default-path */
export function lazyHidden(host: SwitchHost): boolean {
  return host.lazyParts && !host.partsShown;
}

/** Executes printText for WarSwitch. @exception default-path */
export function printText(host: SwitchHost): string {
  return host.msg(
    host.state === 'on'
      ? 'switchOnText'
      : host.state === 'off'
        ? 'switchOffText'
        : 'switchMixedText',
  );
}

/** Executes differsFromDefault for WarSwitch. */
export function differsFromDefault(host: SwitchHost): boolean {
  const internals = getSwitchInternals(host);
  const base = internals.baseline;
  return (
    !!base &&
    (base.checked !== host.checked || base.indeterminate !== host.indeterminate)
  );
}

/** Executes bulkToggle for WarSwitch. */
export function bulkToggle(host: SwitchHost, value?: boolean): void {
  const targets = host.editable().filter((m) => !m.master);
  const next = value ?? targets.filter((m) => m.checked).length * 2 < targets.length;
  host.bulkSet(targets, () => next);
}

/** Executes selectAll for WarSwitch. */
export function selectAll(host: SwitchHost): void {
  host.bulkSet(host.editable().filter((m) => !m.master), () => true);
}

/** Executes clearAll for WarSwitch. */
export function clearAll(host: SwitchHost): void {
  host.bulkSet(host.editable().filter((m) => !m.master), () => false);
}

/** Executes syncMaster for WarSwitch. */
export function syncMaster(host: SwitchHost): void {
  const members = host.group ? host.members() : [];
  const master = members.find((m) => m.master);
  if (!master) return;
  const others = members.filter((m) => !m.master);
  const on = others.filter((m) => m.checked).length;
  master.checked = others.length > 0 && on === others.length;
  master.indeterminate = on > 0 && on < others.length;
}
