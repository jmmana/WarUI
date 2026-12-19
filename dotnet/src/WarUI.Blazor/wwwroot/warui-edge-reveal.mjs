import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
// packages/components/dist/components/bottom-sheet/features/edge-reveal.js
var r = (e) => e, i = e`
  .edge {
    position: fixed;
    inset-inline: 0;
    bottom: 0;
    touch-action: none;
    cursor: n-resize;
    background: color-mix(in srgb, currentColor 8%, transparent);
  }
  :host([contained]) .edge {
    position: absolute;
  }
`;
function a(e, t) {
	let n = r(e);
	t.button !== 0 || n.edge || (t.currentTarget.setPointerCapture?.(t.pointerId), n.edge = {
		pointer: t.pointerId,
		y: t.clientY,
		travel: 0
	});
}
function o(e, t) {
	let n = r(e);
	n.edge?.pointer === t.pointerId && (n.edge.travel = Math.max(0, n.edge.y - t.clientY), t.currentTarget.style.height = `${e.edgeSize + n.edge.travel}px`);
}
function s(e, t) {
	let n = r(e);
	if (n.edge?.pointer !== t.pointerId) return;
	let { travel: i } = n.edge;
	n.edge = null, t.currentTarget.style.height = `${e.edgeSize}px`, t.type === "pointerup" && i >= e.edgeSize * 2 && n.handleValue(!0, "drag", "user");
}
function c(e) {
	let i = r(e);
	return !e.edgeReveal || i.phase !== "closed" ? n : t`<div
    class="edge"
    part="edge"
    data-edge
    aria-hidden="true"
    @pointerdown=${(t) => a(e, t)}
    @pointermove=${(t) => o(e, t)}
    @pointerup=${(t) => s(e, t)}
    @pointercancel=${(t) => s(e, t)}
  ></div>`;
}
export { c as render, i as styles };
