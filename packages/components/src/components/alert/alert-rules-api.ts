import type * as Placement from './features/placement.js';
import type * as Rules from './features/rules.js';
import type { PlacementController } from './placement.js';
import type { RulesController } from './rules.js';
import type { AlertHost } from './alert-host.js';
import type { WarAlert } from './war-alert.js';

/** Computes rules for WarAlert. */
export function getRules(host: AlertHost): RulesController | undefined {
  return host.feature<typeof Rules>('rules')?.controller(host as unknown as WarAlert);
}

/** Computes placer for WarAlert. */
export function getPlacer(host: AlertHost): PlacementController | undefined {
  return host.feature<typeof Placement>('placement')?.controller(host as unknown as WarAlert);
}

/** Computes showCount for WarAlert. */
export function renderCount(host: AlertHost): number {
  return host.getRules?.showCount ?? 0;
}

/** Executes resetShowCount for WarAlert. */
export function applyShowCount(host: AlertHost): void {
  host.getRules?.resetShowCount();
}

/** Executes suppress for WarAlert. */
export function applySuppress(host: AlertHost): void {
  host.getRules?.suppress(true);
}

/** Executes clearSuppression for WarAlert. */
export function applySuppression(host: AlertHost): void {
  host.getRules?.suppress(false);
}

/** Executes isSuppressed for WarAlert. */
export function isSuppressed(host: AlertHost): boolean {
  return host.getRules?.isSuppressed() ?? false;
}

/** Executes showNow for WarAlert. */
export function renderNow(host: AlertHost): void {
  host.getRules?.showNow();
}

/** Executes cancelEscalation for WarAlert. */
export function handleEscalation(host: AlertHost): void {
  host.getRules?.cancelEscalation();
}

/** Executes replace for WarAlert. */
export function applyValue(host: AlertHost, content: { severity?: string; heading?: string; description?: string; message?: string; }): void {
  const { message, ...rest } = content;
  Object.assign(host, rest);
  if (message !== undefined) host.textContent = message;
  host.open = true;
  if (host.morph && typeof host.animate === 'function')
    host.animate([{ opacity: 0.3 }, { opacity: 1 }], 200);
  host.emit('replace', content);
}

/** Executes emitRule for WarAlert. */
export function emitRule(host: AlertHost, name: 'escalate', detail: { severity: string }): void {
  host.emit(name, detail);
}
