// packages/components/dist/components/pivot-grid/pivot-export-names.js
var e = {
	csv: "text/csv;charset=utf-8",
	xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
	json: "application/json",
	pdf: "application/pdf"
}, t = {
	csv: "csv",
	xlsx: "xlsx",
	json: "json",
	pdf: "pdf"
}, n = (e, t = 2) => String(e).padStart(t, "0");
function r(e, t = "yyyy-MM-dd") {
	return t.replace("yyyy", n(e.getUTCFullYear(), 4)).replace("MM", n(e.getUTCMonth() + 1)).replace("dd", n(e.getUTCDate())).replace("HH", n(e.getUTCHours())).replace("mm", n(e.getUTCMinutes())).replace("ss", n(e.getUTCSeconds()));
}
var i = (e) => e.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_").trim() || "pivot";
function a(e, n, a, o = /* @__PURE__ */ new Date()) {
	let s = n.scope ?? "visible", c = i((n.fileName ?? n.fileNameTemplate ?? "{title}").replace(/\{title\}/g, a).replace(/\{date\}/g, r(o, n.dateFormat)).replace(/\{format\}/g, e).replace(/\{scope\}/g, s));
	return c.toLowerCase().endsWith(`.${t[e]}`) ? c : `${c}.${t[e]}`;
}
var o = (e) => new TextEncoder().encode(e);
// packages/components/dist/components/pivot-grid/pivot-export-csv.js
function s(e) {
	return typeof e == "number" && Number.isFinite(e);
}
function c(e, t, n = e.rows) {
	let r = t.delimiter ?? ",", i = t.lineEnding === "crlf" ? "\r\n" : "\n", a = t.valueMode ?? "raw", o = t.quoteMode ?? "minimal", s = (e) => {
		if (e === null) return o === "all" ? "\"\"" : "";
		let t = String(e);
		return o === "all" || o === "nonNumeric" && typeof e == "string" || t.includes(r) || /["\r\n]/.test(t) ? `"${t.replace(/"/g, "\"\"")}"` : t;
	}, c = [], l = t.headerMode ?? "multi";
	if (l === "multi") for (let t of e.headers) c.push(t.map(s).join(r));
	else if (l === "flattened" && e.headers.length) {
		let t = e.headers[0]?.length ?? 0, n = Array.from({ length: t }, (t, n) => {
			let r = [];
			for (let t of e.headers) {
				let e = t[n] ?? "";
				e && r[r.length - 1] !== e && r.push(e);
			}
			return r.join(" / ");
		});
		c.push(n.map(s).join(r));
	}
	for (let e of n) {
		let t = a === "formatted" ? e.formatted : e.values;
		c.push([...e.labels, ...t].map(s).join(r));
	}
	return (t.includeBom ? "﻿" : "") + c.join(i);
}
export { o as a, r as i, s as n, a as o, e as r, c as t };
