/**
 * Loads the optional parts of a funnel once.
 *
 * Why not `defineFeatures`: the funnel is the only chart that would pull the
 * feature registry (`base/features.ts`) into its first load. Measured with
 * `tools/bundle-budget/measure.mjs`, a `features` entry took it from 25577 B to
 * 27648 B gzip (+2071 B), over its 26243 B budget, while the parts it would
 * defer are smaller than that. The repo has no lighter shared loader
 * (searched `base/` and `functions/`), so this one stays local. Move to
 * `defineFeatures` if the chart base ever carries the registry itself.
 */
import { devWarn } from '../../base/dev-warn.js';
import type * as Extras from './funnel-chart-extras.js';
import type { WarFunnelChart } from './war-funnel-chart.js';

/** The optional parts, once loaded; `funnel-chart/full` sets `module` itself. */
export const funnelExtras: {
  module?: typeof Extras;
  loading?: Promise<void>;
} = {};

/** Imports the optional parts; a failed load is reported and can be retried. */
export function loadFunnelExtras(): Promise<void> {
  return (funnelExtras.loading ??= import('./funnel-chart-extras.js').then(
    (module) => {
      funnelExtras.module = module;
    },
    (error: unknown) => {
      funnelExtras.loading = undefined;
      devWarn('war-funnel-chart', `optional parts failed: ${String(error)}`);
    },
  ));
}

/** Loads the optional parts when a property of the funnel asks for one, then renders again. */
export function syncFunnelExtras(host: WarFunnelChart): void {
  const isExtended =
    host.segmentsField ||
    host.dropoff ||
    host.compareData ||
    host.connectors ||
    host.annotations ||
    host.labelOverflow;
  if (isExtended && !funnelExtras.module)
    void loadFunnelExtras().then(() => host.requestUpdate());
}

/** Keeps `updateComplete` pending while the optional parts load. */
export function resolveFunnelUpdate(
  update: Promise<boolean>,
  next: () => Promise<boolean>,
): Promise<boolean> {
  return update.then((done) => {
    if (funnelExtras.module || !funnelExtras.loading) return done;
    return funnelExtras.loading.then(next);
  });
}
