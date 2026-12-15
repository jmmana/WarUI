import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/data-list/features/toolbar.js
function n(n) {
	let r = n.sortFields ?? [], i = n.sortModel?.[0], a = n.showActiveFilters ? n.chips() : [], o = a.slice(0, n.maxVisibleChips || a.length);
	return e`<div class="toolbar" part="toolbar">
    ${n.showSortSelector && r.length ? e`<label class="sort-select"
            >${n.sortSelectorLabel}<select
              @change=${(e) => {
		let t = e.target.value;
		n.setSort(t ? [{
			field: t,
			direction: i?.direction ?? "asc"
		}] : [], "user");
	}}
            >
              <option value="">None</option>
              ${r.map((t) => e`<option value=${t.field} ?selected=${i?.field === t.field}>${t.label ?? t.field}</option>`)}
            </select></label
          >` : t}
    ${n.sortDirectionToggle && i ? e`<button type="button" class="sort-direction" aria-label=${`Sort direction: ${i.direction}`} @click=${() => n.toggleSort(i.field)}>${i.direction === "asc" ? "Ascending" : "Descending"}</button>` : t}
    ${n.searchable ? e`<input
              type="search"
              class="search"
              .value=${n.draftSearch || n.searchTerm}
              placeholder=${n.searchPlaceholder}
              aria-label=${n.searchPlaceholder}
              @input=${(e) => {
		n.searchOnEnter ? n.draftSearch = e.target.value : n.setSearchTerm(e.target.value, { source: "user" });
	}}
              @keydown=${(e) => {
		e.key === "Enter" && n.setSearchTerm(e.target.value, {
			immediate: !0,
			source: "user"
		});
	}}
            />${n.searchPending ? e`<span class="search-pending" role="status" aria-label="Searching"></span>` : t}` : t}
    ${n.facets?.length ? e`<div class="facets">
            ${n.facets.map((t) => e`<fieldset class="facet">
                  <legend>${t.field}</legend>
                  ${(n.facetCountsState[t.field] ?? []).filter((e) => !(n.hideZeroCountFacets && e.count === 0)).slice(0, t.maxVisible ?? 8).map((r) => e`<label
                          ><input
                            type="checkbox"
                            .checked=${(n.facetSelection[t.field] ?? []).includes(r.value)}
                            @change=${() => n.toggleFacet(t.field, r.value)}
                          />${String(r.value)} (${r.count})</label
                        >`)}
                </fieldset>`)}
          </div>` : t}
    ${a.length ? e`<div class="chips" role="group" aria-label="Active filters">${o.map((t) => e`<span class="chip">${t.label}<button type="button" aria-label=${`Remove ${t.label}`} @click=${t.remove}>x</button></span>`)}${a.length > o.length ? e`<span class="chip more">+${a.length - o.length}</span>` : t}<button type="button" class="clear-all" @click=${() => n.clearAllFilters()}>Clear all</button></div>` : t}
  </div>`;
}
export { n as render };
