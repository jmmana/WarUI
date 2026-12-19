// packages/components/dist/components/tree-grid/tree-model-support.js
var e = (e, t) => {
	if (typeof e != "object" || !e) return;
	let n = e[t];
	if (n !== void 0 || !t.includes(".")) return n;
	let r = e;
	for (let e of t.split(".")) {
		if (typeof r != "object" || !r) return;
		r = r[e];
	}
	return r;
}, t = e, n = (e) => typeof e == "string" ? e : typeof e == "object" && e ? JSON.stringify(e) : String(e), r = (e) => typeof e == "object" && !!e && typeof e[Symbol.iterator] == "function", i = "__orphans__", a = {
	exportChunkSize: "chunkSize",
	exportCsvOptions: "csv",
	exportFileName: "fileName",
	exportScope: "scope",
	exportValueMode: "valueMode"
}, o = {
	importChildrenKey: "childrenKey",
	importColumnMap: "columnMap",
	importDateFormats: "dateFormats",
	importDelimiter: "delimiter",
	importFieldMap: "fieldMap",
	importHasHeader: "hasHeader",
	importHierarchyMode: "hierarchyMode",
	importIdField: "idField",
	importLocale: "locale",
	importMode: "mode",
	importParentIdField: "parentIdField",
	importShape: "shape",
	importValidation: "validation"
}, s = {
	printClass: "className",
	printExpandAll: "expandAll",
	printFitToWidth: "fitToWidth",
	printFontScale: "fontScale",
	printFooterTemplate: "footerTemplate",
	printHeaderTemplate: "headerTemplate",
	printHideColumns: "hideColumns",
	printOrientation: "orientation",
	printPaperSize: "paperSize",
	printScope: "scope",
	printTitle: "title"
}, c = {
	"export-progress": "onExportProgress",
	"export-complete": "onExportComplete",
	"export-error": "onExportError",
	"import-complete": "onImportComplete",
	"before-print": "onBeforePrint",
	"after-print": "onAfterPrint",
	"value-sanitized": "onValueSanitized"
};
function l(e, t) {
	let n = e, r = {};
	for (let [e, i] of Object.entries(t)) n[e] !== void 0 && (r[i] = n[e]);
	return r;
}
var u = class {
	grid;
	static properties = Object.fromEntries([
		...Object.keys(a),
		...Object.keys(o),
		...Object.keys(s),
		"stateParts",
		...Object.values(c)
	].map((e) => [e, { attribute: !1 }]));
	constructor(e) {
		this.grid = e;
		for (let [t, n] of Object.entries(c)) e.addEventListener(`war-${t}`, (t) => {
			let r = e[n];
			typeof r == "function" && r(t.detail);
		});
	}
}, d = (e) => e == null ? "" : typeof e == "object" ? JSON.stringify(e) : e.toString();
function f(e) {
	let t = e.delimiter ?? ",", n = e.quoteChar ?? "\"";
	if ([...t].length !== 1) return "delimiter must be exactly one character";
	if ([...n].length !== 1) return "quoteChar must be exactly one character";
	if (t === n) return "delimiter and quoteChar must differ";
	if (t === "\n" || t === "\r") return "delimiter cannot be a line break";
}
function p(e, t) {
	let n = t.delimiter ?? ",", r = t.quoteChar ?? "\"", i = t.lineEnding === "crlf" || t.lineEnding === "\r\n" ? "\r\n" : "\n", a = !!t.quoteAll, o = (e) => {
		if (e == null) return a ? r + r : "";
		let t = typeof e == "string" ? e : d(e);
		return a || t.includes(n) || t.includes(r) || t.includes("\n") || t.includes("\r") ? r + t.split(r).join(r + r) + r : t;
	}, s = [];
	for (let t of e) s.push(t.map(o).join(n));
	return (t.includeBom ? "﻿" : "") + s.join(i);
}
function m(e, t = ",", n = "\"") {
	let r = e.charCodeAt(0) === 65279 ? e.slice(1) : e, i = [], a = [], o = "", s = !1, c = !1;
	for (let e = 0; e < r.length; e++) {
		let l = r[e];
		s ? l === n ? r[e + 1] === n ? (o += n, e++) : s = !1 : o += l : l === n ? (s = !0, c = !0) : l === t ? (a.push(o), o = "", c = !0) : l === "\n" || l === "\r" ? (l === "\r" && r[e + 1] === "\n" && e++, (c || o !== "" || a.length) && (a.push(o), i.push(a)), a = [], o = "", c = !1) : (o += l, c = !0);
	}
	return (c || o !== "" || a.length) && (a.push(o), i.push(a)), i;
}
function h(e) {
	let t = e.replace(/^\uFEFF/, "").split(/\r?\n/).slice(0, 5), n = ",", r = -1;
	for (let e of [
		",",
		";",
		"	",
		"|"
	]) {
		let i = t.filter((e) => e).map((t) => m(t, e)[0]?.length ?? 0);
		if (!i.length || i[0] < 2) continue;
		let a = i[0] * (i.every((e) => e === i[0]) ? 100 : 1);
		a > r && (r = a, n = e);
	}
	return n;
}
var g = [
	"=",
	"+",
	"-",
	"@",
	"	",
	"\r",
	"＝",
	"＋",
	"－",
	"＠"
];
function _(e) {
	let t = e.replace(/^[ \u00A0]+/, "");
	return !!t && g.includes(t[0]);
}
export { _ as a, o as c, l as d, i as f, n as g, t as h, h as i, s as l, e as m, m as n, d as o, r as p, p as r, a as s, f as t, u };
