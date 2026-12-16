import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { n, r, t as i } from "./warui-button-icons.mjs";
// packages/components/dist/functions/icon/render-svg-path.js
function a(t, n = !1) {
	return e`<svg
    part="intent-icon"
    ?data-directional=${n}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path d=${t}></path>
  </svg>`;
}
// packages/components/dist/functions/icon/render-button-start-graphic.js
function o(o, s, c) {
	let l = typeof o == "string" ? o.trim() : "";
	if (l) {
		let t = r.get(l), i = n.has(l);
		return t ? a(t, i) : e`<span part="intent-icon" aria-hidden="true">${l}</span>`;
	}
	if (!s) return t;
	let u = Object.hasOwn(i, c) ? i[c] : void 0;
	return u ? a(u) : t;
}
// packages/components/dist/functions/dom/has-slotted-child.js
function s(e, t) {
	for (let n of e.children) if (n.getAttribute("slot") === t) return !0;
	return !1;
}
export { o as n, s as t };
