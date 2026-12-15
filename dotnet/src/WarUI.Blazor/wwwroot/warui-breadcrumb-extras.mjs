import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/breadcrumb/breadcrumb-menu.js
function n(t, n) {
	let r = n ? t.toLowerCase().indexOf(n.toLowerCase()) : -1;
	return r < 0 ? t : e`${t.slice(0, r)}<mark>${t.slice(r, r + n.length)}</mark>${t.slice(r + n.length)}`;
}
function r(e, t) {
	let n = t.trim().toLowerCase();
	return n ? e.filter((e) => e.label.toLowerCase().includes(n)) : [...e];
}
function i(e, t, n) {
	return t === "markdown" ? e.map((e) => e.href ? `[${e.label}](${e.href})` : e.label).join(` ${n} `) : t === "url" ? e.map((e) => e.href ?? "").filter(Boolean).at(-1) ?? "" : e.map((e) => e.label).join(n);
}
var a = [
	["F2", "Edit path"],
	["Alt+ArrowUp", "Go to parent"],
	["Alt+ArrowDown", "Open menu of the focused step"],
	["Alt+C", "Copy path"],
	["?", "Show shortcuts"]
];
function o(n) {
	return n ? e`<dl part="shortcut-help">
        ${a.map(([t, n]) => e`<dt><kbd>${t}</kbd></dt>
              <dd>${n}</dd>`)}
      </dl>` : t;
}
// packages/components/dist/components/icon-button/icon-sanitizer.js
var s = "http://www.w3.org/2000/svg", c = 2e4, l = 400, u = 4e3, d = /* @__PURE__ */ new Set([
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
]), f = /* @__PURE__ */ new Set(/* @__PURE__ */ "viewbox.preserveaspectratio.width.height.d.points.cx.cy.r.rx.ry.x.y.x1.y1.x2.y2.fill.stroke.stroke-width.stroke-linecap.stroke-linejoin.stroke-miterlimit.stroke-dasharray.stroke-dashoffset.fill-rule.clip-rule.opacity.fill-opacity.stroke-opacity.transform.offset.stop-color.stop-opacity.gradientunits.gradienttransform.clippathunits.maskunits.id.clip-path.mask".split(".")), p = /* @__PURE__ */ new Set([
	"fill",
	"stroke",
	"clip-path",
	"mask"
]);
function m(e, t) {
	if (t.length > u) return !1;
	let n = t.replace(/[\u0000-\u001f\u007f\s]+/g, "").toLowerCase();
	return /[<>&\\]/.test(n) || /(javascript|data|vbscript|file|blob|https?):/.test(n) ? !1 : n.includes("url(") ? p.has(e) && /^url\(#[\w-]+\)$/.test(n) : !/expression\(|@import/.test(n);
}
function h(e, t, n) {
	if (n.left-- <= 0) return null;
	let r = t.createElementNS(s, e.localName.toLowerCase() === "svg" ? "svg" : e.localName);
	for (let t of Array.from(e.attributes)) {
		let e = t.name.toLowerCase();
		t.namespaceURI === null && f.has(e) && m(e, t.value) && r.setAttribute(t.name, t.value);
	}
	for (let i of Array.from(e.childNodes)) if (i.nodeType === 3) (e.localName === "title" || e.localName === "desc") && r.append(t.createTextNode(i.textContent ?? ""));
	else if (i.nodeType === 1 && i.namespaceURI === s && d.has(i.localName.toLowerCase())) {
		let e = h(i, t, n);
		if (!e) return null;
		r.append(e);
	}
	return r;
}
function g(e, t = document) {
	if (typeof e != "string") return null;
	let n = e.trim();
	if (!n || n.length > c) return null;
	let r = t.defaultView?.DOMParser ?? globalThis.DOMParser;
	if (!r) return null;
	let i;
	try {
		i = new r().parseFromString(n, "text/html").body.firstElementChild;
	} catch {
		return null;
	}
	if (!i || i.localName !== "svg" || i.namespaceURI !== s || i.nextElementSibling) return null;
	let a = h(i, t, { left: l });
	return a ? (a.setAttribute("aria-hidden", "true"), a.setAttribute("focusable", "false"), a) : null;
}
var _ = /^data:image\/(png|jpe?g|gif|webp|avif|svg\+xml)[;,]/i;
function v(e) {
	try {
		return new URL(e, "http://war.invalid/");
	} catch {
		return;
	}
}
function y(e) {
	if (typeof e != "string") return;
	let t = e.trim();
	if (!t || t.length > 1e5) return;
	let n = v(t);
	if (n) return n.protocol === "data:" ? _.test(t) ? t : void 0 : n.protocol === "http:" || n.protocol === "https:" ? t : void 0;
}
function b(e) {
	if (typeof e != "string") return;
	let t = e.trim(), n = t ? v(t) : void 0;
	return n && [
		"http:",
		"https:",
		"mailto:",
		"tel:"
	].includes(n.protocol) ? t : void 0;
}
// packages/components/dist/components/breadcrumb/breadcrumb-extras.js
var x = {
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
}, S = {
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
function C(e) {
	let t = {};
	for (let [n, r] of Object.entries(e ?? {})) {
		let e = n.replace(/^--war-breadcrumb-/, "");
		e in x && typeof r == "string" && r.trim() && (t[e] = r.trim());
	}
	return t;
}
function w(e) {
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
function T(e) {
	try {
		let t = JSON.parse(e);
		return !t || typeof t != "object" || t.themeVersion !== 1 ? void 0 : {
			themeVersion: 1,
			theme: typeof t.theme == "string" ? t.theme : "auto",
			tokens: C(t.tokens)
		};
	} catch {
		return;
	}
}
var E = /[֐-ࣿיִ-﷿ﹰ-ﻼ]/, D = /[A-Za-zÀ-ɏͰ-ϿЀ-ӿ]/;
function O(e) {
	for (let t of e) {
		if (E.test(t)) return "rtl";
		if (D.test(t)) return "ltr";
	}
}
var k = {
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
function A(e, t) {
	return t ? k[e] ?? e : e;
}
function j(e, t, n) {
	if (!e) return;
	let r = t.split("-")[0] ?? t;
	for (let i of [
		t,
		r,
		...n
	]) if (i && i in e) return e[i];
}
function M(e, t, n) {
	let r = e;
	if (t) try {
		r = decodeURIComponent(r);
	} catch {}
	return r = r.replace(/[-_]+/g, " ").trim(), n ? r.replace(/\p{L}[\p{L}\p{M}'’]*/gu, (e) => e.charAt(0).toLocaleUpperCase() + e.slice(1)) : r;
}
function N(e, t, n, r) {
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
function P(e, t, n) {
	if (!n || typeof e != "number") return String(e);
	try {
		return new Intl.NumberFormat(t || void 0, { numberingSystem: n }).format(e);
	} catch {
		return String(e);
	}
}
function F(e, t, n) {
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
function I(e, t) {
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
var L = {
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;",
	"'": "&#39;"
}, R = (e) => e.replace(/[&<>"']/g, (e) => L[e] ?? e);
function z(e, t = "Breadcrumb") {
	let n = e.map((t, n) => {
		let r = n === e.length - 1;
		return `<li>${t.href && !r ? `<a href="${R(t.href)}">${R(t.label)}</a>` : `<span aria-current="page">${R(t.label)}</span>`}</li>`;
	}).join("");
	return `<nav aria-label="${R(t)}"><ol>${n}</ol></nav>`;
}
function B(e) {
	return Array.from(e.querySelectorAll("li")).map((e) => {
		let t = e.querySelector("a"), n = t?.getAttribute("href") ?? void 0;
		return {
			label: (t ?? e).textContent?.trim() ?? "",
			...n ? { href: n } : {}
		};
	});
}
export { o as S, y as _, O as a, i as b, w as c, T as d, M as f, b as g, z as h, C as i, j as l, N as m, S as n, F as o, I as p, B as r, P as s, x as t, A as u, g as v, n as x, r as y };
