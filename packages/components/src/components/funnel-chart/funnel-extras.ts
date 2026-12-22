/** Loads the optional parts of a funnel once, without the feature registry, which would outweigh them. */
import { devWarn } from '../../base/dev-warn.js';
import type * as Extras from './features/extras.js';
import type { WarFunnelChart } from './war-funnel-chart.js';

/** The optional parts, once loaded; `funnel-chart/full` sets `module` itself. */
export const funnelExtras: {
  module?: typeof Extras;
  loading?: Promise<void>;
} = {};

/** Imports the optional parts; a failed load is reported and can be retried. */
export function loadFunnelExtras(): Promise<void> {
  return (funnelExtras.loading ??= import('./features/extras.js').then(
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
export function requestFunnelExtras(host: WarFunnelChart): void {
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
export function awaitFunnelExtras(
  update: Promise<boolean>,
  next: () => Promise<boolean>,
): Promise<boolean> {
  return update.then((done) => {
    if (funnelExtras.module || !funnelExtras.loading) return done;
    return funnelExtras.loading.then(next);
  });
}
