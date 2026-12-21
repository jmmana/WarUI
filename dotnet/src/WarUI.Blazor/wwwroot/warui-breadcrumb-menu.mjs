import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/icon-button/icon-sanitizer.js
var n = "http://www.w3.org/2000/svg", r = 2e4, i = 400, a = 4e3, o = /* @__PURE__ */ new Set([
	"svg",
	"g",
	"path",
	"circle",
	"ellipse",
	"line",
	"polyline",
	"polygon",
	"rect",
	"defs",
	"lineargradient",
	"radialgradient",
	"stop",
	"clippath",
	"mask",
	"title",
	"desc"
]), s = /* @__PURE__ */ new Set(/* @__PURE__ */ "viewbox.preserveaspectratio.width.height.d.points.cx.cy.r.rx.ry.x.y.x1.y1.x2.y2.fill.stroke.stroke-width.stroke-linecap.stroke-linejoin.stroke-miterlimit.stroke-dasharray.stroke-dashoffset.fill-rule.clip-rule.opacity.fill-opacity.stroke-opacity.transform.offset.stop-color.stop-opacity.gradientunits.gradienttransform.clippathunits.maskunits.id.clip-path.mask".split(".")), c = /* @__PURE__ */ new Set([
	"fill",
	"stroke",
	"clip-path",
	"mask"
]);
function l(e, t) {
	if (t.length > a) return !1;
	let n = t.replace(/[\u0000-\u001f\u007f\s]+/g, "").toLowerCase();
	return /[<>&\\]/.test(n) || /(javascript|data|vbscript|file|blob|https?):/.test(n) ? !1 : n.includes("url(") ? c.has(e) && /^url\(#[\w-]+\)$/.test(n) : !/expression\(|@import/.test(n);
}
function u(e, t, r) {
	if (r.left-- <= 0) return null;
	let i = t.createElementNS(n, e.localName.toLowerCase() === "svg" ? "svg" : e.localName);
	for (let t of Array.from(e.attributes)) {
		let e = t.name.toLowerCase();
		t.namespaceURI === null && s.has(e) && l(e, t.value) && i.setAttribute(t.name, t.value);
	}
	for (let a of Array.from(e.childNodes)) if (a.nodeType === 3) (e.localName === "title" || e.localName === "desc") && i.append(t.createTextNode(a.textContent ?? ""));
	else if (a.nodeType === 1 && a.namespaceURI === n && o.has(a.localName.toLowerCase())) {
		let e = u(a, t, r);
		if (!e) return null;
		i.append(e);
	}
	return i;
}
function d(e, t = document) {
	if (typeof e != "string") return null;
	let a = e.trim();
	if (!a || a.length > r) return null;
	let o = t.defaultView?.DOMParser ?? globalThis.DOMParser;
	if (!o) return null;
	let s;
	try {
		s = new o().parseFromString(a, "text/html").body.firstElementChild;
	} catch {
		return null;
	}
	if (!s || s.localName !== "svg" || s.namespaceURI !== n || s.nextElementSibling) return null;
	let c = u(s, t, { left: i });
	return c ? (c.setAttribute("aria-hidden", "true"), c.setAttribute("focusable", "false"), c) : null;
}
var f = /^data:image\/(png|jpe?g|gif|webp|avif|svg\+xml)[;,]/i;
function p(e) {
	try {
		return new URL(e, "http://war.invalid/");
	} catch {
		return;
	}
}
function m(e) {
	if (typeof e != "string") return;
	let t = e.trim();
	if (!t || t.length > 1e5) return;
	let n = p(t);
	if (n) return n.protocol === "data:" ? f.test(t) ? t : void 0 : n.protocol === "http:" || n.protocol === "https:" ? t : void 0;
}
function h(e) {
	if (typeof e != "string") return;
	let t = e.trim(), n = t ? p(t) : void 0;
	return n && [
		"http:",
		"https:",
		"mailto:",
		"tel:"
	].includes(n.protocol) ? t : void 0;
}
// packages/components/dist/components/breadcrumb/breadcrumb-extras.js
var g = {
	"link-color": "var(--war-color-link)",
	"link-hover-color": "var(--war-color-link)",
	"link-visited-color": "var(--war-color-link)",
	"link-active-color": "var(--war-color-link)",
	"current-color": "var(--war-color-text)",
	"separator-color": "var(--war-color-text-muted)",
	"separator-size": "1em",
	"separator-margin": "0.5em",
	"icon-size": "1em",
	"icon-gap": "0.25em",
	"font-family": "inherit",
	"font-size": "inherit",
	"font-weight": "inherit",
	"line-height": "inherit",
	"item-gap": "0.5em",
	radius: "0.25rem",
	duration: "200ms",
	"density-gap": "0.5em",
	"density-padding": "0.25em"
}, _ = {
	compact: {
		"density-gap": "0.25em",
		"density-padding": "0.125em"
	},
	normal: {
		"density-gap": "0.5em",
		"density-padding": "0.25em"
	},
	spacious: {
		"density-gap": "0.875em",
		"density-padding": "0.5em"
	}
};
function v(e) {
	let t = {};
	for (let [n, r] of Object.entries(e ?? {})) {
		let e = n.replace(/^--war-breadcrumb-/, "");
		e in g && typeof r == "string" && r.trim() && (t[e] = r.trim());
	}
	return t;
}
function y(e) {
	if (!e || /[;{}]/.test(e)) return {};
	let t = (t, n) => `color-mix(in srgb, ${e} ${t}%, ${n})`;
	return {
		"link-color": t(85, "var(--war-color-text)"),
		"link-hover-color": t(65, "var(--war-color-text)"),
		"link-visited-color": t(75, "var(--war-color-text-muted)"),
		"link-active-color": t(55, "var(--war-color-text)"),
		"current-color": t(40, "var(--war-color-text)"),
		"separator-color": t(35, "var(--war-color-text-muted)")
	};
}
function b(e) {
	try {
		let t = JSON.parse(e);
		return !t || typeof t != "object" || t.themeVersion !== 1 ? void 0 : {
			themeVersion: 1,
			theme: typeof t.theme == "string" ? t.theme : "auto",
			tokens: v(t.tokens)
		};
	} catch {
		return;
	}
}
var x = /[֐-ࣿיִ-﷿ﹰ-ﻼ]/, S = /[A-Za-zÀ-ɏͰ-ϿЀ-ӿ]/;
function C(e) {
	for (let t of e) {
		if (x.test(t)) return "rtl";
		if (S.test(t)) return "ltr";
	}
}
var w = {
	">": "<",
	"<": ">",
	"›": "‹",
	"‹": "›",
	"»": "«",
	"«": "»",
	"→": "←",
	"←": "→",
	"▸": "◂",
	"◂": "▸",
	"▶": "◀",
	"◀": "▶"
};
function T(e, t) {
	return t ? w[e] ?? e : e;
}
function E(e, t, n) {
	if (!e) return;
	let r = t.split("-")[0] ?? t;
	for (let i of [
		t,
		r,
		...n
	]) if (i && i in e) return e[i];
}
function D(e, t, n) {
	let r = e;
	if (t) try {
		r = decodeURIComponent(r);
	} catch {}
	return r = r.replace(/[-_]+/g, " ").trim(), n ? r.replace(/\p{L}[\p{L}\p{M}'’]*/gu, (e) => e.charAt(0).toLocaleUpperCase() + e.slice(1)) : r;
}
function O(e, t, n, r) {
	if (!r && !n) return e;
	let i;
	try {
		i = new Intl.Collator(r || t || void 0, {
			numeric: n,
			sensitivity: "base"
		});
	} catch {
		i = new Intl.Collator(void 0, { numeric: n });
	}
	return [...e].sort((e, t) => i.compare(e.label, t.label));
}
function k(e, t, n) {
	if (!n || typeof e != "number") return String(e);
	try {
		return new Intl.NumberFormat(t || void 0, { numberingSystem: n }).format(e);
	} catch {
		return String(e);
	}
}
function A(e, t, n) {
	let r = e;
	return r = r.replace(/\{(\w+),\s*plural,\s*((?:\w+\s*\{[^{}]*\}\s*)+)\}/g, (e, r, i) => {
		let a = Number(t[r] ?? 0), o = /* @__PURE__ */ new Map();
		for (let e of i.matchAll(/(\w+)\s*\{([^{}]*)\}/g)) o.set(e[1] ?? "", e[2] ?? "");
		let s = "other";
		try {
			s = new Intl.PluralRules(n || void 0).select(a);
		} catch {}
		return (o.get(`=${a}`) ?? o.get(s) ?? o.get("other") ?? "").replaceAll("#", String(a));
	}), r.replace(/\{(\w+)\}/g, (e, n) => n in t ? String(t[n]) : e);
}
function j(e, t) {
	let n = (t.split(/[?#]/)[0] ?? "").split("/").filter(Boolean), r = [], i = e.find((e) => e.path === "/");
	i && r.push({
		label: i.label,
		href: "/"
	});
	let a = "";
	for (let t of n) {
		a += `/${t}`;
		let n = e.find((e) => e.path === a);
		n && r.push({
			label: n.label,
			href: a
		});
	}
	let o = r.at(-1);
	return o && (delete o.href, o.current = !0), r;
}
var M = {
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;",
	"'": "&#39;"
}, N = (e) => e.replace(/[&<>"']/g, (e) => M[e] ?? e);
function P(e, t = "Breadcrumb") {
	let n = e.map((t, n) => {
		let r = n === e.length - 1;
		return `<li>${t.href && !r ? `<a href="${N(t.href)}">${N(t.label)}</a>` : `<span aria-current="page">${N(t.label)}</span>`}</li>`;
	}).join("");
	return `<nav aria-label="${N(t)}"><ol>${n}</ol></nav>`;
}
function F(e) {
	return Array.from(e.querySelectorAll("li")).map((e) => {
		let t = e.querySelector("a"), n = t?.getAttribute("href") ?? void 0;
		return {
			label: (t ?? e).textContent?.trim() ?? "",
			...n ? { href: n } : {}
		};
	});
}
// packages/components/dist/components/breadcrumb/breadcrumb-menu.js
function I(t, n) {
	let r = n ? t.toLowerCase().indexOf(n.toLowerCase()) : -1;
	return r < 0 ? t : e`${t.slice(0, r)}<mark>${t.slice(r, r + n.length)}</mark>${t.slice(r + n.length)}`;
}
function L(e, t) {
	let n = t.trim().toLowerCase();
	return n ? e.filter((e) => e.label.toLowerCase().includes(n)) : [...e];
}
function R(e, t, n) {
	return t === "markdown" ? e.map((e) => e.href ? `[${e.label}](${e.href})` : e.label).join(` ${n} `) : t === "url" ? e.map((e) => e.href ?? "").filter(Boolean).at(-1) ?? "" : e.map((e) => e.label).join(n);
}
var z = [
	["F2", "Edit path"],
	["Alt+ArrowUp", "Go to parent"],
	["Alt+ArrowDown", "Open menu of the focused step"],
	["Alt+C", "Copy path"],
	["?", "Show shortcuts"]
];
function B(n) {
	return n ? e`<dl part="shortcut-help">
        ${z.map(([t, n]) => e`<dt><kbd>${t}</kbd></dt>
              <dd>${n}</dd>`)}
      </dl>` : t;
}
export { d as S, j as _, g as a, h as b, v as c, k as d, y as f, D as g, b as h, B as i, C as l, T as m, R as n, _ as o, E as p, I as r, F as s, L as t, A as u, O as v, m as x, P as y };
