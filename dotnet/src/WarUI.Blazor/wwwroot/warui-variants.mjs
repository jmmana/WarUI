import { d as e } from "./warui-lit.mjs";
// packages/components/dist/base/variants.js
var t = [
	"primary",
	"neutral",
	"success",
	"warning",
	"danger",
	"info"
], n = [
	"filled",
	"outlined",
	"soft"
], r = [
	"xs",
	"sm",
	"md",
	"lg",
	"xl"
], i = [
	"circle",
	"rounded",
	"square",
	"pill"
];
function a(e, t, n) {
	return typeof e == "string" && t.includes(e) ? e : n;
}
function o(e, t, n, r) {
	let i = Math.min(t, n), a = Math.max(t, n), o = (e) => typeof e == "number" && Number.isFinite(e), s = o(e) ? e : o(r) ? r : i;
	return Math.min(a, Math.max(i, s));
}
var s = /^[a-z][a-z0-9-]*$/;
function c(r, i) {
	if (typeof r != "string" || !s.test(r)) throw TypeError(`Invalid tone style prefix: ${String(r)}`);
	let a = `--war-${r}-fill`, o = `--war-${r}-text`, c = `--war-${r}-stroke`, l = (e) => i ? `var(--war-color-${e}, ${i(e)})` : `var(--war-color-${e})`, u = (e, t, n, r) => `${e} { ${a}: ${t}; ${o}: ${n}; ${c}: ${r}; }`, d = (e, t) => t === "outlined" ? [
		l("surface"),
		l(e),
		l(e)
	] : t === "soft" ? [
		l(`${e}-container`),
		l(`on-${e}-container`),
		l(`${e}-container`)
	] : [
		l(e),
		l(`on-${e}`),
		l(e)
	], f = [];
	for (let e of ["outlined", "soft"]) {
		let [t, n, r] = d("primary", e);
		f.push(u(`:host([appearance='${e}'])`, t, n, r));
	}
	for (let e of t) {
		let [t, n, r] = d(e, "filled");
		f.push(u(`:host([tone='${e}'])`, t, n, r));
	}
	for (let e of t) for (let t of n) {
		let [n, r, i] = d(e, t);
		f.push(u(`:host([tone='${e}'][appearance='${t}'])`, n, r, i));
	}
	return e(f.join("\n"));
}
export { o as a, t as i, i as n, a as o, r, c as s, n as t };
