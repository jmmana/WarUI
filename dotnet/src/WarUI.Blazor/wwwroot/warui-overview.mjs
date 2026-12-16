import "./warui-lit.mjs";
import { a as e } from "./warui-lit-html.mjs";
// packages/components/dist/components/timeline/features/overview.js
function t(t, n) {
	let [r, i] = t.extent(n), a = (e) => (e - r) / (i - r) * 100, o = t.scroller, s = t.orientation === "horizontal", c = (s ? o?.scrollWidth : o?.scrollHeight) || 1, l = (s ? Math.abs(o?.scrollLeft ?? 0) : o?.scrollTop ?? 0) / c, u = ((s ? o?.clientWidth : o?.clientHeight) || c) / c;
	return e`<div
    part="overview"
    aria-hidden="true"
    @click=${(e) => {
		let n = e.currentTarget.getBoundingClientRect();
		t.scrollToDate(r + (e.clientX - n.left) / n.width * (i - r));
	}}
  >
    ${n.slice(0, 500).map((t) => e`<span data-css="inset-inline-start:${a(t.start)}%;inline-size:${a(t.end ?? t.start) - a(t.start)}%"></span>`)}
    <div
      part="lens"
      data-css="inset-inline-start:${l * 100}%;inline-size:${Math.min(1, u) * 100}%"
    ></div>
  </div>`;
}
export { t as render };
