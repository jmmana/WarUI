import { n as e } from "./warui-slider-preview-zoom.mjs";
// packages/components/dist/components/slider/slider-volume-chapters.js
function t(e, t = "perceptual") {
	let n = Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : 0;
	return n <= 0 ? 0 : n >= 1 ? 1 : t === "linear" ? n : t === "logarithmic" ? Math.min(1, Math.max(0, 10 ** ((n - 1) * 2))) : Math.min(1, Math.max(0, n * n));
}
function n(e, t = "perceptual") {
	let n = Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : 0;
	return n <= 0 ? 0 : n >= 1 ? 1 : t === "linear" ? n : t === "logarithmic" ? Math.min(1, Math.max(0, 1 + Math.log10(n) / 2)) : Math.min(1, Math.max(0, Math.sqrt(n)));
}
var r = {
	fromAttribute(e) {
		if (e === null) return null;
		let t = e.trim();
		if (!t) return null;
		if (t.startsWith("[")) try {
			let e = JSON.parse(t);
			return Array.isArray(e) ? e : null;
		} catch {
			return null;
		}
		let n = Number(t);
		return Number.isFinite(n) ? n : null;
	},
	toAttribute(e) {
		return typeof e == "number" && Number.isFinite(e) ? String(e) : Array.isArray(e) ? JSON.stringify(e) : null;
	}
};
function i(e, t, n) {
	if (e == null || n <= t) return [];
	if (typeof e == "number") {
		if (!Number.isFinite(e)) return [];
		let r = Math.min(n, Math.max(t, e));
		return r > t ? [{
			start: t,
			end: r
		}] : [];
	}
	if (!Array.isArray(e)) return [];
	let r = e, i = [];
	for (let e of r) {
		if (!e || typeof e != "object") continue;
		let r = e, a = Number(r.start), o = Number(r.end);
		if (!Number.isFinite(a) || !Number.isFinite(o)) continue;
		let s = Math.min(n, Math.max(t, a)), c = Math.min(n, Math.max(t, o));
		c > s && i.push({
			start: s,
			end: c
		});
	}
	return i;
}
function a(e, t, n) {
	if (!Array.isArray(e) || n < t) return [];
	let r = e, i = [];
	for (let e of r) {
		if (!e || typeof e != "object") continue;
		let r = e, a = Number(r.time);
		if (!Number.isFinite(a)) continue;
		let o = Math.min(n, Math.max(t, a));
		i.push({
			time: o,
			label: typeof r.label == "string" ? r.label : "",
			thumbnail: typeof r.thumbnail == "string" ? r.thumbnail : void 0
		});
	}
	return i.sort((e, t) => e.time - t.time);
}
function o(e, t) {
	if (!Number.isFinite(e) || t.length === 0) return null;
	let n = null;
	for (let r of t) if (e >= r.time - 1e-6) n = r;
	else break;
	return n;
}
function s(e) {
	if (!Number.isFinite(e) || e < 0) return "0:00";
	let t = Math.floor(e), n = Math.floor(t / 3600), r = Math.floor(t % 3600 / 60), i = t % 60;
	return n > 0 ? `${n}:${String(r).padStart(2, "0")}:${String(i).padStart(2, "0")}` : `${r}:${String(i).padStart(2, "0")}`;
}
// packages/components/dist/components/slider/slider-feature-configs.js
var c = {
	fromAttribute(e) {
		if (e === null) return !1;
		let t = e.trim().toLowerCase();
		return t === "" || t === "true";
	},
	toAttribute(e) {
		return e === !0 ? "" : null;
	}
};
function l(e) {
	return !Number.isFinite(e) || e <= 0 ? "0:00" : s(Math.ceil(e / 1e3));
}
var u = {
	fromAttribute: (t) => e(t),
	toAttribute: (e) => e ? "" : null
}, d = [
	"😠",
	"🙁",
	"😐",
	"🙂",
	"😄"
], f = {
	fromAttribute: (t) => e(t),
	toAttribute: (e) => e ? "" : null
}, p = [
	{
		label: "0.25x",
		value: .25
	},
	{
		label: "0.5x",
		value: .5
	},
	{
		label: "1x",
		value: 1
	},
	{
		label: "1.5x",
		value: 1.5
	},
	{
		label: "2x",
		value: 2
	}
], m = {
	fromAttribute: (t) => e(t),
	toAttribute: (e) => e ? "" : null
};
function h(e, t) {
	return !Number.isFinite(e) || e <= 0 ? t : `${Number(e.toFixed(2))}x`;
}
export { l as a, m as c, s as d, i as f, n as h, c as i, r as l, t as m, p as n, h as o, a as p, u as r, f as s, d as t, o as u };
