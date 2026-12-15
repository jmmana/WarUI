import { a as e } from "./warui-variants.mjs";
import { a as t } from "./warui-divider-contexts.mjs";
// packages/components/dist/components/divider/features/resize.js
function n(e, n) {
	if (!e.resizable || n.target !== e) return;
	let r = t(n.key, e.resolvedValue, e.limits, e.resolvedOrientation === "vertical", e.resolvedDirection === "rtl");
	r !== void 0 && (n.preventDefault(), e.setValue(r));
}
function r(e, t) {
	if (!e.resizable || (t.button ?? 0) !== 0) return;
	let n = e.resolvedOrientation === "vertical", r = e.parentElement?.getBoundingClientRect(), i = (n ? r?.width : r?.height) ?? 0;
	i > 0 && (t.preventDefault(), e.setPointerCapture?.(t.pointerId), e.drag = {
		pointer: t.pointerId,
		start: n ? t.clientX : t.clientY,
		origin: e.resolvedValue,
		size: i
	}, e.emit("resize-start", { value: e.resolvedValue }));
}
function i(t, n) {
	let r = t.drag;
	if (!r || n.pointerId !== r.pointer) return;
	let i = t.resolvedOrientation === "vertical", { min: a, max: o } = t.limits, s = (i ? n.clientX : n.clientY) - r.start;
	i && t.resolvedDirection === "rtl" && (s = -s), t.setValue(e(r.origin + s / r.size * (o - a), a, o));
}
function a(e, t) {
	let n = e.drag;
	n && t.pointerId === n.pointer && (e.drag = void 0, e.releasePointerCapture?.(t.pointerId), e.emit("resize-end", { value: e.resolvedValue }));
}
export { r as onDown, a as onEnd, n as onKey, i as onMove };
