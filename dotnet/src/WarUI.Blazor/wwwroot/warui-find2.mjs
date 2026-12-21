import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { n, r } from "./warui-code-view-messages.mjs";
// packages/components/dist/components/code-view/features/find.js
function i(e) {
	let t = e.msg, n = e.hits.length;
	return e._query ? e.searchErr === "invalid" ? t.invalidPattern : e.searchErr === "slow" && n === 0 ? t.searchTooSlow : n === 0 ? t.noMatches : `${r(t.matchPosition, {
		i: e._matchIndex + 1,
		n
	})}` : "";
}
function a(e, t) {
	let r = e.msg, i = e.hits.length;
	e._query = t.target.value, e._matchIndex = e._query ? 0 : -1, e.updateMarks(), e.emitSearchResult("ui"), e.hits.length && e.applyMatchReveal(), e.live.announce(e._query ? i === 0 && e.hits.length === 0 ? r.noMatches : n(r, e.hits.length, e.locale || e.ownerDocument.documentElement.lang || "en") : "");
}
function o(t) {
	let n = t.msg;
	return [
		"caseSensitive",
		"wholeWord",
		"regex"
	].map((r) => e`<button
        type="button"
        part="button find-option"
        class="find-option"
        aria-pressed=${String(!!t.findOpts[r])}
        aria-label=${r === "caseSensitive" ? n.matchCase : r === "wholeWord" ? n.wholeWord : n.useRegex}
        @click=${() => {
		t.findOpts = {
			...t.findOpts,
			[r]: !t.findOpts[r]
		}, t._matchIndex = t._query ? 0 : -1, t.updateMarks(), t.emitSearchResult("ui");
	}}
      >
        ${r === "caseSensitive" ? "Aa" : r === "wholeWord" ? "ab" : ".*"}
      </button>`);
}
function s(t) {
	return e`<select
    class="find-category"
    part="find-category"
    aria-label=${t.msg.categoryFilter}
    @change=${(e) => {
		let n = e.target.value;
		t.findOpts = {
			...t.findOpts,
			categories: n ? [n] : []
		}, t._matchIndex = t._query ? 0 : -1, t.updateMarks(), t.emitSearchResult("ui");
	}}
  >
    <option value="">*</option>
    ${[
		"identifier",
		"string",
		"keyword",
		"number",
		"comment"
	].map((n) => e`<option value=${n} ?selected=${t.findOpts.categories?.[0] === n}>
          ${n}
        </option>`)}
  </select>`;
}
function c(n) {
	let r = n;
	if (!r.searchable || !r._findOpen) return t;
	let c = r.msg;
	return e`<div class="find" part="find" role="search">
    <input
      type="search"
      class="find-input"
      part="find-input"
      aria-label=${c.findPlaceholder}
      .value=${r._query}
      @input=${(e) => a(r, e)}
      @keydown=${(e) => {
		e.key === "Enter" && (e.preventDefault(), e.shiftKey ? r.findPrevious() : r.findNext());
	}}
    />
    ${o(r)}${s(r)}
    <span class="find-count" part="find-count" aria-hidden="true"
      >${i(r)}</span
    >
    <button
      type="button"
      part="button"
      aria-label=${c.findPrevious}
      @click=${() => r.findPrevious()}
    >
      ↑
    </button>
    <button
      type="button"
      part="button"
      aria-label=${c.findNext}
      @click=${() => r.findNext()}
    >
      ↓
    </button>
    <button
      type="button"
      part="button"
      aria-label=${c.findClose}
      @click=${() => r.closeFind()}
    >
      ×
    </button>
  </div>`;
}
export { c as render };
