// packages/components/dist/components/gauge/gauge-core.js
var e = (e, t, n) => Math.min(Math.max(e, t), n), t = (e, t) => typeof e == "number" && Number.isFinite(e) ? e : t;
function n(e, n) {
	return n.scaleFn ? t(n.scaleFn(e, n.min, n.max), 0) : n.scale === "log" && n.min > 0 && n.max > n.min ? Math.log(Math.max(e, n.min) / n.min) / Math.log(n.max / n.min) : n.max === n.min ? 0 : (e - n.min) / (n.max - n.min);
}
function r(e, t) {
	return t.invertScaleFn ? t.invertScaleFn(e, t.min, t.max) : t.scale === "log" && t.min > 0 && t.max > t.min ? t.min * (t.max / t.min) ** e : t.min + (t.max - t.min) * e;
}
function i(e, t, n) {
	if (!(t > 0)) return e;
	let r = String(t).split(".")[1]?.length ?? 0;
	return Number((n + Math.round((e - n) / t) * t).toFixed(r));
}
function a(t) {
	let { startAngle: a = -135, endAngle: o = 135, step: s = 1 } = t, c = e(t.value ?? t.min, t.min, t.max), l = (n) => {
		let r = e(i(n, s, t.min), t.min, t.max);
		r !== c && (c = r, t.onChange?.(c));
	}, u = (r = c) => a + e(n(r, t), 0, 1) * (o - a), d = (n, i) => {
		let s = Math.atan2(i, n) * 180 / Math.PI + 90, c = (a + o) / 2;
		return s = ((s - c + 180) % 360 + 360) % 360 + c - 180, r(e((s - a) / (o - a), 0, 1), t);
	};
	return {
		get value() {
			return c;
		},
		setValue: l,
		valueToAngle: u,
		pointToValue: d,
		getAriaProps: () => ({
			role: "slider",
			tabindex: "0",
			"aria-valuemin": String(t.min),
			"aria-valuemax": String(t.max),
			"aria-valuenow": String(c)
		}),
		getPointerProps: () => ({ onPointerDown(e) {
			let t = e.currentTarget.getBoundingClientRect();
			l(d(e.clientX - t.left - t.width / 2, e.clientY - t.top - t.height / 2));
		} })
	};
}
export { i as a, r as i, a as n, n as o, t as r, e as t };
