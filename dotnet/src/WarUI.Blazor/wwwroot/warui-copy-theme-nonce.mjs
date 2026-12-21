import { t as e } from "./warui-palette.mjs";
import { a as t, c as n, g as r, n as i, r as a, s as o, u as s } from "./warui-copy-theme-css.mjs";
import { n as c } from "./warui-tokens.mjs";
// packages/components/dist/components/copy-button/copy-theme-portal.js
var l = 0;
function u(e, n, r) {
	let { portalTokens: i, prevTheme: a, prevDataTheme: o, prevDensity: s } = d(e, n);
	l += 1;
	let c = `p${l}`, u;
	if (Object.keys(i).length > 0) {
		n.setAttribute("data-war-portal", c);
		let e = t(`[data-war-portal="${c}"]`, i);
		u = h(n.ownerDocument, `war-portal-${c}`, e, r);
	}
	return () => {
		u?.(), n.removeAttribute("data-war-portal"), a === null ? n.removeAttribute("data-war-theme") : n.setAttribute("data-war-theme", a), o === null ? n.removeAttribute("data-theme") : n.setAttribute("data-theme", o), s === null ? n.removeAttribute("data-war-density") : n.setAttribute("data-war-density", s);
	};
}
function d(t, n) {
	let r = s(t.getAttribute("data-war-theme")) ?? s(t.getAttribute("data-theme")) ?? o(t, (e) => s(e.getAttribute("data-war-theme")) ?? s(e.getAttribute("data-theme"))), i = t.getAttribute("data-war-density") ?? t.getAttribute("data-density") ?? o(t, (e) => e.getAttribute("data-war-density") ?? e.getAttribute("data-density")), a = n.getAttribute("data-war-theme"), c = n.getAttribute("data-theme"), l = n.getAttribute("data-war-density");
	r && (n.setAttribute("data-war-theme", r), n.setAttribute("data-theme", r)), i && n.setAttribute("data-war-density", i);
	let u = {}, d = t.ownerDocument.defaultView, f = d ? d.getComputedStyle(t) : void 0, p = r ? e[r] : void 0;
	if (p) for (let [e, t] of Object.entries(p)) {
		let n = `--war-color-${e}`;
		u[n] = f?.getPropertyValue(n).trim() || t;
	}
	for (let e of v) {
		let t = f?.getPropertyValue(e).trim();
		t && (u[e] = t);
	}
	return {
		portalTokens: u,
		prevTheme: a,
		prevDataTheme: c,
		prevDensity: l
	};
}
function f(e = "light", t = ":root", n = {}) {
	let i = n.components ?? !0, a = n.contrast ?? !0, o = c(e, t, {
		components: !1,
		contrast: a
	});
	if (!i) return o;
	let s = r.filter((e) => e.default !== "").map((e) => `  ${e.name}: ${e.default};`), l = o.lastIndexOf("\n}");
	return l === -1 ? o : `${o.slice(0, l)}\n${s.join("\n")}${o.slice(l)}`;
}
// packages/components/dist/components/copy-button/copy-theme-nonce.js
function p(e) {
	if (e && e.trim()) return e.trim();
	let t = globalThis.litNonce;
	return typeof t == "string" && t.trim() ? t.trim() : void 0;
}
var m = /* @__PURE__ */ new WeakMap();
function h(e, t, n, r, i = {}) {
	let a = e instanceof Document ? e : e.ownerDocument, o = p(r);
	return !i.forceStyleElement && "adoptedStyleSheets" in e && typeof CSSStyleSheet < "u" && typeof CSSStyleSheet.prototype.replaceSync == "function" ? g(e, t, n) : _(e, a, t, n, o);
}
function g(e, t, n) {
	let r = m.get(e);
	r || (r = /* @__PURE__ */ new Map(), m.set(e, r));
	let i = r.get(t);
	return n.trim() ? (i || (i = new CSSStyleSheet(), r.set(t, i), e.adoptedStyleSheets = [...e.adoptedStyleSheets, i]), i.replaceSync(n), () => {
		i && (e.adoptedStyleSheets = e.adoptedStyleSheets.filter((e) => e !== i), r?.delete(t));
	}) : (i && (e.adoptedStyleSheets = e.adoptedStyleSheets.filter((e) => e !== i), r.delete(t)), () => {});
}
function _(e, t, n, r, i) {
	let a = e instanceof Document ? e.head ?? e.documentElement : e, o = `style[data-war-sheet="${n}"]`, s = a.querySelector(o);
	if (!r.trim()) return s?.remove(), () => {};
	let c = s ?? t.createElement("style");
	return c.setAttribute("data-war-sheet", n), i ? c.setAttribute("nonce", i) : c.removeAttribute("nonce"), c.textContent = r, s || a.append(c), () => {
		c.remove();
	};
}
var v = [
	"--war-color-surface",
	"--war-color-on-surface",
	"--war-color-primary",
	"--war-color-on-primary",
	"--war-color-border",
	"--war-copy-toast-background",
	"--war-copy-toast-foreground",
	"--war-copy-toast-radius",
	"--war-radius-md",
	"--war-font-family"
], y = class {
	target;
	written = {};
	options = {};
	isOwnedThemeAttr = !1;
	isOwnedDensityAttr = !1;
	constructor(e, t = {}) {
		this.target = e, this.apply(t);
	}
	get writtenTokens() {
		return { ...this.written };
	}
	apply(e) {
		let t = this.computeDesired(e);
		if (e.brand) {
			let n = a(e.brand);
			Object.assign(t, n.tokens);
		}
		if (e.palette && Object.assign(t, n(e.palette)), e.tokens) for (let [n, r] of Object.entries(e.tokens)) i.test(n) && r.trim() !== "" && (t[n] = r.trim());
		let r = this.target.ownerDocument.defaultView, o = this.target.parentElement && r ? r.getComputedStyle(this.target.parentElement) : void 0;
		for (let e of Object.keys(this.written)) e in t || (this.target.style.removeProperty(e), delete this.written[e]);
		let s = {};
		for (let [e, n] of Object.entries(t)) {
			let t = o?.getPropertyValue(e).trim();
			t && t === n ? e in this.written && (this.target.style.removeProperty(e), delete this.written[e]) : this.written[e] !== n && (this.target.style.setProperty(e, n), this.written[e] = n, s[e] = n);
		}
		return s;
	}
	computeDesired(t) {
		this.options = { ...t }, t.theme ? (this.target.setAttribute("data-theme", t.theme), this.target.setAttribute("data-war-theme", t.theme), this.isOwnedThemeAttr = !0) : this.isOwnedThemeAttr &&= (this.target.removeAttribute("data-theme"), this.target.removeAttribute("data-war-theme"), !1), t.density ? (this.target.setAttribute("data-war-density", t.density), this.isOwnedDensityAttr = !0) : this.isOwnedDensityAttr &&= (this.target.removeAttribute("data-war-density"), !1);
		let n = {};
		if (t.theme) {
			let r = e[t.theme], i = o(this.target, (e) => s(e.getAttribute("data-war-theme")) ?? s(e.getAttribute("data-theme"))), a = i ? e[i] : e.light;
			for (let [e, o] of Object.entries(r)) (t.theme !== i && o !== a[e] || !i && t.theme !== "light" && o !== a[e]) && (n[`--war-color-${e}`] = o);
		}
		return n;
	}
	inheritTo(e) {
		return u(this.target, e, this.options.nonce);
	}
	dispose() {
		for (let e of Object.keys(this.written)) this.target.style.removeProperty(e);
		this.written = {}, this.isOwnedThemeAttr &&= (this.target.removeAttribute("data-theme"), this.target.removeAttribute("data-war-theme"), !1), this.isOwnedDensityAttr &&= (this.target.removeAttribute("data-war-density"), !1), this.options = {};
	}
};
export { f as i, h as n, u as r, y as t };
