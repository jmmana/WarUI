import { t as e } from "./warui-progress-util.mjs";
// packages/components/dist/components/progress-bar/features/interaction.js
function t(e, t, n = !1) {
	let r = e;
	if (e.disabled) return;
	let { min: i, max: a } = r.range, o = Math.min(a, Math.max(i, t));
	e.rangeStart !== null && e.rangeEnd !== null ? (n ? e.rangeStart = Math.min(o, e.rangeEnd) : e.rangeEnd = Math.max(o, e.rangeStart), r.notify("war-range-change", {
		start: e.rangeStart,
		end: e.rangeEnd
	})) : (e.value = o, r.notify("war-seek", { value: o }));
}
function n(n, r) {
	if (!n.interactive || n.disabled) return;
	let i = n, { min: a, max: o } = i.range, s = n.rangeStart !== null && n.rangeEnd !== null, c = s && r.shiftKey, l = s ? (c ? n.rangeStart : n.rangeEnd) ?? a : i.range.now, u = i.localize.direction === "rtl" ? -1 : 1, d = e(n.step, 1) || 1, f = Math.max(d, (o - a) / 10), p = {
		ArrowRight: l + d * u,
		ArrowLeft: l - d * u,
		ArrowUp: l + d,
		ArrowDown: l - d,
		PageUp: l + f,
		PageDown: l - f,
		Home: a,
		End: o
	}[r.key];
	p !== void 0 && (r.preventDefault(), t(n, p, c));
}
function r(n, r) {
	if (!n.interactive || n.disabled) return;
	let i = n, a = r.currentTarget.getBoundingClientRect();
	if (!a.width || !a.height) return;
	let o = n.orientation === "vertical" ? (a.bottom - r.clientY) / a.height : (r.clientX - a.left) / a.width;
	i.localize.direction === "rtl" && n.orientation !== "vertical" && (o = 1 - o);
	let { min: s, max: c } = i.range, l = e(n.step, 1) || 1, u = s + Math.round(o * (c - s) / l) * l;
	t(n, u, n.rangeStart !== null && n.rangeEnd !== null && Math.abs(u - n.rangeStart) < Math.abs(u - n.rangeEnd));
}
export { n as keydown, r as pointer };
