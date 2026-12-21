// packages/components/dist/components/bar-chart/bar-chart-serialize.js
function e(e, t, n = {}) {
	let r = n.delimiter ?? ",", i = (e) => {
		if (e == null) return "";
		if (typeof e == "number" && n.numberFormatter) {
			let t = n.numberFormatter(e);
			return t.includes(r) ? `"${t}"` : t;
		}
		let t = typeof e == "number" ? String(e) : `${e}`;
		return typeof e != "number" && n.escapeFormulas !== !1 && /^[=+\-@\t\r]/.test(t) && (t = `'${t}`), t.includes(r) || /["\r\n]/.test(t) ? `"${t.replaceAll("\"", "\"\"")}"` : t;
	}, a = n.valueFormatter, o = (e) => a ? e.values.map((e) => e === null ? e : a(e)) : e.values, s = [e, ...t.map((e) => [e.category, ...o(e)])].map((e) => e.map(i).join(r));
	return `${n.bom ? "﻿" : ""}${s.join("\r\n")}`;
}
function t(e, t) {
	return JSON.stringify(t.map((t) => Object.fromEntries([t.category, ...t.values].map((t, n) => [e[n], t]))), null, 2);
}
var n = [
	"fill",
	"stroke",
	"stroke-width",
	"stroke-dasharray",
	"opacity",
	"font-family",
	"font-size",
	"font-weight",
	"filter"
], r = "http://www.w3.org/2000/svg";
function i(e, t) {
	let r = [...e.querySelectorAll("*")];
	t.querySelectorAll("*").forEach((e, t) => {
		let i = getComputedStyle(r[t]), a = n.map((e) => [e, i.getPropertyValue(e)]).filter(([, e]) => e).map(([e, t]) => `${e}:${t}`).join(";");
		e.setAttribute("style", a);
		for (let t of [
			"tabindex",
			"part",
			"class"
		]) e.removeAttribute(t);
	});
}
function a(e, t, n) {
	let i = e.createElementNS(r, t);
	for (let [e, t] of Object.entries(n)) i.setAttribute(e, t);
	return i;
}
function o(e, t, n) {
	let r = (e, n) => a(t.ownerDocument, e, n), i = (n, i) => {
		let a = r("text", {
			x: "8",
			y: String(i),
			style: `font:600 14px sans-serif;fill:${getComputedStyle(e).color}`
		});
		a.textContent = n, t.append(a);
	}, o = n.title ? 24 : 0;
	if (n.title) {
		let e = r("g", { transform: `translate(0,${o})` });
		e.append(...t.childNodes), t.append(e), i(n.title, 18);
	}
	let s = Number(e.getAttribute("height")) + o + (n.caption ? 24 : 0);
	return n.caption && i(n.caption, s - 8), n.background && n.background !== "transparent" && t.prepend(r("rect", {
		width: "100%",
		height: "100%",
		fill: n.background
	})), s;
}
function s(e, t = {}) {
	let n = e.cloneNode(!0);
	i(e, n), t.includeAnnotations === !1 && n.querySelectorAll("[data-annotation]").forEach((e) => e.remove());
	let a = Number(e.getAttribute("width")), s = o(e, n, t);
	n.setAttribute("role", t.svg?.role ?? "img");
	let c = n.querySelector("desc");
	return c && t.accessibility?.description && (c.textContent = t.accessibility.description), n.setAttribute("xmlns", r), n.setAttribute("height", String(s)), n.setAttribute("viewBox", `0 0 ${a} ${s}`), n.removeAttribute("style"), n.removeAttribute("class"), new XMLSerializer().serializeToString(n);
}
export { e as n, t as r, s as t };
