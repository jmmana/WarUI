import { a as e, o as t } from "./warui-variants.mjs";
// packages/components/dist/components/fab/fab-placement-rules.js
var n = [
	"top-start",
	"top",
	"top-end",
	"start",
	"end",
	"bottom-start",
	"bottom",
	"bottom-end"
], r = ["fixed", "anchored"], i = [
	"edge",
	"corner",
	"none"
], a = [
	"sm",
	"md",
	"lg"
], o = 5e3, s = 0x7fffffff, c = "footer, [role=\"contentinfo\"], [data-war-avoid]", l = 2e3;
function u(e) {
	return t(e, n, void 0);
}
function d(t, n = {
	x: 16,
	y: 16
}) {
	let r = [];
	return typeof t == "number" ? r = [t] : typeof t == "string" && t.trim() !== "" && (r = t.trim().split(/[\s,]+/).map(Number)), r.length === 0 || r.length > 2 || r.some((e) => typeof e != "number" || !Number.isFinite(e)) ? n : {
		x: e(r[0], 0, 512),
		y: e(r[1] ?? r[0], 0, 512)
	};
}
function f(e) {
	let t = e;
	if (typeof e == "string") try {
		t = JSON.parse(e);
	} catch {
		return [];
	}
	return Array.isArray(t) ? t.slice(0, 50).filter((e) => typeof e == "object" && !!e && !Array.isArray(e)) : [];
}
function p(e, n, r) {
	let i = {
		position: e.position,
		offset: d(e.offset),
		size: void 0,
		extended: void 0,
		hidden: !1
	};
	for (let e of n) {
		let n = typeof e.minWidth == "number" ? e.minWidth : -1e400, o = typeof e.maxWidth == "number" ? e.maxWidth : 1e400;
		if (!(r >= n && r <= o)) continue;
		i.position = e.position === "inline" ? void 0 : u(e.position) ?? i.position, e.offset !== void 0 && (i.offset = d(e.offset, i.offset));
		let s = t(e.size, a, void 0);
		s && (i.size = s), typeof e.extended == "boolean" && (i.extended = e.extended), typeof e.hidden == "boolean" && (i.hidden = e.hidden);
	}
	return i;
}
export { o as a, u as c, i, f as l, r as n, l as o, n as r, s, c as t, p as u };
