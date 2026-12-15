// packages/components/dist/components/in-place-editor/in-place-editor-model.js
function e(e) {
	return e == null ? !0 : typeof e == "string" ? e.trim() === "" : Array.isArray(e) ? e.length === 0 : !1;
}
function t(t, n) {
	let r = [], i = e(t);
	if (n.required && i) return ["required"];
	if (i) return r;
	let a = Array.isArray(t) ? "" : String(t);
	n.pattern && !RegExp(`^(?:${n.pattern})$`).test(a) && r.push("pattern"), n.minLength !== void 0 && a.length < n.minLength && r.push("minLength"), n.maxLength !== void 0 && a.length > n.maxLength && r.push("maxLength");
	let o = Number(t);
	return !Number.isNaN(o) && typeof t != "boolean" && (n.min !== void 0 && o < n.min && r.push("min"), n.max !== void 0 && o > n.max && r.push("max")), r;
}
function n(e, t = "chars") {
	return t === "words" ? e.trim() ? e.trim().split(/\s+/u).length : 0 : [...e].length;
}
function r(e, t) {
	let n = [...e.replace(/[^\p{L}\p{N}]/gu, "")], r = "";
	for (let e of t) {
		if (!n.length) break;
		if (e === "#" || e === "A" || e === "*") {
			let t = e === "#" ? /\p{N}/u : e === "A" ? /\p{L}/u : /[\p{L}\p{N}]/u;
			for (; n.length && !t.test(n[0]);) n.shift();
			if (!n.length) break;
			r += n.shift();
		} else r += e;
	}
	return r;
}
function i(e) {
	return e.replace(/[^\p{L}\p{N}]/gu, "");
}
function a(e, t) {
	let n = RegExp(`[^${t}]`, "gu");
	return e.replace(n, "");
}
var o = /* @__PURE__ */ new Set([
	"B",
	"I",
	"EM",
	"STRONG",
	"U",
	"P",
	"BR",
	"UL",
	"OL",
	"LI",
	"A",
	"CODE"
]);
function s(e, t) {
	let n = t.createElement("template");
	n.innerHTML = e;
	let r = (e) => {
		for (let t of [...e.children]) if (!o.has(t.tagName)) t.replaceWith(...t.childNodes);
		else {
			for (let e of [...t.attributes]) e.name === "href" && /^(https?:|mailto:|\/)/iu.test(e.value) || t.removeAttribute(e.name);
			r(t);
		}
	};
	for (let e = 0; e < 5; e++) r(n.content);
	return n.innerHTML;
}
function c(e) {
	return ((e) => e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"))(e).replace(/\*\*(.+?)\*\*/gu, "<strong>$1</strong>").replace(/\*(.+?)\*/gu, "<em>$1</em>").replace(/`(.+?)`/gu, "<code>$1</code>");
}
function l(e, t = ["https", "http"]) {
	let n = e.trim();
	if (!n) return "";
	let r = /^[a-z][a-z0-9+.-]*:/iu.test(n) ? n : `https://${n}`;
	try {
		let e = new URL(r);
		return t.includes(e.protocol.slice(0, -1)) ? e.href : null;
	} catch {
		return null;
	}
}
function u(e) {
	return /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(e);
}
function d(e) {
	return "•".repeat(Math.min(e.length, 12));
}
function f(e) {
	let t = e.trim().toLowerCase();
	if (/^\d+$/u.test(t)) return Number(t);
	let n = /^(\d+):(\d{1,2})(?::(\d{1,2}))?$/u.exec(t);
	if (n) return n[3] === void 0 ? Number(n[1]) * 3600 + Number(n[2]) * 60 : Number(n[1]) * 3600 + Number(n[2]) * 60 + Number(n[3]);
	let r = [...t.matchAll(/(\d+)\s*(h|m|s)/gu)];
	if (!r.length || r.map((e) => e[0]).join(" ").replace(/\s/gu, "") !== t.replace(/\s/gu, "")) return null;
	let i = {
		h: 3600,
		m: 60,
		s: 1
	};
	return r.reduce((e, t) => e + Number(t[1]) * i[t[2]], 0);
}
function p(e) {
	let t = Math.floor(e / 3600), n = Math.floor(e % 3600 / 60), r = e % 60;
	return [
		t && `${t}h`,
		n && `${n}m`,
		(r || !t && !n) && `${r}s`
	].filter(Boolean).join(" ");
}
function m(e) {
	let t = /^\s*(-?\d+(?:\.\d+)?)\s*[,;\s]\s*(-?\d+(?:\.\d+)?)\s*$/u.exec(e);
	if (!t) return null;
	let n = Number(t[1]), r = Number(t[2]);
	return Math.abs(n) <= 90 && Math.abs(r) <= 180 ? {
		lat: n,
		lng: r
	} : null;
}
function h(e, t, n, r) {
	let i = r[t], a = r[n];
	return i === void 0 || a === void 0 ? e : e * i / a;
}
function g(e) {
	let t = {};
	for (let n of e.split("\n")) {
		let e = n.indexOf("=");
		e > 0 && (t[n.slice(0, e).trim()] = n.slice(e + 1).trim());
	}
	return t;
}
function _(e) {
	return Object.entries(e).map(([e, t]) => `${e}=${String(t)}`).join("\n");
}
function v(e, t) {
	return JSON.stringify(e) === JSON.stringify(t);
}
function y(e) {
	let t = {
		a: "á",
		e: "é",
		i: "í",
		o: "ó",
		u: "ú"
	};
	return `[${e.replace(/[aeiou]/gu, (e) => t[e])}~~]`;
}
function b(e) {
	return e == null ? "" : typeof e == "string" ? e : typeof e == "object" ? JSON.stringify(e) : typeof e == "number" || typeof e == "boolean" || typeof e == "bigint" ? String(e) : "";
}
export { s as _, a, u as c, d, l as f, y as g, g as h, v as i, c as l, m, h as n, p as o, f as p, n as r, _ as s, t, r as u, b as v, i as y };
