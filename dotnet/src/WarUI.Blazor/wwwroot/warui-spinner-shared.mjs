import { a as e } from "./warui-variants.mjs";
// packages/components/dist/components/spinner/spinner-shared.js
var t = [
	1,
	-.75,
	.5
];
function n(t, n, r, i) {
	return Math.round(e(t, n, r, i));
}
function r(t, n, r) {
	let i = Number.isFinite(n) ? n : 0, a = Number.isFinite(r) ? r : 100;
	return a <= i ? 0 : (e(t, i, a, i) - i) / (a - i);
}
function i(e, t, n) {
	let r = typeof e == "string" ? e.split(",").map((e) => e.trim() === "" ? NaN : Number(e)) : Array.isArray(e) ? e : [];
	return Array.from({ length: t }, (e, t) => {
		let i = r[t], a = typeof i == "number" ? i : Number(i);
		return i !== void 0 && Number.isFinite(a) ? a : n[t] ?? 0;
	});
}
function a(e, t, n, i, a) {
	let o = (e) => a ? a.number(e) : String(Number(e.toFixed(2))), s = r(t, n, i), c = Math.round(s * 100);
	return e === "value" ? o(t) : e.includes("{") ? e.replaceAll("{value}", o(t)).replaceAll("{percent}", a ? a.number(c) : String(c)).replaceAll("{min}", o(n)).replaceAll("{max}", o(i)) : a ? a.percent(s) : `${c}%`;
}
var o = /^(\d+(?:\.\d+)?|\.\d+)(px|em|rem|ex|ch|vw|vh|vmin|vmax|%)?$/i;
function s(e) {
	if (typeof e == "number") return Number.isFinite(e) && e >= 0 ? `${e}px` : void 0;
	if (typeof e != "string") return;
	let t = o.exec(e.trim());
	if (t) return `${t[1]}${(t[2] ?? "px").toLowerCase()}`;
}
var c = (e) => `${e}ms`, l = [
	"var(--war-color-primary)",
	"var(--war-color-success)",
	"var(--war-color-warning)"
];
function u(e) {
	return typeof e == "number" && Number.isFinite(e) ? (e % 360 + 360) % 360 : 0;
}
function d(e) {
	let t = typeof e == "string" ? e.trim().toLowerCase() : "";
	return t === "ccw" || t === "counter-clockwise" ? "ccw" : "cw";
}
function f(e) {
	let t = [], n = 0, r = 0;
	for (let i = 0; i < e.length; i += 1) {
		let a = e[i];
		a === "(" ? n += 1 : a === ")" && n > 0 ? --n : n === 0 && (a === "," || a === "|") && (t.push(e.slice(r, i)), r = i + 1);
	}
	return t.push(e.slice(r)), t;
}
function p(e, t, n = l) {
	let r = (Array.isArray(e) ? e.filter((e) => typeof e == "string") : typeof e == "string" ? f(e) : []).map((e) => e.trim()).filter((e) => e !== "" && t(e));
	return r.length > 0 ? r : [...n];
}
function m(e) {
	let t = [];
	if (Array.isArray(e)) t = e;
	else if (typeof e == "string") {
		let n = e.trim();
		if (n.startsWith("[")) try {
			let e = JSON.parse(n);
			t = Array.isArray(e) ? e : n.split("|");
		} catch {
			t = n.split("|");
		}
		else n !== "" && (t = n.split("|"));
	}
	return t.filter((e) => typeof e == "string").map((e) => e.trim()).filter((e) => e !== "");
}
var h = /* @__PURE__ */ new Map();
function g(e, t, n = Date.now()) {
	let r = h.get(t);
	return r || (r = {
		startedAt: n,
		members: /* @__PURE__ */ new Set()
	}, h.set(t, r)), r.members.add(e), Math.max(0, n - r.startedAt);
}
function _(e, t) {
	if (!t) return;
	let n = h.get(t);
	n && (n.members.delete(e), n.members.size === 0 && h.delete(t));
}
export { g as a, u as c, s as d, m as f, r as i, d as l, n, _ as o, i as p, a as r, c as s, t, p as u };
