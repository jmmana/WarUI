import { r as e } from "./warui-lit.mjs";
// packages/components/dist/components/window/features/drop.js
var t = null, n = e`
  :host([data-drop-over]) .body {
    outline: 2px dashed var(--war-color-focus-ring);
    outline-offset: -4px;
  }
`;
function r(e) {
	t = e.currentTarget;
}
function i(e, t) {
	e.dropTarget && (t.preventDefault(), e.setAttribute("data-drop-over", ""));
}
function a(e, t) {
	e.contains(t.relatedTarget) || e.removeAttribute("data-drop-over");
}
function o(e, n) {
	e.dropTarget && (n.preventDefault(), e.removeAttribute("data-drop-over"), e.emit("drop", {
		data: n.dataTransfer?.getData("text/plain") ?? "",
		source: t,
		originalEvent: n
	}), t = null);
}
export { a as onDragLeave, i as onDragOver, r as onDragStart, o as onDrop, n as styles };
