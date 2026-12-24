/** Loads step labels through `labelResolver` and expires the cached ones. */
import { updateLabel } from '../breadcrumb-label-cache.js';
import type { BreadcrumbHost } from '../breadcrumb-host.js';

export { applyLabelExpiry } from '../breadcrumb-label-cache.js';

/** Resolves the labels of the model items through the label resolver. */
export function resolveLabelUpdates(host: BreadcrumbHost, resolver: (id: string) => Promise<string>, version: number) {
  for (const { id } of host.model) {
    if (!id || host.labelCache.has(id) || host.pending.has(id)) continue;
    host.pending.add(id);
    void Promise.resolve()
      .then(() => resolver(id))
      .then(
        (label) => updateLabel(host, id, label || id, version),
        () => updateLabel(host, id, id, version)
      );
  }
}
