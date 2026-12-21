import type { ButtonGroupHost } from './button-group-host.js';
import {
  type WarButtonGroupClock,
  systemButtonGroupClock,
  DEFAULT_BUTTON_GROUP_RENDER_BUDGET_MS,
  type WarButtonGroupPerf,
  type WarButtonGroupErrorState,
  type WarButtonGroupLogEntry,
  warButtonGroupTestHooks,
  type WarButtonGroupFeature,
  type WarButtonGroupHealth,
  windowButtonGroupItems,
  type WarButtonGroupSnapshot,
  type WarButtonGroupDiagnostics,
} from './button-group-reliability.js';
import type { WarButtonGroup } from './war-button-group.js';
import { getVisibleButtons } from './button-group-layout-state.js';

/** Computes getActiveClock for WarButtonGroup. */
export function getActiveClock(host: ButtonGroupHost): WarButtonGroupClock {
  return host.clock ?? systemButtonGroupClock;
}
/** Computes getEffectiveBudget for WarButtonGroup. */
export function getEffectiveBudget(host: ButtonGroupHost): number {
  const n = Number(host.renderBudget);
  return Number.isFinite(n) && n > 0
    ? n
    : DEFAULT_BUTTON_GROUP_RENDER_BUDGET_MS;
}
/** Computes isMotionReduced for WarButtonGroup. */
export function isMotionReduced(host: ButtonGroupHost): boolean {
  if (!host.animated) return true;
  return (
    host.ownerDocument.defaultView?.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches ?? false
  );
}
/** Computes getPerf for WarButtonGroup. */
export function getPerf(host: ButtonGroupHost): WarButtonGroupPerf {
  return {
    renders: host.renderCount,
    lastMs: host.lastRenderMs,
    maxMs: host.maxRenderMs,
    averageMs: host.renderCount > 0 ? host.totalRenderMs / host.renderCount : 0,
    budgetMs: getEffectiveBudget(host),
    overBudget: host.overBudgetCount,
    layoutReads: host.layoutReadCount,
  };
}
/** Computes getErrorState for WarButtonGroup. */
export function getErrorState(
  host: ButtonGroupHost,
): WarButtonGroupErrorState | undefined {
  return host.errorInfo ? { ...host.errorInfo } : undefined;
}
/** Computes getEventLog for WarButtonGroup. */
export function getEventLog(
  host: ButtonGroupHost,
): readonly WarButtonGroupLogEntry[] {
  return warButtonGroupTestHooks.enabled ? host.eventsRing.entries : [];
}
/** Computes isButtonGroupPaused for WarButtonGroup. */
export function isButtonGroupPaused(host: ButtonGroupHost): boolean {
  return host.isPaused;
}
/** Computes getFeatureList for WarButtonGroup. */
export function getFeatureList(host: ButtonGroupHost): WarButtonGroupFeature[] {
  return [...host.features.entries()].map(([name, info]) => ({
    name,
    state: info.state,
    loads: info.loads,
  }));
}
/** Computes getHealth for WarButtonGroup. */
export function getHealth(host: ButtonGroupHost): WarButtonGroupHealth {
  if (host.errorInfo) return 'error';
  if (host.invalid) return 'invalid';
  if (host.loading) return 'loading';
  if (host.buttons().length === 0) return 'empty';
  if (host.partial) return 'partial';
  return 'ready';
}
/** Computes isSummarised for WarButtonGroup. */
export function isSummarised(host: ButtonGroupHost): boolean {
  const buttons = host.buttons();
  return host.maxPoints > 0 && buttons.length > host.maxPoints;
}
/** Executes getWindowedButtons for WarButtonGroup. */
export function getWindowedButtons(
  host: ButtonGroupHost,
  buttons: readonly HTMLElement[],
) {
  return windowButtonGroupItems(buttons, {
    maxPoints: host.maxPoints,
    offset: host.windowOffset,
    method: host.windowing ? 'window' : host.sampling,
    locale: host.effectiveLocale,
  });
}
/** Executes emitRender for WarButtonGroup. */
export function emitRender(host: ButtonGroupHost): void {
  const elapsed = Math.max(0, getActiveClock(host).now() - host.renderStart);
  host.renderCount += 1;
  host.lastRenderMs = elapsed;
  if (elapsed > host.maxRenderMs) host.maxRenderMs = elapsed;
  host.totalRenderMs += elapsed;
  if (elapsed > getEffectiveBudget(host)) {
    host.overBudgetCount += 1;
    emitWarning(host, 
      `render took ${elapsed.toFixed(2)} ms (budget ${getEffectiveBudget(host)} ms)`,
    );
  }
}
/** Executes emitWarning for WarButtonGroup. */
export function emitWarning(host: ButtonGroupHost, message: string): void {
  if (
    !(host.constructor as unknown as typeof WarButtonGroup).diagnosticsEnabled
  )
    return;
  host.warningsRing.push(message);
}
/** Executes getState for WarButtonGroup. */
export function getState(host: ButtonGroupHost): WarButtonGroupSnapshot {
  return {
    health: host.health,
    label: host.label,
    mode: host.mode,
    orientation: host.orientation,
    buttonCount: host.buttons().length,
    visibleCount: getVisibleButtons(host).length,
    selectedValues: host.selectedValues,
    disabled: host.disabled,
    readOnly: host.readOnly,
    loading: host.loading,
    invalid: host.invalid,
    partial: host.partial,
    paused: host.isPaused,
    summarised: host.summarised,
    compact: host.compact,
    partsReady: host.partsReady,
    connected: host.isConnected,
    openMenu: host.openMenu,
    tooltipOpen: host.tip !== null,
    locale: host.effectiveLocale,
    direction: host.direction,
    error: host.errorState,
    features: host.featureList,
    perf: host.perf,
  };
}
/** Executes getDiagnostics for WarButtonGroup. */
export function getDiagnostics(
  host: ButtonGroupHost,
  options: { emit?: boolean } = {},
): WarButtonGroupDiagnostics {
  const enabled = (host.constructor as unknown as typeof WarButtonGroup)
    .diagnosticsEnabled;
  const report: WarButtonGroupDiagnostics = {
    perf: host.perf,
    events: host.eventLog,
    warnings: enabled ? host.warningsRing.entries : [],
    state: host.getState(),
    localOnly: true,
    enabled,
  };
  if (enabled && options.emit) {
    host.emit('button-group-diagnostics', report);
  }
  return report;
}
/** Executes getStateGuidance for WarButtonGroup. */
export function getStateGuidance(host: ButtonGroupHost): string {
  if (host.health === 'invalid') {
    return host.invalidContent.trim() || 'Invalid button group state';
  }
  if (host.health === 'empty') {
    return host.emptyContent.trim();
  }
  if (host.health === 'partial') {
    return host.partialContent.trim() || 'Partial data loaded';
  }
  return '';
}
