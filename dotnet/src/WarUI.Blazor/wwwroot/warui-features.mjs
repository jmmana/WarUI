import "./warui-lit.mjs";
import { t as e } from "./warui-lit-html.mjs";
import { n as t } from "./warui-dev-warn.mjs";
import { t as n } from "./warui-feature-hooks.mjs";
// packages/components/dist/base/features.js
var r = (e) => e.constructor, i = /* @__PURE__ */ new WeakMap(), a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new WeakMap(), s = /* @__PURE__ */ new Set(), c = (e) => Object.entries(r(e).features ?? {}), l = (e) => c(e).map(([, e]) => e), u = (e) => Array.isArray(e), d = (e) => u(e.props) ? e.props : Object.keys(e.props);
function f(e) {
	for (let t of l(e)) {
		if (i.has(t) || a.has(t) || u(t.props)) continue;
		let n = o.get(e);
		n || o.set(e, n = /* @__PURE__ */ new Map());
		for (let e of Object.keys(t.props)) n.has(e) || n.set(e, !1);
	}
}
function p(e, t, n) {
	if (typeof t != "string") return;
	let r = o.get(e);
	r || o.set(e, r = /* @__PURE__ */ new Map());
	let i = n !== void 0 && !Object.is(n, e[t]);
	r.set(t, i || r.get(t) === !0);
}
var m = (e) => Array.isArray(e) ? +!e.length : e?.constructor === Object && !Object.keys(e).length ? 2 : 0;
function h(e, t) {
	return Object.is(e, t) || m(t) > 0 && m(t) === m(e);
}
function g(e, t, n, r) {
	let i = e.props;
	return u(i) ? i.includes(t) && (r || n != null && n !== "" && n !== !1) : Object.hasOwn(i, t) && !h(n, i[t]);
}
function _(e) {
	let t = o.get(e);
	if (!t?.size) return;
	let n = e;
	for (let r of l(e)) {
		if (i.has(r) || a.has(r)) continue;
		let o = !1;
		for (let [e, i] of t) if (o = g(r, e, n[e], i)) break;
		o && y(e, r);
	}
	t.clear();
}
async function v(e, t) {
	let n = r(e).features?.[t];
	if (n) return i.has(n) || await (a.get(n) ?? y(e, n)), i.get(n);
}
function y(e, n) {
	let r = n.load().then((e) => b(n, e), (n) => t(e.localName, `a feature failed to load: ${String(n)}`)).finally(() => a.delete(n));
	return a.set(n, r), r;
}
function b(e, t) {
	i.set(e, t);
	for (let t of s) if (l(t).includes(e)) {
		T(t), t.requestUpdate();
		for (let n of d(e)) t.requestUpdate(n, void 0);
	}
}
function x(e, t) {
	let n = r(e).features?.[t];
	return n && i.get(n);
}
function S(t, n, r) {
	let i = x(t, n)?.render;
	return i ? i(t, ...r) : e;
}
function C(e) {
	let t = l(e).flatMap((e) => a.get(e) ?? []);
	return t.length ? Promise.all(t) : void 0;
}
function w(e, t) {
	t ? (s.add(e), T(e)) : s.delete(e);
}
function T(e) {
	let t = r(e).elementStyles, n = e.renderRoot;
	for (let [r, a] of c(e)) {
		let e = i.get(a)?.styles;
		if (!e) continue;
		t && !t.includes(e) && t.push(e);
		let o = e.styleSheet;
		if (typeof ShadowRoot < "u" && n instanceof ShadowRoot) {
			if (o && n.adoptedStyleSheets.length) n.adoptedStyleSheets.includes(o) || (n.adoptedStyleSheets = [...n.adoptedStyleSheets, o]);
			else if (!o && !n.querySelector(`style[data-feature=${r}]`)) {
				let t = document.createElement("style");
				t.dataset.feature = r, t.textContent = e.cssText, n.append(t);
			}
		}
	}
}
var E = {
	featuresLoading: C,
	featureModule: x,
	flushFeatures: _,
	noteFeature: p,
	noteUnloadedFeatures: f,
	renderFeature: S,
	trackFeatureHost: w
};
n.run = E;
function D(e) {
	return n.run ??= E, e;
}
export { b as i, x as n, v as r, D as t };
