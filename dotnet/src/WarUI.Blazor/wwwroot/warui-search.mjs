import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/data-view/features/search.js
function n(n) {
	if (!n.searchable) return t;
	let r = n.searchFieldList(), i = n.searchMinLength, a = n.searchDraft.trim().length > 0 && n.searchDraft.trim().length < i, o = r?.find((e) => e.field === n.searchScope);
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
      @keydown=${(e) => {
		e.key === "Enter" ? (e.preventDefault(), clearTimeout(n.searchTimer), n.setSearch(n.searchDraft, "user")) : e.key === "Escape" && n.searchDraft && (e.preventDefault(), n.setSearch("", "user"));
	}}
    />
    ${n.searchDraft ? e`<button
            type="button"
            part="search-clear"
            aria-label="Clear search"
            @click=${() => n.setSearch("", "user")}
          >
            ×
          </button>` : t}
    ${n.searchScopeSelector && r?.length ? e`<select
            part="search-scope"
            aria-label="Search in"
            @change=${(e) => n.setSearchScope(e.target.value)}
          >
            <option value="" ?selected=${!o}>All fields</option>
            ${r.map((t) => e`<option value=${t.field} ?selected=${t === o}>
                  ${t.label ?? t.field}
                </option>`)}
          </select>` : t}
    <span id="search-scope-note" class="war-visually-hidden"
      >${o ? `Searching ${o.label ?? o.field}` : "Searching all fields"}</span
    >
    <span id="search-hint" part="search-hint" ?hidden=${!a}
      >${a ? `Type at least ${i} characters` : ""}</span
    >
    <span part="search-count" role="status" aria-live="polite"
      >${n.resultCount} ${n.resultCount === 1 ? "item" : "items"}</span
    >
  </div>`;
}
export { n as render };
