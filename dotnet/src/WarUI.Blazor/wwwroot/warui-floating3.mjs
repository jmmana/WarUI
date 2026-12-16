import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-style-map.mjs";
import { i as r, t as i } from "./warui-floating.mjs";
// packages/components/dist/components/dock-manager/features/floating.js
function a(e, t, n) {
	if (t.target.closest("button")) return;
	let a = t.currentTarget;
	a.setPointerCapture?.(t.pointerId);
	let o = {
		x: t.clientX,
		y: t.clientY
	}, s = r(e.current).find((e) => e.id === n);
	if (!s || !e.current) return;
	let c = { ...s.bounds };
	e.adopt(i(e.current, n), "float");
	let l = (t) => {
		e.edit((e) => {
			let i = r(e).find((e) => e.id === n);
			return i && (i.bounds.x = c.x + (t.clientX - o.x), i.bounds.y = c.y + (t.clientY - o.y)), e;
		});
	}, u = () => {
		a.removeEventListener("pointermove", l), a.removeEventListener("pointerup", u);
	};
	a.addEventListener("pointermove", l), a.addEventListener("pointerup", u);
}
function o(i) {
	let o = i;
	if (!o.current) return t;
	let s = r(o.current);
	return s.length === 0 ? t : e`<div class="floats">
    ${s.map((t) => {
		let r = t.root.panes?.[0], i = String(r?.title ?? t.id);
		return e`<div
        class="float"
        part="floating"
        role="group"
        aria-label=${o.text("dockManagerFloating", { name: i })}
        style=${n({
			insetInlineStart: `${t.bounds.x}px`,
			insetBlockStart: `${t.bounds.y}px`,
			inlineSize: `${t.bounds.width}px`,
			blockSize: `${t.bounds.height}px`,
			zIndex: String(t.zIndex)
		})}
      >
        <div
          class="float-head"
          @pointerdown=${(e) => a(o, e, t.id)}
          @dblclick=${() => o.redock(r)}
        >
          <span class="title">${i}</span>
          <button
            type="button"
            class="tool"
            aria-label=${o.text("dockManagerFloatClose", { name: i })}
            @click=${() => r && o.closePane(r.id)}
          >
            ×
          </button>
        </div>
        <div class="float-body">${o.renderGroup(t.root, !0)}</div>
      </div>`;
	})}
  </div>`;
}
export { o as render };
