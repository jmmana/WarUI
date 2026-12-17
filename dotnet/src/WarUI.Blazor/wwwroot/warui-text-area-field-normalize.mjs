// packages/components/dist/components/text-area/text-area-field-types.js
var e = .8, t = /* @__PURE__ */ new Set([
	"vertical",
	"horizontal",
	"both",
	"none"
]), n = /* @__PURE__ */ new Set([
	"soft",
	"hard",
	"off"
]), r = /* @__PURE__ */ new Set([
	"above",
	"inside",
	"floating"
]), i = {
	grapheme: "grapheme",
	graphemes: "grapheme",
	codepoint: "codepoint",
	codepoints: "codepoint",
	utf16: "utf16",
	chars: "utf16",
	characters: "utf16",
	byte: "byte",
	bytes: "byte"
}, a = /* @__PURE__ */ new Set([
	"input",
	"blur",
	"submit",
	"always"
]), o = new TextEncoder();
// packages/components/dist/components/text-area/text-area-field-normalize.js
function s(e, t) {
	if (typeof e != "number" || !Number.isFinite(e)) return t;
	let n = Math.floor(e);
	return n < 1 ? 1 : n > 200 ? 200 : n;
}
function c(e) {
	if (e === void 0 || typeof e != "number" || !Number.isFinite(e)) return;
	let t = Math.floor(e);
	return t < 1 ? 1 : t > 200 ? 200 : t;
}
function l(e) {
	if (e === void 0 || typeof e != "number" || !Number.isFinite(e)) return;
	let t = Math.floor(e);
	return t >= 0 ? t : void 0;
}
function u(e) {
	if (e === void 0 || typeof e != "number" || !Number.isFinite(e)) return;
	let t = Math.floor(e);
	return t >= 1 ? t : void 0;
}
function d(e) {
	if (e === void 0 || typeof e != "number" || !Number.isFinite(e)) return;
	let t = Math.floor(e);
	if (!(t < 1)) return t > 500 ? 500 : t;
}
function f(e, t) {
	let n = s(e, 3), r = c(t);
	return r === void 0 ? n : Math.max(n, r);
}
function p(e, t) {
	let n = c(t);
	if (n !== void 0) return Math.max(e, n);
}
function m(e) {
	return e && t.has(e) ? e : "vertical";
}
function h(e) {
	return e && n.has(e) ? e : "soft";
}
function g(e) {
	return e ? i[e.trim().toLowerCase()] ?? "grapheme" : "grapheme";
}
function _(e) {
	return e === "flag" ? "flag" : "block";
}
function v(e) {
	return e && a.has(e) ? e : "input";
}
function y(t) {
	return typeof t != "number" || !Number.isFinite(t) ? e : t > 1 && t <= 100 ? t / 100 : t <= 0 || t > 1 ? e : t;
}
function b(e, t) {
	return t ? "floating" : e && r.has(e) ? e : "above";
}
function x(e) {
	let t = e?.trim();
	return !t || t === "sans" ? "var(--war-text-area-font-family, var(--war-font-family, system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', 'PingFang SC', 'Hiragino Sans', 'Yu Gothic', 'Malgun Gothic', sans-serif))" : t === "mono" || t === "monospace" ? "var(--war-font-family-mono, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace)" : t === "serif" ? "var(--war-font-family-serif, Georgia, Cambria, Times New Roman, serif)" : t;
}
function S(e) {
	let t = e?.trim();
	return !t || t === "normal" ? "var(--war-line-height-normal, 1.5)" : t === "tight" ? "var(--war-line-height-tight, 1.25)" : t === "relaxed" ? "var(--war-line-height-relaxed, 1.75)" : t;
}
function C(e) {
	let t = e?.trim();
	return !t || t === "md" ? "var(--war-font-size-md, 1rem)" : t === "sm" ? "var(--war-font-size-sm, 0.875rem)" : t === "lg" ? "var(--war-font-size-lg, 1.125rem)" : t;
}
function w(e, t) {
	return Number.isFinite(e) ? Math.max(0, Math.min(t, Math.floor(e))) : 0;
}
function T(e) {
	return typeof e == "string" ? e : void 0;
}
function E(e) {
	if (!e) return;
	let t = e.trim().match(/^(\d+(?:\.\d+)?)(?:px)?$/i);
	if (!t) return;
	let n = Number(t[1]);
	return Number.isFinite(n) && n >= 0 ? n : void 0;
}
function D(e, t, n) {
	let r = e;
	return t !== void 0 && (r = Math.max(t, r)), n !== void 0 && (r = Math.min(n, r)), r;
}
export { f as _, E as a, e as b, D as c, b as d, S as f, v as g, l as h, T as i, x as l, p as m, m as n, d as o, _ as p, u as r, g as s, w as t, C as u, y as v, o as x, h as y };
