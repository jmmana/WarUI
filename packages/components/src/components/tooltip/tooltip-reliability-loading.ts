import type * as Chart from './features/chart.js';
import { featureModule } from '../../base/features.js';
import type { TooltipFeatures } from './tooltip-features.js';
import { loaded, pending, loaders } from './tooltip-reliability-registry.js';
import { type ReliabilityHost, getReliabilityInternals } from './tooltip-reliability-internals.js';

/** The chart data module, once the tooltip's `chart` feature has loaded. */
export function getChart(host: ReliabilityHost): typeof Chart | undefined {
    return featureModule<typeof Chart>(host.host, 'chart');
  }

/** Runs the preload step of the reliability state. */
export function loadReliabilityFeature(host: ReliabilityHost, name: string): void {
    resolveFeature(host, name, false);
  }

/** Runs the feature step of the reliability state. */
export function resolveFeature(host: ReliabilityHost, name: string, needed: boolean): TooltipFeatures | undefined {
  const internals = getReliabilityInternals(host);
    if (needed) internals.needed.add(name);
    const cached = loaded.get(name);
    if (cached) return cached;
    const state = internals.featureState.get(name);
    if (state === 'failed' || state === 'loading') return undefined;
    internals.featureState.set(name, 'loading');
    let promise = pending.get(name);
    if (!promise) {
      const loader = loaders.get(name);
      promise = loader
        ? loader()
        : Promise.reject(new Error(`No loader for ${name}`));
      pending.set(name, promise);
    }
    promise.then(
      (module) => {
        loaded.set(name, module);
        pending.delete(name);
        if (internals.connected) {
          internals.featureState.set(name, 'ready');
          host.host.requestUpdate();
        }
      },
      (error: unknown) => {
        pending.delete(name);
        if (!internals.connected) return;
        internals.featureState.set(name, 'failed');
        internals.timings.push({ label: `feature ${name} failed`, ms: 0 });
        host.host.requestUpdate();
        emitEvent(host, 'error', {
          source: 'feature',
          message: error instanceof Error ? error.message : String(error),
        });
      },
    );
    return undefined;
  }

/** Runs the emit step of the reliability state. */
export function emitEvent(host: ReliabilityHost, name: string, detail: unknown): void {
    host.host.dispatchEvent(
      new CustomEvent(`war-${name}`, { detail, bubbles: true, composed: true }),
    );
  }
