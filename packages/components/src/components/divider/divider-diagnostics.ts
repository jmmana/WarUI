import { FrameMeter, observeResize, type WarDividerDiagnostics, type WarDividerFrameReport } from './reliability.js';
import type { DividerHost } from './divider-host.js';
import type { WarDivider } from './war-divider.js';

/** Computes perf for WarDivider. */
export function perf(host: DividerHost): WarDividerFrameReport {
  host.meter.budget = FrameMeter.validBudget(host.renderBudget);
  return host.meter.report();
}

/** Executes diagnostics for WarDivider. */
export function diagnostics(host: DividerHost): WarDividerDiagnostics {
  return {
    enabled: host.diagnose === true,
    renders: host.diagnose ? host.diagRenders : 0,
    updateMs: host.meter.report(),
    warnings: host.diagnose ? [...host.diagWarnings] : [],
    events: host.diagnose ? host.logCount : 0,
  };
}

/** Executes getState for WarDivider. */
export function getState(host: DividerHost): Readonly<Record<string, unknown>> {
  const limit = host.limitInfo;
  return {
    label: host.label ?? '',
    orientation: host.resolvedOrientation,
    expanded: host.expanded,
    loading: host.loading === true,
    invalid: host.invalid === true,
    dataState: host.dataState.state,
    items: host.visibleItems.length,
    total: limit.total,
    hidden: limit.hidden,
    paused: host.paused,
    locale: host.effectiveLocale,
    compact: host.hasAttribute('data-compact'),
    error: host.error?.message,
    featureState: host.featureState,
    partsReady: host.lazyParts !== true || host.partsReady,
  };
}

/** Computes eventLog for WarDivider. */
export function eventLog(host: DividerHost): readonly { name: string; detail: unknown; at: number }[] {
  return host.testHooks ? [...host.log] : [];
}

/** Executes destroy for WarDivider. */
export function destroy(host: DividerHost): void {
  const hadFocus =
    host.matches(':focus-within') ||
    (host.shadowRoot?.activeElement ?? null) !== null;
  const parent = host.parentElement;
  const cleanups = [...host.disposables];
  host.disposables.clear();
  for (const dispose of cleanups) {
    try {
      dispose();
    } catch {
      // Keep releasing the rest.
    }
  }
  host.remove();
  if (hadFocus && parent) {
    if (!parent.hasAttribute('tabindex'))
      parent.setAttribute('tabindex', '-1');
    parent.focus();
  }
}

/** Executes exportState for WarDivider. */
export async function exportState(host: DividerHost, format: 'json' | 'csv' = 'json'): Promise<string> {
  const feature = await host.exporter.load();
  const state = host.getState();
  if (feature) return feature.exportState(state, format);
  return JSON.stringify(state, null, 2);
}

/** Executes observeContainer for WarDivider. */
export function observeContainer(host: DividerHost): void {
  if (host.resizeMode === 'off') return;
  host.disposables.add(
    observeResize(host, ({ width, height }) => {
      // A hidden container has no size and needs no work.
      if (!width && !height) return;
      const min = Number.isFinite(host.minSize) ? host.minSize : 0;
      const compact = min > 0 && width < min;
      if (compact !== host.hasAttribute('data-compact'))
        host.toggleAttribute('data-compact', compact);
      host.emit('divider-size', { width, height, compact });
    }),
  );
}

/** Executes stopObserving for WarDivider. */
export function stopObserving(host: DividerHost): void {
  host.observer?.disconnect();
  host.observer = undefined;
}
