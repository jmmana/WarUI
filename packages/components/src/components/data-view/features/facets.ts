import type { WarDataView } from "../war-data-view.js";
import { nothing } from 'lit';
import type { WarDataViewTemplateResult } from '../types.js';
import { dataViewFeatures as F, facetId } from '../features.js';
import { renderFacetPanel } from '../facets-panel-render.js';

// Taking a value by name keeps the module, which registers itself, in a bundle.
export const facetParts = [renderFacetPanel] as const;

export function render(host: WarDataView): WarDataViewTemplateResult | typeof nothing {
  host.visible();
  const now = host.now();
  return (
    F.renderFacetPanel?.(
      {
        facets: host.facets,
        state: host.facetState,
        itemsFor: (facet) => {
          const mode =
            (host.facetState[facetId(facet)] as { mode?: string } | undefined)
              ?.mode ?? facet.matchMode;
          const own = facet.disjunctive === false || mode === 'all';
          return host.preFacet
            .filter(([, item]) =>
              host.facets.every(
                (other) =>
                  (other === facet && !own) ||
                  (F.matchesFacet ?? (() => true))(
                    item,
                    other,
                    host.facetState[facetId(other)],
                    now,
                  ),
              ),
            )
            .map(([, item]) => item);
        },
        ...host.facetUi,
        server: host.mode === 'server' ? host.serverFacets : undefined,
        countsLoading: host.facetCountsLoading,
        loadOptions: (id, query) => void host.loadFacetOptions(id, query),
        set: (facet, value) =>
          host.setFacetValue(facetId(facet), value, 'user'),
        rerender: () => {
          host.facetTick += 1;
        },
      },
      now,
    ) ?? nothing
  );
}
