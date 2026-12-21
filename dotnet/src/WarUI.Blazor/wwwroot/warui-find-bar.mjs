import "./warui-lit.mjs";
import { a as e, s as t, t as n } from "./warui-lit-html.mjs";
// packages/components/dist/components/diagram/features/find-bar.js
var r = (e) => e;
function i(e) {
	if (!e.findIds.length) return n;
	let r = e.findIds[e.findIndex];
	return e.findIds.map((i) => {
		let a = e.model.getNode(i);
		return a ? t`<rect class=${`find-ring${i === r ? " active" : ""}`} x=${a.x - 3} y=${a.y - 3} width=${a.width + 6} height=${a.height + 6} aria-hidden="true"></rect>` : n;
	});
}
function a(t, n, r) {
	return e`
    <button
      type="button"
      class="find-prev"
      aria-label=${t.extras.t("find.previous")}
      ?disabled=${!n || !r && t.findIndex <= 0}
      @click=${() => t.findPrevious()}
    >
      &uarr;
    </button>
    <button
      type="button"
      class="find-next"
      aria-label=${t.extras.t("find.next")}
      ?disabled=${!n || !r && t.findIndex >= n - 1}
      @click=${() => t.findNext()}
    >
      &darr;
    </button>
    <button
      type="button"
      class="find-close"
      aria-label=${t.extras.t("find.close")}
      @click=${() => t.closeFind()}
    >
      &times;
    </button>
  </div>
  `;
}
function o(t, n) {
	let r = n.findIds.length, i = t.searchWrapAround;
	return e`<div class="find-bar" role="search">
    <label class="find-label"
      >${n.extras.t("find.label")}
      <input
        class="find-input"
        type="search"
        .value=${n.findQuery}
        @input=${(e) => n.onFindInput(e)}
        @keydown=${(e) => n.handleFindKeyDownEvent(e)}
      />
    </label>
    <span class="find-count" aria-live="polite"
      >${r ? n.extras.t("find.count", {
		index: n.findIndex + 1,
		total: r
	}) : n.findQuery ? n.extras.t("find.count", {
		index: 0,
		total: 0
	}) : ""}</span
    >
    ${a(n, r, i)}
  </div>`;
}
function s(e, t) {
	let a = r(e);
	return t === "overlay" ? i(a) : !e.searchEnabled || !a.findOpen ? n : o(e, a);
}
export { s as render };
