// ../gemini-lote3/packages/core/dist/diagram/shape-helpers.js
var e = (e) => Math.round(e * 1e3) / 1e3;
function t(t) {
	return `${t.map(([t, n], r) => `${r ? "L" : "M"}${e(t)} ${e(n)}`).join("")}Z`;
}
function n(t, n, r, i, a = !1) {
	let o = +!a, s = `A${e(r)} ${e(i)} 0 1 ${o} `;
	return `M${e(t - r)} ${e(n)}${s}${e(t + r)} ${e(n)}${s}${e(t - r)} ${e(n)}Z`;
}
function r(t, n, r = [
	0,
	0,
	0,
	0
]) {
	let [i, a, o, s] = r, c = (t, n, r) => t > 0 ? `A${e(t)} ${e(t)} 0 0 1 ${e(n)} ${e(r)}` : "";
	return `M${e(i)} 0L${e(t - a)} 0${c(a, t, a)}L${e(t)} ${e(n - o)}${c(o, t - o, n)}L${e(s)} ${e(n)}${c(s, 0, n - s)}L0 ${e(i)}${c(i, i, 0)}Z`;
}
function i(e, t, n, r = () => 1) {
	return Array.from({ length: n }, (i, a) => {
		let o = -Math.PI / 2 + a * 2 * Math.PI / n, s = r(a);
		return [e / 2 + e / 2 * s * Math.cos(o), t / 2 + t / 2 * s * Math.sin(o)];
	});
}
function a(e, t, n) {
	let r = n.x - t.x, i = n.y - t.y;
	if (r === 0 && i === 0) return null;
	let a = -1;
	for (let n = 0; n < e.length; n += 1) {
		let o = e[n], s = e[(n + 1) % e.length], c = s.x - o.x, l = s.y - o.y, u = r * l - i * c;
		if (Math.abs(u) < 1e-12) continue;
		let d = ((o.x - t.x) * l - (o.y - t.y) * c) / u, f = ((o.x - t.x) * i - (o.y - t.y) * r) / u;
		d > 0 && f >= -1e-9 && f <= 1 + 1e-9 && d > a && (a = d);
	}
	return a < 0 ? null : {
		x: t.x + r * a,
		y: t.y + i * a
	};
}
export { t as a, e as i, i as n, r as o, a as r, n as t };
