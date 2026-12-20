import "./warui-lit.mjs";
import { a as e } from "./warui-lit-html.mjs";
import { t } from "./warui-style-map.mjs";
// packages/components/dist/components/splitter/features/floating.js
function n(e, t, n) {
	return (r) => {
		let i = r.currentTarget, a = r.clientX - n.x, o = r.clientY - n.y;
		i.setPointerCapture?.(r.pointerId);
		let s = (n) => e.moveFloat(t, n.clientX - a, n.clientY - o), c = () => {
			i.removeEventListener("pointermove", s), i.removeEventListener("pointerup", c);
		};
		i.addEventListener("pointermove", s), i.addEventListener("pointerup", c);
	};
}
function r(e, t, n, r) {
	let i = r.shiftKey ? 40 : 10, a = {
		ArrowLeft: [-i, 0],
		ArrowRight: [i, 0],
		ArrowUp: [0, -i],
		ArrowDown: [0, i]
	};
	r.target === r.currentTarget && a[r.key] ? (r.preventDefault(), e.moveFloat(t, n.x + a[r.key][0], n.y + a[r.key][1])) : r.key === "Escape" && e.unfloat(t);
}
function i(i, a) {
	let o = i.floats.get(a), s = i.paneName(a), c = i.items[a], l = n(i, a, o);
	return e`<div
    class="float"
    part="float"
    role="dialog"
    aria-label=${s}
    data-key=${a}
    style=${t({
		insetInlineStart: `${o.x}px`,
		top: `${o.y}px`
	})}
    @keydown=${(e) => r(i, a, o, e)}
    tabindex="0"
  >
    <div class="head" part="header" @pointerdown=${l}>
      <strong>${i.isolate(c.data.title ?? s)}</strong>
      <button
        type="button"
        aria-label=${i.text("splitterDockBack", { name: s })}
        @click=${() => i.unfloat(a)}
      >
        ⇲
      </button>
    </div>
    <div class="body" part="body">
      ${c.element ? e`<slot name="pane-${a}"></slot>` : i.isolate(c.data.text ?? "")}
    </div>
  </div>`;
}
function a(e, t) {
	let n = e;
	return t.map((e) => i(n, e));
}
export { a as render };
