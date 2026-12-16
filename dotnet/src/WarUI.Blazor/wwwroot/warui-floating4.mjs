import "./warui-lit.mjs";
import { a as e } from "./warui-lit-html.mjs";
import { t } from "./warui-style-map.mjs";
// packages/components/dist/components/splitter/features/floating.js
function n(n, r) {
	let i = n.floats.get(r), a = n.paneName(r), o = n.items[r];
	return e`<div
    class="float"
    part="float"
    role="dialog"
    aria-label=${a}
    data-key=${r}
    style=${t({
		insetInlineStart: `${i.x}px`,
		top: `${i.y}px`
	})}
    @keydown=${(e) => {
		let t = e.shiftKey ? 40 : 10, a = {
			ArrowLeft: [-t, 0],
			ArrowRight: [t, 0],
			ArrowUp: [0, -t],
			ArrowDown: [0, t]
		};
		e.target === e.currentTarget && a[e.key] ? (e.preventDefault(), n.moveFloat(r, i.x + a[e.key][0], i.y + a[e.key][1])) : e.key === "Escape" && n.unfloat(r);
	}}
    tabindex="0"
  >
    <div class="head" part="header" @pointerdown=${(e) => {
		let t = e.currentTarget, a = e.clientX - i.x, o = e.clientY - i.y;
		t.setPointerCapture?.(e.pointerId);
		let s = (e) => n.moveFloat(r, e.clientX - a, e.clientY - o), c = () => {
			t.removeEventListener("pointermove", s), t.removeEventListener("pointerup", c);
		};
		t.addEventListener("pointermove", s), t.addEventListener("pointerup", c);
	}}>
      <strong>${n.isolate(o.data.title ?? a)}</strong>
      <button
        type="button"
        aria-label=${n.text("splitterDockBack", { name: a })}
        @click=${() => n.unfloat(r)}
      >
        ⇲
      </button>
    </div>
    <div class="body" part="body">
      ${o.element ? e`<slot name="pane-${r}"></slot>` : n.isolate(o.data.text ?? "")}
    </div>
  </div>`;
}
function r(e, t) {
	let r = e;
	return t.map((e) => n(r, e));
}
export { r as render };
