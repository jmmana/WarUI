// packages/components/dist/components/radar-chart/radar-math.js
var e = (e) => Math.round(e * 100) / 100;
function t(t, n, r, i) {
	let a = i * Math.PI / 180;
	return [e(t + r * Math.sin(a)), e(n - r * Math.cos(a))];
}
function n(e, t, n, r = "linear", i = !1) {
	let a = r === "log" ? (e) => Math.log10(Math.max(e, t > 0 ? t : 1)) : r === "sqrt" ? (e) => Math.sqrt(Math.max(0, e)) : (e) => e, o = a(n) - a(t), s = o ? (a(e) - a(t)) / o : 0, c = Math.min(1, Math.max(0, s));
	return i ? 1 - c : c;
}
function r(t) {
	let n = t.length;
	if (n < 3) return "";
	let r = (e) => t[(e + n) % n], i = `M${r(0).join(" ")}`;
	for (let t = 0; t < n; t++) {
		let [n, a, o, s] = [
			r(t - 1),
			r(t),
			r(t + 1),
			r(t + 2)
		];
		i += `C${e(a[0] + (o[0] - n[0]) / 6)} ${e(a[1] + (o[1] - n[1]) / 6)} ${e(o[0] - (s[0] - a[0]) / 6)} ${e(o[1] - (s[1] - a[1]) / 6)} ${o.join(" ")}`;
	}
	return `${i}Z`;
}
function i(e) {
	let t = e.length;
	return t < 3 ? 0 : e.reduce((n, r, i) => n + r * e[(i + 1) % t], 0) / t;
}
var a = (e, t) => Math.abs(e.x - t.x) * 2 < e.width + t.width && Math.abs(e.y - t.y) * 2 < e.height + t.height;
function o(e, t = 3) {
	let n = e.map((e, t) => ({
		label: e,
		index: t
	})).sort((e, t) => t.label.priority - e.label.priority || e.index - t.index), r = [], i = /* @__PURE__ */ new Map();
	for (let { label: e } of n) {
		let n;
		for (let i = 0; i <= t && !n; i++) for (let t of i === 0 ? [0] : [1, -1]) {
			let o = {
				...e,
				y: e.y + t * i * e.height
			};
			if (!r.some((e) => a(o, e))) {
				n = o;
				break;
			}
		}
		n && r.push(n), i.set(e.id, {
			id: e.id,
			x: n?.x ?? e.x,
			y: n?.y ?? e.y,
			hidden: !n
		});
	}
	return e.map((e) => i.get(e.id));
}
function s(e, t, n, r, i = [1, 8]) {
	let a = Math.min(i[1], Math.max(i[0], e)), o = (e) => e * (a - 1) / 2, s = (e, t) => Math.min(o(t), Math.max(-o(t), e));
	return {
		zoom: a,
		pan: [s(t[0], n), s(t[1], r)]
	};
}
export { n as a, i, o as n, r as o, t as r, s as t };
