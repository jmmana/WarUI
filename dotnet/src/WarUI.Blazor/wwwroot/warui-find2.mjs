import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { n, r } from "./warui-code-view-messages.mjs";
// packages/components/dist/components/code-view/features/find.js
function i(i) {
	let a = i;
	if (!a.searchable || !a._findOpen) return t;
	let o = a.msg, s = a.hits.length, c = a._query ? a.searchErr === "invalid" ? o.invalidPattern : a.searchErr === "slow" && s === 0 ? o.searchTooSlow : s === 0 ? o.noMatches : `${r(o.matchPosition, {
		i: a._matchIndex + 1,
		n: s
	})}` : "";
	return e`<div class="find" part="find" role="search">
    <input
      type="search"
      class="find-input"
      part="find-input"
      aria-label=${o.findPlaceholder}
      .value=${a._query}
      @input=${(e) => {
		a._query = e.target.value, a._matchIndex = a._query ? 0 : -1, a.updateMarks(), a.emitSearchResult("ui"), a.hits.length && a.applyMatchReveal(), a.live.announce(a._query ? s === 0 && a.hits.length === 0 ? o.noMatches : n(o, a.hits.length, a.locale || a.ownerDocument.documentElement.lang || "en") : "");
	}}
      @keydown=${(e) => {
		e.key === "Enter" && (e.preventDefault(), e.shiftKey ? a.findPrevious() : a.findNext());
	}}
    />
    ${[
		"caseSensitive",
		"wholeWord",
		"regex"
	].map((t) => e`<button
          type="button"
          part="button find-option"
          class="find-option"
          aria-pressed=${String(!!a.findOpts[t])}
          aria-label=${t === "caseSensitive" ? o.matchCase : t === "wholeWord" ? o.wholeWord : o.useRegex}
          @click=${() => {
		a.findOpts = {
			...a.findOpts,
			[t]: !a.findOpts[t]
		}, a._matchIndex = a._query ? 0 : -1, a.updateMarks(), a.emitSearchResult("ui");
	}}
        >
          ${t === "caseSensitive" ? "Aa" : t === "wholeWord" ? "ab" : ".*"}
        </button>`)}
    <select
      class="find-category"
      part="find-category"
      aria-label=${o.categoryFilter}
      @change=${(e) => {
		let t = e.target.value;
		a.findOpts = {
			...a.findOpts,
			categories: t ? [t] : []
		}, a._matchIndex = a._query ? 0 : -1, a.updateMarks(), a.emitSearchResult("ui");
	}}
    >
      <option value="">*</option>
      ${[
		"identifier",
		"string",
		"keyword",
		"number",
		"comment"
	].map((t) => e`<option
            value=${t}
            ?selected=${a.findOpts.categories?.[0] === t}
          >
            ${t}
          </option>`)}
    </select>
    <span class="find-count" part="find-count" aria-hidden="true"
      >${c}</span
    >
    <button
      type="button"
      part="button"
      aria-label=${o.findPrevious}
      @click=${() => a.findPrevious()}
    >
      ↑
    </button>
    <button
      type="button"
      part="button"
      aria-label=${o.findNext}
      @click=${() => a.findNext()}
    >
      ↓
    </button>
    <button
      type="button"
      part="button"
      aria-label=${o.findClose}
      @click=${() => a.closeFind()}
    >
      ×
    </button>
  </div>`;
}
export { i as render };
