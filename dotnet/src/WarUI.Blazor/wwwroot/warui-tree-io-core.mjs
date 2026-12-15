// packages/components/dist/components/tree-grid/tree-aliases.js
var e = {
	exportChunkSize: "chunkSize",
	exportCsvOptions: "csv",
	exportFileName: "fileName",
	exportScope: "scope",
	exportValueMode: "valueMode"
}, t = {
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
}, n = {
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
}, r = {
	"export-progress": "onExportProgress",
	"export-complete": "onExportComplete",
	"export-error": "onExportError",
	"import-complete": "onImportComplete",
	"before-print": "onBeforePrint",
	"after-print": "onAfterPrint",
	"value-sanitized": "onValueSanitized"
};
function i(e, t) {
	let n = e, r = {};
	for (let [e, i] of Object.entries(t)) n[e] !== void 0 && (r[i] = n[e]);
	return r;
}
var a = class {
	grid;
	static properties = Object.fromEntries([
		...Object.keys(e),
		...Object.keys(t),
		...Object.keys(n),
		"stateParts",
		...Object.values(r)
	].map((e) => [e, { attribute: !1 }]));
	constructor(e) {
		this.grid = e;
		for (let [t, n] of Object.entries(r)) e.addEventListener(`war-${t}`, (t) => {
			let r = e[n];
			typeof r == "function" && r(t.detail);
		});
	}
}, o = (e) => e == null ? "" : typeof e == "object" ? JSON.stringify(e) : e.toString();
function s(e) {
	let t = e.delimiter ?? ",", n = e.quoteChar ?? "\"";
	if ([...t].length !== 1) return "delimiter must be exactly one character";
	if ([...n].length !== 1) return "quoteChar must be exactly one character";
	if (t === n) return "delimiter and quoteChar must differ";
	if (t === "\n" || t === "\r") return "delimiter cannot be a line break";
}
function c(e, t) {
	let n = t.delimiter ?? ",", r = t.quoteChar ?? "\"", i = t.lineEnding === "crlf" || t.lineEnding === "\r\n" ? "\r\n" : "\n", a = !!t.quoteAll, s = (e) => {
		if (e == null) return a ? r + r : "";
		let t = typeof e == "string" ? e : o(e);
		return a || t.includes(n) || t.includes(r) || t.includes("\n") || t.includes("\r") ? r + t.split(r).join(r + r) + r : t;
	}, c = [];
	for (let t of e) c.push(t.map(s).join(n));
	return (t.includeBom ? "﻿" : "") + c.join(i);
}
function l(e, t = ",", n = "\"") {
	let r = e.charCodeAt(0) === 65279 ? e.slice(1) : e, i = [], a = [], o = "", s = !1, c = !1;
	for (let e = 0; e < r.length; e++) {
		let l = r[e];
		s ? l === n ? r[e + 1] === n ? (o += n, e++) : s = !1 : o += l : l === n ? (s = !0, c = !0) : l === t ? (a.push(o), o = "", c = !0) : l === "\n" || l === "\r" ? (l === "\r" && r[e + 1] === "\n" && e++, (c || o !== "" || a.length) && (a.push(o), i.push(a)), a = [], o = "", c = !1) : (o += l, c = !0);
	}
	return (c || o !== "" || a.length) && (a.push(o), i.push(a)), i;
}
function u(e) {
	let t = e.replace(/^\uFEFF/, "").split(/\r?\n/).slice(0, 5), n = ",", r = -1;
	for (let e of [
		",",
		";",
		"	",
		"|"
	]) {
		let i = t.filter((e) => e).map((t) => l(t, e)[0]?.length ?? 0);
		if (!i.length || i[0] < 2) continue;
		let a = i[0] * (i.every((e) => e === i[0]) ? 100 : 1);
		a > r && (r = a, n = e);
	}
	return n;
}
var d = [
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
function f(e) {
	let t = e.replace(/^[ \u00A0]+/, "");
	return !!t && d.includes(t[0]);
}
var p;
function m(e) {
	if (!p) {
		p = /* @__PURE__ */ new Uint32Array(256);
		for (let e = 0; e < 256; e++) {
			let t = e;
			for (let e = 0; e < 8; e++) t = t & 1 ? 0xedb88320 ^ t >>> 1 : t >>> 1;
			p[e] = t >>> 0;
		}
	}
	let t = 0xffffffff;
	for (let n = 0; n < e.length; n++) t = p[(t ^ e[n]) & 255] ^ t >>> 8;
	return (t ^ 0xffffffff) >>> 0;
}
function h(e) {
	let t = new TextEncoder(), n = [], r = [], i = 0, a = (e) => [e & 255, e >>> 8 & 255], o = (e) => [
		e & 255,
		e >>> 8 & 255,
		e >>> 16 & 255,
		e >>> 24 & 255
	];
	for (let [s, c] of Object.entries(e)) {
		let e = t.encode(s), l = t.encode(c), u = m(l), d = Uint8Array.from([
			...o(67324752),
			...a(20),
			...a(2048),
			...a(0),
			...a(0),
			...a(33),
			...o(u),
			...o(l.length),
			...o(l.length),
			...a(e.length),
			...a(0),
			...e
		]);
		n.push(d, l), r.push(Uint8Array.from([
			...o(33639248),
			...a(20),
			...a(20),
			...a(2048),
			...a(0),
			...a(0),
			...a(33),
			...o(u),
			...o(l.length),
			...o(l.length),
			...a(e.length),
			...a(0),
			...a(0),
			...a(0),
			...a(0),
			...o(0),
			...o(i),
			...e
		])), i += d.length + l.length;
	}
	let s = r.reduce((e, t) => e + t.length, 0), c = Uint8Array.from([
		...o(0x6054b50),
		...a(0),
		...a(0),
		...a(r.length),
		...a(r.length),
		...o(s),
		...o(i),
		...a(0)
	]), l = [
		...n,
		...r,
		c
	], u = new Uint8Array(l.reduce((e, t) => e + t.length, 0)), d = 0;
	for (let e of l) u.set(e, d), d += e.length;
	return u;
}
var g = 1048576, _ = 32767, v = (e) => e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"), y = (e) => e.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
function b(e) {
	let t = e.replace(/[\\/?*[\]:]/g, "_").replace(/^'+|'+$/g, "");
	return t ||= "Sheet1", t.length > 31 && (t = t.slice(0, 31)), {
		name: t,
		changed: t !== e
	};
}
function x(e) {
	let t = "";
	for (let n = e + 1; n > 0; n = Math.floor((n - 1) / 26)) t = String.fromCharCode(65 + (n - 1) % 26) + t;
	return t;
}
var S = /^[#0?.,%$€£¥\s"'()\\/:\-+_*@\w;]*$/, C = (e) => e === "General" || S.test(e.replace(/\[[^\]]*\]/g, "")) && e.length < 255;
function w(e) {
	let t = e.getTime();
	if (Number.isNaN(t)) return;
	let n = t / 864e5 + 25569;
	return n < 61 ? void 0 : n;
}
function T(e) {
	let t = [], n = /* @__PURE__ */ new Map(), r = ["<xf numFmtId=\"0\" fontId=\"0\" fillId=\"0\" borderId=\"0\"/>"], i = /* @__PURE__ */ new Map([["{}", 0]]), a = ["<font><sz val=\"11\"/><name val=\"Calibri\"/></font>"], s = /* @__PURE__ */ new Map([["{}", 0]]), c = ["<fill><patternFill patternType=\"none\"/></fill>", "<fill><patternFill patternType=\"gray125\"/></fill>"], l = /* @__PURE__ */ new Map(), u = (e) => {
		if (!e) return 0;
		let o = {};
		for (let t of Object.keys(e).sort()) e[t] !== void 0 && (o[t] = e[t]);
		let u = JSON.stringify(o), d = i.get(u);
		if (d !== void 0) return d;
		let f = 0;
		o.numFmt && (C(o.numFmt) ? o.numFmt !== "General" && (n.has(o.numFmt) || n.set(o.numFmt, 164 + n.size), f = n.get(o.numFmt)) : t.push(`invalid number format "${o.numFmt}", using General`));
		let p = JSON.stringify([
			o.bold,
			o.italic,
			o.fontColor
		]), m = s.get(p);
		m === void 0 && (m = a.length, s.set(p, m), a.push(`<font>${o.bold ? "<b/>" : ""}${o.italic ? "<i/>" : ""}<sz val="11"/>${o.fontColor ? `<color rgb="${v(o.fontColor)}"/>` : ""}<name val="Calibri"/></font>`));
		let h = 0;
		if (o.fill) {
			let e = l.get(o.fill);
			e === void 0 && (e = c.length, l.set(o.fill, e), c.push(`<fill><patternFill patternType="solid"><fgColor rgb="${v(o.fill)}"/></patternFill></fill>`)), h = e;
		}
		let g = o.indent || o.align || o.wrap ? `<alignment${o.align ? ` horizontal="${o.align}"` : o.indent ? " horizontal=\"left\"" : ""}${o.indent ? ` indent="${o.indent}"` : ""}${o.wrap ? " wrapText=\"1\"" : ""}/>` : "", _ = r.length;
		return r.push(`<xf numFmtId="${f}" fontId="${m}" fillId="${h}" borderId="0"${f ? " applyNumberFormat=\"1\"" : ""}${m ? " applyFont=\"1\"" : ""}${h ? " applyFill=\"1\"" : ""}${g ? " applyAlignment=\"1\">" + g + "</xf>" : "/>"}`), i.set(u, _), _;
	}, d = (e, t) => e && t ? {
		...e,
		...t
	} : t ?? e, f = [], p = 0;
	e.rows.forEach((n, r) => {
		let i = [];
		n.cells.forEach((e, a) => {
			let s = x(a) + String(r + 1), c = u(d(n.style, e.style)), l = c ? ` s="${c}"` : "", f = e.v;
			if (e.t === "f") {
				let t = typeof e.cached == "number" && Number.isFinite(e.cached) ? `<v>${e.cached}</v>` : "";
				i.push(`<c r="${s}"${l}><f>${v(o(f))}</f>${t}</c>`);
				return;
			}
			if (f == null || f === "") {
				c && i.push(`<c r="${s}"${l}/>`);
				return;
			}
			if (e.t === "n" || e.t === void 0 && typeof f == "number") {
				typeof f == "number" && Number.isFinite(f) ? i.push(`<c r="${s}"${l}><v>${f}</v></c>`) : c && i.push(`<c r="${s}"${l}/>`);
				return;
			}
			if (e.t === "b" || typeof f == "boolean") {
				i.push(`<c r="${s}"${l} t="b"><v>${+!!f}</v></c>`);
				return;
			}
			if (e.t === "d" && f instanceof Date) {
				let e = w(f);
				if (e === void 0) {
					let e = Number.isNaN(f.getTime()) ? "" : f.toISOString();
					e ? i.push(`<c r="${s}"${l} t="inlineStr"><is><t>${v(e)}</t></is></c>`) : c && i.push(`<c r="${s}"${l}/>`);
				} else i.push(`<c r="${s}"${l}><v>${e}</v></c>`);
				return;
			}
			let p = y(o(f));
			p.length > 32767 && (t.push(`cell ${s} truncated to ${_} characters`), p = p.slice(0, _)), i.push(`<c r="${s}"${l} t="inlineStr"><is><t xml:space="preserve">${v(p)}</t></is></c>`);
		});
		let a = e.outline ? Math.min(7, n.outline ?? 0) : 0;
		p = Math.max(p, a), f.push(`<row r="${r + 1}"${a ? ` outlineLevel="${a}"` : ""}${n.hidden ? " hidden=\"1\"" : ""}${n.collapsed ? " collapsed=\"1\"" : ""}>${i.join("")}</row>`);
	});
	let m = e.widths?.length ? `<cols>${e.widths.map((e, t) => `<col min="${t + 1}" max="${t + 1}" width="${e}" customWidth="1"/>`).join("")}</cols>` : "", g = e.freezeHeader ? "<sheetViews><sheetView workbookViewId=\"0\"><pane ySplit=\"1\" topLeftCell=\"A2\" activePane=\"bottomLeft\" state=\"frozen\"/></sheetView></sheetViews>" : "<sheetViews><sheetView workbookViewId=\"0\"/></sheetViews>", b = `<sheetPr><outlinePr summaryBelow="${e.summaryBelow === !1 ? 0 : 1}" summaryRight="1"/></sheetPr>`, S = n.size ? `<numFmts count="${n.size}">${[...n].map(([e, t]) => `<numFmt numFmtId="${t}" formatCode="${v(e)}"/>`).join("")}</numFmts>` : "", T = "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>\n", E = "http://schemas.openxmlformats.org/spreadsheetml/2006/main", D = `${T}<worksheet xmlns="${E}">${b}${p ? `<sheetFormatPr defaultRowHeight="15" outlineLevelRow="${p}"/>` : ""}${g}${m}<sheetData>${f.join("")}</sheetData></worksheet>`, O = `${T}<styleSheet xmlns="${E}">${S}<fonts count="${a.length}">${a.join("")}</fonts><fills count="${c.length}">${c.join("")}</fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${r.length}">${r.join("")}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`, k = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
	return {
		bytes: h({
			"[Content_Types].xml": `${T}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
			"_rels/.rels": `${T}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${k}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
			"xl/workbook.xml": `${T}<workbook xmlns="${E}" xmlns:r="${k}"><sheets><sheet name="${v(e.name)}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
			"xl/_rels/workbook.xml.rels": `${T}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${k}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${k}/styles" Target="styles.xml"/></Relationships>`,
			"xl/styles.xml": O,
			"xl/worksheets/sheet1.xml": D
		}),
		warnings: t,
		styleCount: r.length
	};
}
function E(e, t) {
	let n = e.trim();
	if (!n) return;
	let r = ",", i = ".";
	try {
		let e = new Intl.NumberFormat(t ?? "en-US").formatToParts(12345.6);
		r = e.find((e) => e.type === "group")?.value ?? ",", i = e.find((e) => e.type === "decimal")?.value ?? ".";
	} catch {}
	let a = n.split(r.replace(/\u00A0|\u202F/, " ")).join("").split(r).join("").replace(i, ".");
	if (/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(a.replace(/\s/g, ""))) return Number(a.replace(/\s/g, ""));
}
function D(e, t = ["YYYY-MM-DD"]) {
	let n = e.trim();
	if (/^\d{4}-\d{2}-\d{2}T/.test(n)) {
		let e = new Date(n);
		return Number.isNaN(e.getTime()) ? void 0 : e;
	}
	for (let e of t) {
		let t = [], r = RegExp("^" + e.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&").replace(/YYYY|MM|DD/g, (e) => (t.push(e), e === "YYYY" ? "(\\d{4})" : "(\\d{1,2})")) + "$").exec(n);
		if (!r) continue;
		let i = 0, a = 0, o = 0;
		t.forEach((e, t) => {
			let n = Number(r[t + 1]);
			e === "YYYY" ? i = n : e === "MM" ? a = n : o = n;
		});
		let s = new Date(Date.UTC(i, a - 1, o));
		if (s.getUTCFullYear() === i && s.getUTCMonth() === a - 1 && s.getUTCDate() === o) return s;
	}
}
export { c as a, D as c, o as d, e as f, i as g, a as h, l as i, E as l, n as m, T as n, u as o, t as p, s as r, f as s, g as t, b as u };
