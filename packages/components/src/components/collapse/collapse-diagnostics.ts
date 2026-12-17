import { FrameMeter, observeResize, type WarCollapseDiagnostics, type WarCollapseFrameReport } from './reliability.js';
import type { CollapseHost } from './collapse-host.js';
import type { WarCollapse } from './war-collapse.js';

/** Computes perf for WarCollapse. */
export function perf(host: CollapseHost): WarCollapseFrameReport {
  host.meter.budget = FrameMeter.validBudget(host.renderBudget);
  return host.meter.report();
}

/** Executes diagnostics for WarCollapse. */
export function diagnostics(host: CollapseHost): WarCollapseDiagnostics {
  return {
    enabled: host.diagnose === true,
    renders: host.diagnose ? host.diagRenders : 0,
    updateMs: host.meter.report(),
    warnings: host.diagnose ? [...host.diagWarnings] : [],
    events: host.diagnose ? host.logCount : 0,
  };
}

/** Executes getState for WarCollapse. */
export function getState(host: CollapseHost): Readonly<Record<string, unknown>> {
  return {
    open: host.open === true,
    disabled: host.disabled === true,
    loading: host.loading === true,
    invalid: host.invalid === true,
    controlled: host.controlled === true,
    label: host.displayName,
    theme: host.scopedTheme ?? host.theme ?? 'auto',
    locale: host.i18n.locale,
    compact: host.hasAttribute('compact'),
    error: host.error?.message,
    featureState: host.featureState,
    partsReady: host.lazyParts !== true || host.partsReady,
  };
}

/** Computes eventLog for WarCollapse. */
export function eventLog(host: CollapseHost): readonly { name: string; detail: unknown; at: number }[] {
  return host.testHooks ? [...host.log] : [];
}

/** Executes destroy for WarCollapse. */
export function destroy(host: CollapseHost): void {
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
}

/** Executes exportState for WarCollapse. */
export async function exportState(host: CollapseHost, format: 'json' | 'csv' = 'json'): Promise<string> {
  const feature = await host.exporter.load();
  const state = host.getState();
  if (feature) return feature.exportState(state, format);
  return JSON.stringify(state, null, 2);
}

/** Executes observeContainer for WarCollapse. */
export function observeContainer(host: CollapseHost): void {
  if (host.resizeMode === 'off') return;
  host.disposables.add(
    observeResize(host, ({ width, height }) => {
      // A hidden container has no size and needs no work.
      if (!width && !height) return;
      const min = Number.isFinite(host.minSize) ? host.minSize : 0;
      const compact = min > 0 && width < min;
      if (compact !== host.hasAttribute('compact'))
        host.toggleAttribute('compact', compact);
      host.emit('resize', { width, height, compact });
    }),
  );
}
