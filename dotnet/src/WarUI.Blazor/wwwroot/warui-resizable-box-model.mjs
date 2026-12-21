// packages/components/dist/components/resizable-box/resizable-box-model.js
function e(e, t) {
	if (e == null || e === "") return;
	if (typeof e == "number") return Number.isFinite(e) ? e : void 0;
	let n = /^\s*(-?\d*\.?\d+)\s*([a-z%]*)\s*$/i.exec(e);
	if (!n) return;
	let r = Number(n[1]);
	switch ((n[2] ?? "").toLowerCase()) {
		case "":
		case "px": return r;
		case "rem": return r * t.rem;
		case "em": return r * t.em;
		case "%": return r / 100 * t.parent;
		case "vw": return r / 100 * t.viewportWidth;
		case "vh":
		case "svh":
		case "dvh": return r / 100 * t.viewportHeight;
		case "vmin": return r / 100 * Math.min(t.viewportWidth, t.viewportHeight);
		case "vmax": return r / 100 * Math.max(t.viewportWidth, t.viewportHeight);
		default: return;
	}
}
function t(e) {
	if (typeof e == "number") return e > 0 ? e : 0;
	if (!e) return 0;
	let [t, n] = e.split(/[/:]/).map(Number);
	return !t || !Number.isFinite(t) ? 0 : n && Number.isFinite(n) ? t / n : t;
}
function n(e, t, n) {
	return Math.min(Math.max(e, t), Math.max(t, n));
}
function r(e, t, n, r) {
	let i = e;
	t > 0 && (i = Math.round(i / t) * t);
	let a = 1e400;
	for (let t of n) {
		let n = Math.abs(t - e);
		n <= r && n < a && (a = n, i = t);
	}
	return i;
}
function i(e, t, i, a = "both") {
	let o = r(e, i.stepSize, i.snapPoints, i.snapThreshold), s = r(t, i.stepSize, i.snapPoints, i.snapThreshold);
	if (i.ratio > 0) {
		let e = Math.max(i.minWidth, i.minHeight * i.ratio), t = Math.min(i.maxWidth, i.maxHeight * i.ratio);
		return a === "height" && (o = s * i.ratio), o = n(o, e, Math.max(e, t)), s = o / i.ratio, {
			width: o,
			height: s
		};
	}
	return {
		width: n(o, i.minWidth, i.maxWidth),
		height: n(s, i.minHeight, i.maxHeight)
	};
}
var a = [
	"n",
	"s",
	"e",
	"w",
	"ne",
	"nw",
	"se",
	"sw"
];
function o(e, t) {
	let n = Array.isArray(e) ? e : String(e ?? "").toLowerCase().split(/[\s,]+/), r = [];
	for (let e of n) e === "all" ? r = [...a] : e === "none" ? r = [] : e && r.push(e);
	return [...new Set(r)].filter((e) => a.includes(e)).filter((e) => t === "horizontal" ? e === "e" || e === "w" : t !== "vertical" || e === "n" || e === "s");
}
export { t as a, o as i, i as n, e as r, n as t };
