import { type TemplateResult, nothing, html } from 'lit';
import { facetId, registerDataViewFeatures } from './features.js';
import { type FacetPanelContext } from './facets-panel-context.js';
import type { WarDataViewFacet, WarDataViewFacetValue, FacetOptionCount } from './facets-types.js';
import { isFacetActive, matchesFacet } from './facets-matching.js';

import { computeInput, computeNums, computeDate, computeSelectedForFacetBody } from './facets-panel-fields.js';

/** Renders the facet panel; all interactivity goes through ctx.set. */
export function renderFacetPanel(
  ctx: FacetPanelContext,
  now: Date,
): TemplateResult | typeof nothing {
  if (!ctx.facets.length) return nothing;
  return html`<div part="facets" role="group" aria-label="Filters">
    ${ctx.facets.map((facet) => {
      const id = facetId(facet);
      const label = facet.label ?? facet.field;
      const open = !ctx.collapsed.has(id);
      const value = ctx.state[id];
      return html`<section
        part="facet"
        data-facet=${id}
        data-type=${facet.type}
      >
        <button
          type="button"
          part="facet-toggle"
          aria-expanded=${String(open)}
          @click=${() => {
            if (open) ctx.collapsed.add(id);
            else ctx.collapsed.delete(id);
            ctx.rerender();
          }}
        >
          ${label}
        </button>
        ${open ? facetBody(facet, id, label, value, ctx, now) : nothing}
      </section>`;
    })}
  </div>`;
}

function facetBody(
  facet: WarDataViewFacet,
  id: string,
  label: string,
  value: WarDataViewFacetValue | undefined,
  ctx: FacetPanelContext,
  now: Date,
): TemplateResult {
  const items = ctx.itemsFor(facet);
  if (facet.type === 'checkbox' || facet.type === 'tag') {
    const { searchable, selected, mode, shown, toggle, limit, matching, query } = computeSelectedForFacetBody(facet, value, ctx, id, items);
    return applyFacetBodyOfFacetBodyLate(searchable, label, ctx, id, facet, selected, mode, shown, toggle, limit, matching, query);
  }
  if (facet.type === 'range') {
    const { low, high, range, format, buckets, peak, invalid } = computeNums(items, facet, ctx, id, value);
    const input = computeInput(label, low, high, facet, range, format, ctx, id);
    return applyFacetBody(buckets, peak, input, invalid, ctx, id);
  }
  return computeDate(value, facet, id, ctx, now);
}

registerDataViewFeatures({ isFacetActive, matchesFacet, renderFacetPanel });

/** Applies facet body of facet body late for facetBody. */
function applyFacetBodyOfFacetBodyLate(searchable: boolean, label: string, ctx: FacetPanelContext, id: string, facet: WarDataViewFacet, selected: string[], mode: string, shown: FacetOptionCount[], toggle: (optionValue: string) => void, limit: number | undefined, matching: FacetOptionCount[], query: string): TemplateResult {
  return html`<div part="facet-body">
      ${searchable
      ? html`<input
              type="search"
              part="facet-search"
              aria-label=${`Search ${label}`}
              .value=${ctx.search[id] ?? ''}
              @input=${(event: Event) => {
          ctx.search[id] = (event.target as HTMLInputElement).value;
          ctx.loadOptions?.(id, ctx.search[id]);
          ctx.rerender();
        } }
            />`
      : nothing}
      ${applyFacetBodyOfFacetBodyEarly(facet, label, ctx, selected, mode)}
      <ul part="facet-options">
        ${applyFacetBodyForFacetBody(shown, selected, toggle, facet, ctx)}
      </ul>
      ${limit && matching.length > limit && !query
      ? html`<button
              type="button"
              part="facet-more"
              @click=${() => {
          if (ctx.expanded.has(id)) ctx.expanded.delete(id);
          else ctx.expanded.add(id);
          ctx.rerender();
        } }
            >
              ${ctx.expanded.has(id) ? 'Show less' : 'Show more'}
            </button>`
      : nothing}
    </div>`;
}

/** Applies facet body of facet body early for facetBody. */
function applyFacetBodyOfFacetBodyEarly(facet: WarDataViewFacet, label: string, ctx: FacetPanelContext, selected: string[], mode: string): any {
  return facet.type === 'tag' && facet.allowMatchModeToggle
    ? html`<select
              part="facet-mode"
              aria-label=${`${label} match mode`}
              @change=${(event: Event) => ctx.set(facet, {
      values: selected,
      mode: (event.target as HTMLSelectElement).value as 'any',
    })}
            >
              <option value="any" ?selected=${mode === 'any'}>Match any</option>
              <option value="all" ?selected=${mode === 'all'}>Match all</option>
            </select>`
    : nothing;
}

/** Applies facet body for facet body for facetBody. */
function applyFacetBodyForFacetBody(shown: FacetOptionCount[], selected: string[], toggle: (optionValue: string) => void, facet: WarDataViewFacet, ctx: FacetPanelContext): any {
  return shown.map(
    (option) => html`<li part="facet-option">
              <label
                ><input
                  type="checkbox"
                  .checked=${selected.includes(option.value)}
                  @change=${() => toggle(option.value)}
                />
                ${option.label}${facet.showCounts === false
        ? nothing
        : ctx.countsLoading
          ? html` <span
                          part="facet-count"
                          aria-label="count loading"
                          >…</span
                        >`
          : html` <span part="facet-count">${option.count}</span>`}</label
              >
            </li>`
  );
}

/** Applies facet body for facetBody. */
function applyFacetBody(buckets: { count: number; dim: boolean; }[], peak: number, input: (name: "min" | "max") => any, invalid: boolean, ctx: FacetPanelContext, id: string): TemplateResult {
  return html`<div part="facet-body">
      ${buckets.length
      ? html`<div part="facet-histogram" aria-hidden="true">
              ${buckets.map(
        (b) => html`<span
                    part="facet-bar"
                    data-dim=${String(b.dim)}
                    data-level=${Math.round((b.count / peak) * 10)}
                  ></span>`
      )}
            </div>`
      : nothing}
      ${input('min')} ${input('max')}
      ${invalid || ctx.search[`${id}:error`]
      ? html`<span part="facet-error" role="alert"
              >${ctx.search[`${id}:error`] ?? 'Minimum must not exceed maximum'}</span
            >`
      : nothing}
    </div>`;
}
