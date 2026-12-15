import { i as e } from "./warui-gauge-core.mjs";
// packages/components/dist/components/gauge/features/interact.js
function t(t, n) {
	let r = t.renderRoot.querySelector("svg").getBoundingClientRect(), i = t.geometry(), a = i.view, o = a.x + (n.clientX - r.left) / r.width * a.width, s = a.y + (n.clientY - r.top) / r.height * a.height;
	return e(i.ratioAt(o, s), t.domain);
}
function n(e, n) {
	if (!e.editable || n.button > 0) return;
	n.preventDefault();
	let r = n.currentTarget;
	try {
		r.setPointerCapture?.(n.pointerId);
	} catch {}
	e.renderRoot.querySelector("[part~=\"base\"]")?.focus(), e.dragStart = e.value, e.commit(t(e, n), "input");
}
function r(e, n) {
	e.dragStart !== void 0 && e.commit(t(e, n), "input");
}
function i(e) {
	if (e.dragStart === void 0) return;
	let t = e.dragStart !== e.value;
	e.dragStart = void 0, t && e.emit("change", { value: e.value });
}
function a(e, t) {
	if (!e.editable) return;
	let n = e.direction === "rtl", { min: r, max: i } = e.domain, a = e.value ?? r, o = {
		ArrowUp: a + e.step,
		ArrowDown: a - e.step,
		ArrowRight: a + (n ? -e.step : e.step),
		ArrowLeft: a - (n ? -e.step : e.step),
		PageUp: a + e.largeStep,
		PageDown: a - e.largeStep,
		Home: r,
		End: i
	}[t.key];
	o !== void 0 && (t.preventDefault(), e.commit(o, "change"));
}
export { n as down, a as key, r as move, i as up };
