import { warSwitchAdapters, type WarSwitchAdapter } from './switch-adapters.js';
import type { SwitchHost } from './switch-host.js';
import { getSwitchInternals } from './switch-internals.js';
import type { WarSwitch } from './war-switch.js';

/** Executes now for WarSwitch. */
export function now(host: SwitchHost): number {
  return host.clock ? host.clock() : globalThis.Date.now();
}

/** Executes diagnostics for WarSwitch. */
export function diagnostics(host: SwitchHost): { renders: number; lastRenderMs: number; maxRenderMs: number; overBudget: number; } {
  const internals = getSwitchInternals(host);
  return { ...internals.perf };
}

/** Executes pause for WarSwitch. */
export function pause(host: SwitchHost): void {
  const internals = getSwitchInternals(host);
  internals.paused = true;
}

/** Executes resume for WarSwitch. */
export function resume(host: SwitchHost): void {
  const internals = getSwitchInternals(host);
  internals.paused = false;
  host.requestUpdate();
}

/** Executes shouldUpdate for WarSwitch. */
export function shouldUpdate(host: SwitchHost): boolean {
  const internals = getSwitchInternals(host);
  return !internals.paused;
}

/** Executes destroy for WarSwitch. */
export function destroy(host: SwitchHost): void {
  const internals = getSwitchInternals(host);
  internals.events = [];
  internals.log = [];
  internals.features.clear();
  host.remove();
}

/** Executes loadFeature for WarSwitch. */
export function loadFeature(host: SwitchHost, name: string, loader: () => Promise<unknown>): Promise<unknown> {
  const internals = getSwitchInternals(host);
  let pending = internals.features.get(name);
  if (!pending) {
    host.toggleAttribute('data-loading-feature', true);
    pending = loader().then(
      (feature) => {
        host.toggleAttribute('data-loading-feature', false);
        return feature;
      },
      (error: unknown) => {
        host.toggleAttribute('data-loading-feature', false);
        internals.features.delete(name);
        host.fail(name, error);
        return undefined;
      },
    );
    internals.features.set(name, pending);
  }
  return pending;
}

/** Executes fail for WarSwitch. */
export function fail(host: SwitchHost, source: string, error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  host.errorState = message;
  host.emit('error', { source, message, error });
}

/** Computes failure for WarSwitch. */
export function failure(host: SwitchHost): string {
  return host.errorState;
}

/** Executes retry for WarSwitch. */
export function retry(host: SwitchHost): void {
  host.errorState = '';
  void host.request('pointer');
}

/** Computes eventLog for WarSwitch. */
export function eventLog(host: SwitchHost): readonly { type: string; at: number }[] {
  const internals = getSwitchInternals(host);
  return [...internals.events];
}

/** Computes activeAdapter for WarSwitch. */
export function activeAdapter(host: SwitchHost): WarSwitchAdapter {
  return (
    host.customAdapter ??
    warSwitchAdapters[host.adapter] ??
    warSwitchAdapters.boolean
  );
}

/** Executes toData for WarSwitch. */
export function toData(host: SwitchHost): unknown {
  return host.activeAdapter.fromModel(host.checked);
}

/** Executes fromData for WarSwitch. */
export function fromData(host: SwitchHost, data: unknown): boolean {
  return host.setChecked(host.activeAdapter.toModel(data));
}
