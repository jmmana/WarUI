/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return */
import { html, nothing } from 'lit';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Host = Record<string, any>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;

/** Renders the sort field selector. */
function renderSortSelector(host: Host, sortable: Row[], first: Row | undefined) {
  return host.showSortSelector && sortable.length
    ? html`<label class="sort-select"
        >${host.sortSelectorLabel}<select
          @change=${(event: Event) => {
            const field = (event.target as HTMLSelectElement).value;
            host.setSort(
              field ? [{ field, direction: first?.direction ?? 'asc' }] : [],
              'user',
            );
          }}
        >
          <option value="">None</option>
          ${sortable.map((f: Row) => html`<option value=${f.field} ?selected=${first?.field === f.field}>${f.label ?? f.field}</option>`)}
        </select></label
      >`
    : nothing;
}

/** Renders the search input and its pending indicator. */
function renderSearchBox(host: Host) {
  return host.searchable
    ? html`<input
          type="search"
          class="search"
          .value=${host.draftSearch || host.searchTerm}
          placeholder=${host.searchPlaceholder}
          aria-label=${host.searchPlaceholder}
          @input=${(event: Event) => {
            if (!host.searchOnEnter)
              host.setSearchTerm((event.target as HTMLInputElement).value, {
                source: 'user',
              });
            else host.draftSearch = (event.target as HTMLInputElement).value;
          }}
          @keydown=${(event: KeyboardEvent) => {
            if (event.key === 'Enter')
              host.setSearchTerm((event.target as HTMLInputElement).value, {
                immediate: true,
                source: 'user',
              });
          }}
        />${host.searchPending ? html`<span class="search-pending" role="status" aria-label="Searching"></span>` : nothing}`
    : nothing;
}

/** Renders the facet filter fieldsets. */
function renderFacets(host: Host) {
  return host.facets?.length
    ? html`<div class="facets">
        ${host.facets.map(
          (facet: Row) =>
            html`<fieldset class="facet">
              <legend>${facet.field}</legend>
              ${(host.facetCountsState[facet.field] ?? [])
                .filter((e: Row) => !(host.hideZeroCountFacets && e.count === 0))
                .slice(0, facet.maxVisible ?? 8)
                .map(
                  (entry: Row) =>
                    html`<label
                      ><input
                        type="checkbox"
                        .checked=${(host.facetSelection[facet.field] ?? []).includes(entry.value)}
                        @change=${() => host.toggleFacet(facet.field, entry.value)}
                      />${String(entry.value)} (${entry.count})</label
                    >`,
                )}
            </fieldset>`,
        )}
      </div>`
    : nothing;
}

/** Query toolbar: sort selector, search box, facets and active-filter chips. */
export function render(host: Host) {
  const sortable = (host.sortFields ?? []) as Row[];
  const first = host.sortModel?.[0] as Row | undefined;
  const chips = host.showActiveFilters ? host.chips() : [];
  const shown = chips.slice(0, host.maxVisibleChips || chips.length);
  return html`<div class="toolbar" part="toolbar">
    ${renderSortSelector(host, sortable, first)}
    ${host.sortDirectionToggle && first ? html`<button type="button" class="sort-direction" aria-label=${`Sort direction: ${first.direction}`} @click=${() => host.toggleSort(first.field)}>${first.direction === 'asc' ? 'Ascending' : 'Descending'}</button>` : nothing}
    ${renderSearchBox(host)}
    ${renderFacets(host)}
    ${chips.length ? html`<div class="chips" role="group" aria-label="Active filters">${shown.map((chip: Row) => html`<span class="chip">${chip.label}<button type="button" aria-label=${`Remove ${chip.label}`} @click=${chip.remove}>x</button></span>`)}${chips.length > shown.length ? html`<span class="chip more">+${chips.length - shown.length}</span>` : nothing}<button type="button" class="clear-all" @click=${() => host.clearAllFilters()}>Clear all</button></div>` : nothing}
  </div>`;
}
