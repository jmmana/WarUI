import "./warui-lit.mjs";
import { a as e, s as t, t as n } from "./warui-lit-html.mjs";
// packages/components/dist/components/diagram/features/find-bar.js
var r = (e) => e;
function i(i, a) {
	let o = r(i);
	if (a === "overlay") {
		if (!o.findIds.length) return n;
		let e = o.findIds[o.findIndex];
		return o.findIds.map((r) => {
			let i = o.model.getNode(r);
			return i ? t`<rect class=${`find-ring${r === e ? " active" : ""}`} x=${i.x - 3} y=${i.y - 3} width=${i.width + 6} height=${i.height + 6} aria-hidden="true"></rect>` : n;
		});
	}
	if (!i.searchEnabled || !o.findOpen) return n;
	let s = o.findIds.length, c = i.searchWrapAround;
	return e`<div class="find-bar" role="search">
    <label class="find-label"
      >${o.extras.t("find.label")}
      <input
        class="find-input"
        type="search"
        .value=${o.findQuery}
        @input=${(e) => o.onFindInput(e)}
        @keydown=${(e) => o.onFindKeyDown(e)}
      />
    </label>
    <span class="find-count" aria-live="polite"
      >${s ? o.extras.t("find.count", {
		index: o.findIndex + 1,
		total: s
	}) : o.findQuery ? o.extras.t("find.count", {
		index: 0,
		total: 0
	}) : ""}</span
    >
    <button
      type="button"
      class="find-prev"
      aria-label=${o.extras.t("find.previous")}
      ?disabled=${!s || !c && o.findIndex <= 0}
      @click=${() => o.findPrevious()}
    >
      &uarr;
    </button>
    <button
      type="button"
      class="find-next"
      aria-label=${o.extras.t("find.next")}
      ?disabled=${!s || !c && o.findIndex >= s - 1}
      @click=${() => o.findNext()}
    >
      &darr;
    </button>
    <button
      type="button"
      class="find-close"
      aria-label=${o.extras.t("find.close")}
      @click=${() => o.closeFind()}
    >
      &times;
    </button>
  </div>`;
}
export { i as render };
