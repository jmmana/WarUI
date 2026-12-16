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
function i(e, t = {}) {
	let i = e.cloneNode(!0), a = [...e.querySelectorAll("*")];
	i.querySelectorAll("*").forEach((e, t) => {
		let r = getComputedStyle(a[t]), i = n.map((e) => [e, r.getPropertyValue(e)]).filter(([, e]) => e).map(([e, t]) => `${e}:${t}`).join(";");
		e.setAttribute("style", i);
		for (let t of [
			"tabindex",
			"part",
			"class"
		]) e.removeAttribute(t);
	}), t.includeAnnotations === !1 && i.querySelectorAll("[data-annotation]").forEach((e) => e.remove());
	let o = Number(e.getAttribute("width")), s = Number(e.getAttribute("height")), c = (e, t) => {
		let n = i.ownerDocument.createElementNS(r, e);
		for (let [e, r] of Object.entries(t)) n.setAttribute(e, r);
		return n;
	}, l = (t, n) => {
		let r = c("text", {
			x: "8",
			y: String(n),
			style: `font:600 14px sans-serif;fill:${getComputedStyle(e).color}`
		});
		r.textContent = t, i.append(r);
	}, u = t.title ? 24 : 0;
	if (t.title) {
		let e = c("g", { transform: `translate(0,${u})` });
		e.append(...i.childNodes), i.append(e), l(t.title, 18);
	}
	s += u + (t.caption ? 24 : 0), t.caption && l(t.caption, s - 8), t.background && t.background !== "transparent" && i.prepend(c("rect", {
		width: "100%",
		height: "100%",
		fill: t.background
	})), i.setAttribute("role", t.svg?.role ?? "img");
	let d = i.querySelector("desc");
	return d && t.accessibility?.description && (d.textContent = t.accessibility.description), i.setAttribute("xmlns", r), i.setAttribute("height", String(s)), i.setAttribute("viewBox", `0 0 ${o} ${s}`), i.removeAttribute("style"), i.removeAttribute("class"), new XMLSerializer().serializeToString(i);
}
export { t as n, i as r, e as t };
