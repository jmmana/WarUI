import type { WarDataView } from "../war-data-view.js";
import { css, nothing } from 'lit';
import type { WarDataViewTemplateResult } from '../types.js';
import { dataViewFeatures as F, facetId } from '../features.js';
import { renderFacetPanel } from '../facets-panel-render.js';

/** The histogram of a number or date facet; only this feature draws it. */
export const styles = css`
  [part='facet-histogram'] {
    display: flex;
    align-items: flex-end;
    block-size: 3rem;
    gap: 2px;
  }
  [part='facet-bar'] {
    flex: 1;
    background: currentcolor;
    opacity: 0.6;
    block-size: 0;
  }
  [part='facet-bar'][data-dim='true'] {
    opacity: 0.2;
  }
  [part='facet-bar'][data-level='1'] {
    block-size: 10%;
  }
  [part='facet-bar'][data-level='2'] {
    block-size: 20%;
  }
  [part='facet-bar'][data-level='3'] {
    block-size: 30%;
  }
  [part='facet-bar'][data-level='4'] {
    block-size: 40%;
  }
  [part='facet-bar'][data-level='5'] {
    block-size: 50%;
  }
  [part='facet-bar'][data-level='6'] {
    block-size: 60%;
  }
  [part='facet-bar'][data-level='7'] {
    block-size: 70%;
  }
  [part='facet-bar'][data-level='8'] {
    block-size: 80%;
  }
  [part='facet-bar'][data-level='9'] {
    block-size: 90%;
  }
  [part='facet-bar'][data-level='10'] {
    block-size: 100%;
  }
`;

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
