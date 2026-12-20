import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/data-view/features/search.js
function n(n) {
	if (!n.searchable) return t;
	let a = n.searchFieldList(), o = n.searchMinLength, s = n.searchDraft.trim().length > 0 && n.searchDraft.trim().length < o, c = a?.find((e) => e.field === n.searchScope);
	return e`<div part="search" role="search">
    <input
      type="search"
      part="search-input"
      ?disabled=${n.mode === "server" && n.serverCapabilities.search === !1}
      title=${n.mode === "server" && n.serverCapabilities.search === !1 ? "The server does not support search" : ""}
      aria-label=${n.searchPlaceholder}
      placeholder=${n.searchPlaceholder}
      .value=${n.searchDraft}
      aria-describedby="search-hint search-scope-note"
      @input=${(e) => n.searchInput(e.target.value)}
      @keydown=${r(n)}
    />
    ${n.searchDraft ? e`<button
            type="button"
            part="search-clear"
            aria-label="Clear search"
            @click=${() => n.setSearch("", "user")}
          >
            ×
          </button>` : t}
    ${i(n, a, c)}
    <span id="search-scope-note" class="war-visually-hidden"
      >${c ? `Searching ${c.label ?? c.field}` : "Searching all fields"}</span
    >
    <span id="search-hint" part="search-hint" ?hidden=${!s}
      >${s ? `Type at least ${o} characters` : ""}</span
    >
    <span part="search-count" role="status" aria-live="polite"
      >${n.resultCount} ${n.resultCount === 1 ? "item" : "items"}</span
    >
  </div>`;
}
function r(e) {
	return (t) => {
		t.key === "Enter" ? (t.preventDefault(), clearTimeout(e.searchTimer), e.setSearch(e.searchDraft, "user")) : t.key === "Escape" && e.searchDraft && (t.preventDefault(), e.setSearch("", "user"));
	};
}
function i(n, r, i) {
	return n.searchScopeSelector && r?.length ? e`<select
            part="search-scope"
            aria-label="Search in"
            @change=${(e) => n.setSearchScope(e.target.value)}
          >
            <option value="" ?selected=${!i}>All fields</option>
            ${r.map((t) => e`<option value=${t.field} ?selected=${t === i}>
                  ${t.label ?? t.field}
                </option>`)}
          </select>` : t;
}
export { n as render };
