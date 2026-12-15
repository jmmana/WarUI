import "./warui-lit.mjs";
import { t as e } from "./warui-lit-html.mjs";
import { n as t } from "./warui-dev-warn.mjs";
// packages/components/dist/base/features.js
var n = (e) => e.constructor, r = /* @__PURE__ */ new WeakMap(), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new WeakMap(), o = /* @__PURE__ */ new Set(), s = (e) => Object.entries(n(e).features ?? {}), c = (e) => s(e).map(([, e]) => e), l = (e) => Array.isArray(e), u = (e) => l(e.props) ? e.props : Object.keys(e.props);
function d(e) {
	for (let t of c(e)) {
		if (r.has(t) || i.has(t) || l(t.props)) continue;
		let n = a.get(e);
		n || a.set(e, n = /* @__PURE__ */ new Map());
		for (let e of Object.keys(t.props)) n.has(e) || n.set(e, !1);
	}
}
function f(e, t, n) {
	if (typeof t != "string") return;
	let r = a.get(e);
	r || a.set(e, r = /* @__PURE__ */ new Map());
	let i = n !== void 0 && !Object.is(n, e[t]);
	r.set(t, i || r.get(t) === !0);
}
var p = (e) => e?.constructor === Object && !Object.keys(e).length;
function m(e, t) {
	return Object.is(e, t) || Array.isArray(t) && t.length === 0 && Array.isArray(e) && e.length === 0 || p(t) && p(e);
}
function h(e, t, n, r) {
	let i = e.props;
	return l(i) ? i.includes(t) && (r || n != null && n !== "" && n !== !1) : Object.hasOwn(i, t) && !m(n, i[t]);
}
function g(e) {
	let t = a.get(e);
	if (!t?.size) return;
	let n = e;
	for (let a of c(e)) {
		if (r.has(a) || i.has(a)) continue;
		let o = !1;
		for (let [e, r] of t) if (o = h(a, e, n[e], r)) break;
		o && v(e, a);
	}
	t.clear();
}
async function _(e, t) {
	let a = n(e).features?.[t];
	if (a) return r.has(a) || await (i.get(a) ?? v(e, a)), r.get(a);
}
function v(e, n) {
	let r = n.load().then((e) => y(n, e), (n) => t(e.localName, `a feature failed to load: ${String(n)}`)).finally(() => i.delete(n));
	return i.set(n, r), r;
}
function y(e, t) {
	r.set(e, t);
	for (let t of o) if (c(t).includes(e)) {
		w(t), t.requestUpdate();
		for (let n of u(e)) t.requestUpdate(n, void 0);
	}
}
function b(e, t) {
	let i = n(e).features?.[t];
	return i && r.get(i);
}
function x(t, n, r) {
	let i = b(t, n)?.render;
	return i ? i(t, ...r) : e;
}
function S(e) {
	let t = c(e).flatMap((e) => i.get(e) ?? []);
	return t.length ? Promise.all(t) : void 0;
}
function C(e, t) {
	t ? (o.add(e), w(e)) : o.delete(e);
}
function w(e) {
	let t = n(e).elementStyles, i = e.renderRoot;
	for (let [n, a] of s(e)) {
		let e = r.get(a)?.styles;
		if (!e) continue;
		t && !t.includes(e) && t.push(e);
		let o = e.styleSheet;
		if (typeof ShadowRoot < "u" && i instanceof ShadowRoot) {
			if (o && i.adoptedStyleSheets.length) i.adoptedStyleSheets.includes(o) || (i.adoptedStyleSheets = [...i.adoptedStyleSheets, o]);
			else if (!o && !i.querySelector(`style[data-feature=${n}]`)) {
				let t = document.createElement("style");
				t.dataset.feature = n, t.textContent = e.cssText, i.append(t);
			}
		}
	}
}
export { f as a, x as c, _ as i, C as l, S as n, d as o, g as r, y as s, b as t };
