import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/data-list/features/toolbar.js
function n(n, r, i) {
	return n.showSortSelector && r.length ? e`<label class="sort-select"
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
      >` : t;
}
function r(n) {
	return n.searchable ? e`<input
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
        />${n.searchPending ? e`<span class="search-pending" role="status" aria-label="Searching"></span>` : t}` : t;
}
function i(n) {
	return n.facets?.length ? e`<div class="facets">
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
      </div>` : t;
}
function a(a) {
	let o = a.sortFields ?? [], s = a.sortModel?.[0], c = a.showActiveFilters ? a.chips() : [], l = c.slice(0, a.maxVisibleChips || c.length);
	return e`<div class="toolbar" part="toolbar">
    ${n(a, o, s)}
    ${a.sortDirectionToggle && s ? e`<button type="button" class="sort-direction" aria-label=${`Sort direction: ${s.direction}`} @click=${() => a.toggleSort(s.field)}>${s.direction === "asc" ? "Ascending" : "Descending"}</button>` : t}
    ${r(a)}
    ${i(a)}
    ${c.length ? e`<div class="chips" role="group" aria-label="Active filters">${l.map((t) => e`<span class="chip">${t.label}<button type="button" aria-label=${`Remove ${t.label}`} @click=${t.remove}>x</button></span>`)}${c.length > l.length ? e`<span class="chip more">+${c.length - l.length}</span>` : t}<button type="button" class="clear-all" @click=${() => a.clearAllFilters()}>Clear all</button></div>` : t}
  </div>`;
}
export { a as render };
