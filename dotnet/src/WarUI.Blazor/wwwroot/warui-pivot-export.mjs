// packages/components/dist/components/pivot-grid/pivot-export.js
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
function l(e, t, n, r = e.rows) {
	let i = t.shape ?? "flat";
	if (i === "state") return n;
	let a = (e.headers.length ? (e.headers[e.headers.length - 1] ?? []).slice(e.labelCols) : []).map((t, n) => e.headers.map((t) => t[e.labelCols + n] ?? "").filter(Boolean)), o;
	if (i === "flat") {
		let t = [];
		for (let n of r) n.values.forEach((r, i) => t.push({
			rowPath: n.path,
			columnPath: a[i] ?? [],
			field: e.fieldIds[n.valueIdx[i] ?? 0] ?? "",
			value: r,
			kind: n.kind
		}));
		o = { cells: t };
	} else if (i === "tree") {
		let e = [], t = /* @__PURE__ */ new Map(), n = (r) => {
			let i = r.join("\0"), a = t.get(i);
			if (a) return a;
			let o = {
				label: r[r.length - 1] ?? "",
				kind: "subtotal",
				values: [],
				children: []
			};
			t.set(i, o);
			let s = r.length > 1 ? n(r.slice(0, -1)) : void 0;
			return (s ? s.children : e).push(o), o;
		};
		for (let t of r) {
			if (!t.path.length) {
				e.push({
					label: t.labels.find(Boolean) ?? "",
					kind: t.kind,
					values: t.values,
					children: []
				});
				continue;
			}
			let r = n(t.path);
			r.kind = t.kind, r.values = t.values;
		}
		o = { rows: e };
	} else o = {};
	return t.includeConfig ? {
		config: n,
		...o
	} : o;
}
var u = (e, t, n) => "FF" + [
	e,
	t,
	n
].map((e) => Math.round(e).toString(16).toUpperCase().padStart(2, "0")).join("");
async function d(e, t, n, r, i) {
	let a = Math.max(1, t);
	r(0);
	for (let t = 0; t < e; t += a) {
		if (n?.aborted) throw new DOMException("Export aborted", "AbortError");
		i(t, Math.min(e, t + a)), r(Math.min(1, (t + a) / Math.max(1, e))), await new Promise((e) => setTimeout(e, 0));
	}
	if (n?.aborted) throw new DOMException("Export aborted", "AbortError");
	r(1);
}
export { d as a, s as c, l as i, o as l, u as n, a as o, c as r, r as s, e as t };
