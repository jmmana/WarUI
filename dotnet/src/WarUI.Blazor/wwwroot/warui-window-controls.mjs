import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
// packages/components/dist/components/modal/features/window-controls.js
var r = (e) => e, i = e`
  header[data-drag] {
    cursor: move;
    touch-action: none;
    user-select: none;
  }
  .resize {
    position: absolute;
    inset-block-end: 0;
    inset-inline-end: 0;
    cursor: nwse-resize;
    touch-action: none;
    border: 0;
  }
  dialog[data-minimized] {
    --war-modal-width: 18rem;
    height: auto;
    margin: auto auto var(--_gap) var(--_gap);
  }
  dialog[data-minimized] :is(.hero, .body, footer, .resize) {
    display: none;
  }
`;
function a(e, t, n) {
	let r = t.target;
	if (t.button > 0 || r.closest("button:not(.resize)")) return;
	let i = e.ownerDocument, { clientX: a, clientY: o } = t, s = (e) => {
		n(e.clientX - a, e.clientY - o), {clientX: a, clientY: o} = e;
	}, c = () => {
		i.removeEventListener("pointermove", s), i.removeEventListener("pointerup", c);
	};
	i.addEventListener("pointermove", s), i.addEventListener("pointerup", c);
}
function o(e, t) {
	let n = {
		ArrowLeft: [-16, 0],
		ArrowRight: [16, 0],
		ArrowUp: [0, -16],
		ArrowDown: [0, 16]
	}[e.key];
	n && (e.preventDefault(), t(...n));
}
function s(e) {
	let t = r(e), n = t.store("size");
	if (!n) return;
	let [i, a] = n.split("x").map(Number);
	i && a && (t.box = {
		width: i,
		height: a
	}, t.requestUpdate());
}
function c(e, n, i) {
	let a = r(e), o = e.view === n, s = o ? "restore" : n === "minimized" ? "minimize" : "maximize";
	return t`<button
    part=${n === "minimized" ? "minimize" : "maximize"}
    type="button"
    aria-label=${a.text(s)}
    @click=${() => {
		e.view = o ? "normal" : n;
	}}
  >
    <span aria-hidden="true">${o ? "❐" : i}</span>
  </button>`;
}
function l(e, i, s) {
	let l = r(e);
	if (i === "header") {
		let r = e.movable && e.view !== "maximized";
		return t`${r ? t`<button
            part="move"
            type="button"
            aria-label=${l.text("move")}
            @keydown=${(e) => o(e, (e, t) => l.moveBy(e, t))}
            @dblclick=${() => l.resetPosition()}
          >
            <span aria-hidden="true">✥</span>
          </button>` : n}${e.minimizable ? c(e, "minimized", "▁") : n}${e.maximizable ? c(e, "maximized", "□") : n}`;
	}
	return !e.resizable || s ? n : t`<button
    class="resize"
    part="resize"
    type="button"
    aria-label=${l.text("resize")}
    @pointerdown=${(t) => a(e, t, (e, t) => l.resizeBy(e, t))}
    @keydown=${(e) => o(e, (e, t) => l.resizeBy(e, t))}
  >
    <span aria-hidden="true">◢</span>
  </button>`;
}
export { o as arrows, a as drag, l as render, s as restoreSize, i as styles };
