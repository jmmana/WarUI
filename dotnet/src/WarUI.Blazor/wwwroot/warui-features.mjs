import { i as e } from "./warui-lit.mjs";
import { t } from "./warui-lit-html.mjs";
import { n, r } from "./warui-dev-warn.mjs";
import { t as i } from "./warui-feature-hooks.mjs";
// packages/components/dist/base/features.js
var a = (e) => e.constructor, o = /* @__PURE__ */ new WeakMap(), s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new WeakMap(), l = /* @__PURE__ */ new Set(), u = /* @__PURE__ */ new WeakMap(), d = /* @__PURE__ */ new WeakMap(), f = /* @__PURE__ */ new WeakSet(), p = /* @__PURE__ */ new WeakMap(), m = (e) => !!e.featureIndex && d.get(e) !== !0;
function h(e, t) {
	Object.assign(e.features ??= {}, t), d.set(e, !0);
}
function g(e) {
	let t = d.get(e);
	if (t) return t === !0 ? Promise.resolve() : t;
	if (!e.featureIndex) return Promise.resolve();
	let r = e.featureIndex().then((t) => h(e, t.features), (t) => {
		d.delete(e), n("war-element", `the feature index failed to load: ${String(t)}`);
	});
	return d.set(e, r), r;
}
function _(e, t) {
	let n = g(a(e)).then(t), r = p.get(e), i = r ? Promise.all([r, n]) : n;
	p.set(e, i), i.finally(() => p.get(e) === i && p.delete(e));
}
function v(e) {
	f.add(e), c.delete(e);
}
var y = (e) => Object.entries(a(e).features ?? {}), b = (e) => y(e).map(([, e]) => e), x = (e) => Array.isArray(e), S = (e) => x(e.props) ? e.props : Object.keys(e.props);
function C(e) {
	for (let t of b(e)) {
		if (o.has(t) || s.has(t) || x(t.props)) continue;
		let n = c.get(e);
		n || c.set(e, n = /* @__PURE__ */ new Map());
		for (let e of Object.keys(t.props)) n.has(e) || n.set(e, !1);
	}
}
function w(e, t, n) {
	if (typeof t != "string") return;
	let r = c.get(e);
	r || c.set(e, r = /* @__PURE__ */ new Map());
	let i = n !== void 0 && !Object.is(n, e[t]);
	r.set(t, i || r.get(t) === !0);
}
var T = (e) => Array.isArray(e) ? +!e.length : e?.constructor === Object && !Object.keys(e).length ? 2 : 0;
function E(e, t) {
	return Object.is(e, t) || T(t) > 0 && T(t) === T(e);
}
function D(e, t, n, r) {
	let i = e.props;
	return x(i) ? i.includes(t) && (r || n != null && n !== "" && n !== !1) : Object.hasOwn(i, t) && !E(n, i[t]);
}
function O(e) {
	let t = c.get(e);
	if (!t?.size) return;
	if (m(a(e))) {
		p.has(e) || _(e, () => O(e));
		return;
	}
	let n = e;
	for (let r of b(e)) {
		if (o.has(r) || s.has(r)) continue;
		let i = !1;
		for (let [e, a] of t) if (i = D(r, e, n[e], a)) break;
		i && j(r, e.localName);
	}
	t.clear();
}
async function k(e, t) {
	m(a(e)) && await g(a(e));
	let n = a(e).features?.[t];
	if (n) return o.has(n) || await (s.get(n) ?? j(n, e.localName)), o.get(n);
}
function A(e, t) {
	if (m(e)) return g(e).then(() => A(e, t));
	let n = e.features?.[t];
	if (n && !o.has(n)) return s.get(n) ?? j(n, t);
}
function j(e, t) {
	let r = e.load().then((t) => M(e, t), (e) => n(t, `a feature failed to load: ${String(e)}`)).finally(() => s.delete(e));
	return s.set(e, r), r;
}
function M(e, t) {
	o.set(e, t);
	for (let n of l) if (b(n).includes(e)) {
		P(a(n), t), G(n), F(n), n.requestUpdate();
		for (let t of S(e)) n.requestUpdate(t, void 0);
	}
}
var N = /* @__PURE__ */ new WeakMap();
function P(t, n) {
	let r = n.styles, i = t.styles;
	if (!r) return;
	if (Array.isArray(i) || !i) {
		let e = i ?? [];
		e.flat(1e400).includes(r) || (t.styles = [...e, r]);
		return;
	}
	let a = N.get(t);
	a || N.set(t, a = /* @__PURE__ */ new Set()), a.has(r) || (a.add(r), t.styles = e(`${i.cssText}\n${r.cssText}`));
}
function F(e) {
	let t = u.get(e);
	for (let [, n] of y(e)) {
		let r = o.get(n);
		if (!r?.createController || t?.has(r)) continue;
		t || u.set(e, t = /* @__PURE__ */ new Map());
		let i = r.createController(e);
		t.set(r, i), e.addController?.(i);
	}
}
function I(e, t) {
	let n = a(e).features?.[t], r = n && o.get(n);
	return r && u.get(e)?.get(r);
}
function L(e, t, n) {
	let r = u.get(e);
	if (r) for (let [, i] of y(e)) {
		let e = o.get(i), a = e && r.get(e);
		n ? a?.updated?.(t) : a?.willUpdate?.(t);
	}
}
function R(e, t) {
	let n = a(e);
	if (m(n)) n.featureTriggers?.events?.includes(t) && _(e, () => R(e, t));
	else for (let n of b(e)) n.events?.includes(t) && !o.has(n) && !s.has(n) && j(n, e.localName);
}
function z(e) {
	let t = a(e), n = t.development || r();
	if (m(t)) {
		let r = t.featureTriggers?.context;
		(n || r && e.closest(r)) && _(e, () => z(e));
	} else for (let t of b(e)) o.has(t) || s.has(t) || (t.development && n || t.context && e.closest(t.context)) && j(t, e.localName);
}
var B = M;
function V(e, t) {
	let n = a(e).features?.[t];
	return n && o.get(n);
}
function H(e, n, r) {
	let i = V(e, n)?.render;
	return i ? i(e, ...r) : t;
}
function U(e) {
	let t = b(e).flatMap((e) => s.get(e) ?? []);
	return t.length ? Promise.all(t) : void 0;
}
function W(e, t) {
	t ? (l.add(e), G(e), F(e), z(e)) : l.delete(e);
}
function G(e) {
	let t = a(e).elementStyles, n = e.renderRoot;
	for (let [r, i] of y(e)) {
		let e = o.get(i)?.styles;
		if (!e) continue;
		t && !t.includes(e) && t.push(e);
		let a = e.styleSheet;
		if (typeof ShadowRoot < "u" && n instanceof ShadowRoot) {
			if (a && n.adoptedStyleSheets.length) n.adoptedStyleSheets.includes(a) || (n.adoptedStyleSheets = [...n.adoptedStyleSheets, a]);
			else if (!a && !n.querySelector(`style[data-feature=${r}]`)) {
				let t = document.createElement("style");
				t.dataset.feature = r, t.textContent = e.cssText, n.append(t);
			}
		}
	}
}
function K(e) {
	if (!m(a(e))) return C(e);
	f.has(e) && _(e, () => C(e));
}
function q(e) {
	let t = U(e), n = p.get(e);
	return t && n ? Promise.all([t, n]) : t ?? n;
}
var J = {
	featuresLoading: q,
	featureModule: V,
	loadChangedFeatures: O,
	noteFeature: w,
	loadListenerFeatures: R,
	noteUnloadedFeatures: K,
	renderFeature: H,
	syncFeatureHost: W,
	updateFeatureControllers: L
};
i.run = J;
function Y(e) {
	return i.run ??= J, e;
}
export { k as a, v as c, A as i, V as n, B as o, I as r, H as s, Y as t };
