import type { WarDataViewItem, WarDataViewServerFacet } from './types.js';
import { facetId } from './features.js';
import { type TemplateResult, html } from 'lit';
import type { WarDataViewFacet, WarDataViewFacetValue, WarDataViewDateValue } from './facets-types.js';

export interface FacetPanelContext {
  facets: WarDataViewFacet[];
  state: Record<string, WarDataViewFacetValue>;
  /** Items passing every other facet, used for the counts of the given facet. */
  itemsFor: (facet: WarDataViewFacet) => WarDataViewItem[];
  expanded: Set<string>;
  collapsed: Set<string>;
  search: Record<string, string>;
  set: (facet: WarDataViewFacet, value: WarDataViewFacetValue | null) => void;
  rerender: () => void;
  /** Counts and options supplied by the server; absent entries fall back to local ones. */
  server?: Record<string, WarDataViewServerFacet>;
  countsLoading?: boolean;
  loadOptions?: (facetId: string, query: string) => void;
}


export const dayInput = (
  facet: WarDataViewFacet,
  name: 'from' | 'to',
  value: WarDataViewDateValue,
  ctx: FacetPanelContext,
): TemplateResult =>
  html`<label
    >${name === 'from' ? 'From' : 'To'}
    <input
      type="date"
      part=${`facet-date-${name}`}
      .value=${value[name] ?? ''}
      @change=${(event: Event) => {
        const next = {
          ...value,
          preset: undefined,
          [name]: (event.target as HTMLInputElement).value || undefined,
        };
        if (next.from && next.to && next.from > next.to) {
          ctx.set(facet, null);
          return;
        }
        ctx.set(facet, next);
      }}
  /></label>`;
