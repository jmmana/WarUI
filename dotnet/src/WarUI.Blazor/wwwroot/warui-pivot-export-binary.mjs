import { n as e, t } from "./warui-crc32.mjs";
import { a as n, i as r, n as i } from "./warui-pivot-export-csv.mjs";
// packages/components/dist/components/pivot-grid/pivot-export-zip.js
var a = (e) => [e & 255, e >>> 8 & 255], o = (e) => [
	e & 255,
	e >>> 8 & 255,
	e >>> 16 & 255,
	e >>> 24 & 255
];
function s(e, r) {
	let i = [...n(e.name)], s = t(e.data);
	return {
		head: [
			...o(67324752),
			...a(20),
			...a(2048),
			...a(0),
			...a(0),
			...a(33),
			...o(s),
			...o(e.data.length),
			...o(e.data.length),
			...a(i.length),
			...a(0),
			...i
		],
		central: [
			...o(33639248),
			...a(20),
			...a(20),
			...a(2048),
			...a(0),
			...a(0),
			...a(33),
			...o(s),
			...o(e.data.length),
			...o(e.data.length),
			...a(i.length),
			...a(0),
			...a(0),
			...a(0),
			...a(0),
			...o(0),
			...o(r),
			...i
		]
	};
}
function c(e) {
	let t = [], n = [], r = [], i = 0;
	for (let a of e) {
		let e = s(a, i);
		t.push(e.head), r.push(a.data), n.push(e.central), i += e.head.length + a.data.length;
	}
	let c = n.flat(), l = [
		...o(0x6054b50),
		...a(0),
		...a(0),
		...a(e.length),
		...a(e.length),
		...o(c.length),
		...o(i),
		...a(0)
	], u = new Uint8Array(i + c.length + l.length), d = 0;
	return t.forEach((e, t) => {
		u.set(e, d), d += e.length;
		let n = r[t];
		u.set(n, d), d += n.length;
	}), u.set(c, d), u.set(l, d + c.length), u;
}
// packages/components/dist/components/pivot-grid/pivot-export-cells.js
var l = (e) => e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ""), u = (e) => {
	let t = e + 1, n = "";
	for (; t > 0;) {
		let e = (t - 1) % 26;
		n = String.fromCharCode(65 + e) + n, t = Math.floor((t - 1) / 26);
	}
	return n;
}, d = (e, t) => `${u(t)}${e + 1}`;
function f(e) {
	return e.getTime() / 864e5 + 25569;
}
var p = /^(\d{4})-(\d{2})-(\d{2})$/;
function m(e) {
	return e.join(",");
}
// packages/components/dist/components/pivot-grid/pivot-export-xlsx-summaries.js
function h(e, t) {
	let n = [...e], r = (e, t) => e.kind === "value" && t.length > 0 && t.every((t, n) => e.path[n] === t);
	for (let e = 0; e < n.length; e++) {
		let i = n[e];
		if (i.kind !== "subtotal") continue;
		let a = e;
		for (; a > 0 && r(n[a - 1], i.path);) a--;
		let o = e;
		for (; o + 1 < n.length && r(n[o + 1], i.path);) o++;
		t === "above" && a < e ? (n.splice(e, 1), n.splice(a, 0, i)) : t === "below" && o > e && (n.splice(e, 1), n.splice(o, 0, i));
	}
	return n;
}
// packages/components/dist/components/pivot-grid/pivot-export-xlsx-styles.js
var g = {
	General: 0,
	0: 1,
	"0.00": 2,
	"#,##0": 3,
	"#,##0.00": 4,
	"0%": 9,
	"0.00%": 10
}, _ = class {
	fmts = [];
	xfs = [{
		numFmt: "General",
		bold: !1,
		indent: 0
	}];
	fills = [];
	id(e) {
		let t = {
			numFmt: "General",
			bold: !1,
			indent: 0,
			...e
		}, n = JSON.stringify(t), r = this.xfs.findIndex((e) => JSON.stringify(e) === n);
		return r >= 0 ? r : (this.xfs.push(t), this.xfs.length - 1);
	}
	resolveNumberFormatId(e) {
		let t = g[e];
		if (t !== void 0) return t;
		/^yyyy-mm-dd$/.test(e) && !this.fmts.includes(e) && this.fmts.push(e);
		let n = this.fmts.indexOf(e);
		return n < 0 && (this.fmts.push(e), n = this.fmts.length - 1), 164 + n;
	}
	resolveFillId(e) {
		if (!e) return 0;
		let t = this.fills.indexOf(e);
		return t < 0 && (this.fills.push(e), t = this.fills.length - 1), t + 2;
	}
	createXfXml(e) {
		let t = this.resolveNumberFormatId(e.numFmt), n = this.resolveFillId(e.fill), r = e.indent || e.halign ? `<alignment${e.halign ? ` horizontal="${e.halign}"` : ""}${e.indent ? ` indent="${e.indent}"` : ""}/>` : "";
		return `<xf numFmtId="${t}" fontId="${+!!e.bold}" fillId="${n}" borderId="0" xfId="0" applyNumberFormat="1"${e.bold ? " applyFont=\"1\"" : ""}${n ? " applyFill=\"1\"" : ""}${r ? " applyAlignment=\"1\">" + r + "</xf>" : "/>"}`;
	}
	xml() {
		let e = this.xfs.map((e) => this.createXfXml(e)), t = [...this.fmts];
		return "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><styleSheet xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\">" + (t.length ? `<numFmts count="${t.length}">${t.map((e, t) => `<numFmt numFmtId="${164 + t}" formatCode="${l(e)}"/>`).join("")}</numFmts>` : "") + `<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="${this.fills.length + 2}"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${this.fills.map((e) => `<fill><patternFill patternType="solid"><fgColor rgb="${e}"/><bgColor indexed="64"/></patternFill></fill>`).join("")}</fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${e.length}">${e.join("")}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
	}
}, v = {
	sum: "SUM",
	count: "SUM",
	min: "MIN",
	max: "MAX",
	average: "AVERAGE",
	avg: "AVERAGE"
};
function y(e, t, n) {
	let r = [], i = [];
	if (e.headers.forEach((e, t) => {
		r[t] = e.map((e) => ({
			v: e,
			s: n
		}));
	}), t.mergeHeaders ?? !0) {
		for (let t of e.spans) if (t.rs > 1 || t.cs > 1) {
			i.push(`${d(t.r, t.c)}:${d(t.r + t.rs - 1, t.c + t.cs - 1)}`);
			for (let e = t.r; e < t.r + t.rs; e++) for (let i = t.c; i < t.c + t.cs; i++) (e !== t.r || i !== t.c) && (r[e][i] = {
				v: null,
				s: n
			});
		}
	}
	return {
		grid: r,
		merges: i
	};
}
function b(e, t) {
	let { t: n, o: r, st: i } = e, a = t.kind !== "value" && (r.styles ?? !0);
	return t.labels.map((e, o) => {
		let s = p.exec(e);
		if (s) return {
			v: f(new Date(Date.UTC(+s[1], s[2] - 1, +s[3]))),
			s: i.id({
				numFmt: "yyyy-mm-dd",
				bold: a
			}),
			date: !0
		};
		let c = r.indentLabels && o === n.labelCols - 1 ? t.depth : 0;
		return {
			v: e,
			s: i.id({
				bold: a,
				indent: c
			})
		};
	});
}
function x(e, t, n, r, i, a) {
	let { t: o, o: s, rows: c, hdrRows: l } = e, u = v[a], f = o.labelCols + i, p = [];
	c.forEach((e, t) => {
		e.kind === "value" && n.path.every((t, n) => e.path[n] === t) && p.push(d(l + t, f));
	});
	let h = u && p.length ? `${u}(${m(p)})` : void 0;
	!h && (s.formulaFallback ?? "value") === "omit" && (t.v = null);
	let g = s.exportFormula?.({
		row: l + r,
		column: f,
		kind: n.kind,
		aggregate: a,
		formula: h
	});
	g === null ? h = void 0 : typeof g == "string" && (h = g), h && (t.f = h, e.formulaCount++, s.cacheFormulaResults === !1 && (t.v = null));
}
function S(e, t, n) {
	let { t: r, o: a, st: o } = e, s = t.kind !== "value" && (a.styles ?? !0);
	return t.values.map((c, l) => {
		let u = t.valueIdx[l] ?? 0, d = a.formatMapping?.[r.fieldIds[u] ?? ""] ?? r.formats[u] ?? "General", f = t.fills?.[l], p = {
			v: c,
			s: o.id({
				numFmt: d,
				bold: s,
				...f ? { fill: f } : {}
			})
		};
		return (a.formulas ?? !1) && t.kind !== "value" && i(c) && x(e, p, t, n, l, r.aggregates[u] ?? "sum"), p;
	});
}
function C(e, t) {
	e.rows.forEach((n, r) => {
		t[e.hdrRows + r] = [...b(e, n), ...S(e, n, r)];
	});
}
// packages/components/dist/components/pivot-grid/pivot-export-xlsx-conditional.js
var w = {
	gt: "greaterThan",
	gte: "greaterThanOrEqual",
	lt: "lessThan",
	lte: "lessThanOrEqual",
	eq: "equal",
	neq: "notEqual",
	between: "between"
};
function T(t, n, r) {
	if (t.type === "colorScale") return `<conditionalFormatting sqref="${n}"><cfRule type="colorScale" priority="${r}"><colorScale><cfvo type="min"/><cfvo type="max"/><color rgb="${e(255, 255, 255)}"/><color rgb="${e(99, 190, 123)}"/></colorScale></cfRule></conditionalFormatting>`;
	if (t.type === "dataBar") return `<conditionalFormatting sqref="${n}"><cfRule type="dataBar" priority="${r}"><dataBar><cfvo type="min"/><cfvo type="max"/><color rgb="${e(99, 142, 198)}"/></dataBar></cfRule></conditionalFormatting>`;
	if (t.type === "threshold" && [
		"gt",
		"gte",
		"lt",
		"lte",
		"eq",
		"neq",
		"between"
	].includes(t.operator ?? "")) return `<conditionalFormatting sqref="${n}"><cfRule type="cellIs" priority="${r}" operator="${w[t.operator ?? "gt"]}"><formula>${t.value ?? 0}</formula>${t.operator === "between" ? `<formula>${t.value2 ?? 0}</formula>` : ""}</cfRule></conditionalFormatting>`;
}
function E(e, t, n, r, i) {
	let a = [], o = [], s = [], c = e.headers.length, l = Math.max(0, e.labelCols + (r[0]?.values.length ?? i - e.labelCols) - 1), u = 1;
	if (t.exportConditionalFormats && r.length) for (let t of n) {
		let n = T(t, `${d(c, e.labelCols)}:${d(c + r.length - 1, l)}`, u);
		n === void 0 ? s.push(t.id) : (u++, a.push(n), o.push(t.id));
	}
	return {
		cf: a,
		native: o,
		flattened: s
	};
}
// packages/components/dist/components/pivot-grid/pivot-export-xlsx-sheet.js
function D(e, t, n, r) {
	if (e.v === null && !e.f) return e.s ? `<c r="${d(t, n)}" s="${e.s}"/>` : "";
	let i = e.s ? ` s="${e.s}"` : "";
	return r[n] = Math.max(r[n] ?? 8, Math.min(48, String(e.v ?? "").length + 2)), e.f ? `<c r="${d(t, n)}"${i}><f>${l(e.f)}</f>${e.v === null ? "" : `<v>${e.v}</v>`}</c>` : typeof e.v == "number" ? `<c r="${d(t, n)}"${i}><v>${e.v}</v></c>` : `<c r="${d(t, n)}"${i} t="inlineStr"><is><t xml:space="preserve">${l(String(e.v))}</t></is></c>`;
}
function O(e, t, n, r) {
	let i = [], a = [], o = r.outline ?? !1;
	return e.forEach((e, s) => {
		let c = s - n, l = c >= 0 ? t[c] : void 0, u = [];
		o && l && l.depth > 0 && l.kind === "value" && u.push(`outlineLevel="${Math.min(7, l.depth)}"`), l?.hidden && (r.preserveCollapsedState ?? !1) && u.push("hidden=\"1\"");
		let d = e.map((e, t) => D(e, s, t, a)).join("");
		i.push(`<row r="${s + 1}"${u.length ? " " + u.join(" ") : ""}>${d}</row>`);
	}), {
		sheetRows: i,
		widths: a
	};
}
function k(e, t, n, r, i, a) {
	let o = e.headers.length, { sheetRows: s, widths: c } = O(n, r, o, t), l = t.freezeHeaders ?? !0 ? d(o, e.labelCols) : void 0;
	return {
		sheetXml: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><outlinePr summaryBelow="${+((t.outlineSummaryPosition ?? "below") === "below")}"/></sheetPr><sheetViews><sheetView workbookViewId="0"${e.rtl ? " rightToLeft=\"1\"" : ""}>${l ? `<pane xSplit="${e.labelCols}" ySplit="${o}" topLeftCell="${l}" activePane="bottomRight" state="frozen"/>` : ""}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>${c.map((e, t) => `<col min="${t + 1}" max="${t + 1}" width="${e}" customWidth="1"/>`).join("")}</cols><sheetData>${s.join("")}</sheetData>` + (i.length ? `<mergeCells count="${i.length}">${i.map((e) => `<mergeCell ref="${e}"/>`).join("")}</mergeCells>` : "") + a.join("") + "</worksheet>",
		freeze: l
	};
}
function A(e) {
	return "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><worksheet xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\"><sheetData>" + e.map((e, t) => `<row r="${t + 1}">${e.map((e, n) => e === null ? "" : typeof e == "number" ? `<c r="${d(t, n)}"><v>${e}</v></c>` : `<c r="${d(t, n)}" t="inlineStr"><is><t xml:space="preserve">${l(e)}</t></is></c>`).join("")}</row>`).join("") + "</sheetData></worksheet>";
}
// packages/components/dist/components/pivot-grid/pivot-export-xlsx-package.js
var j = "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>";
function M(e) {
	return `${j}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>` + e.map((e, t) => `<Override PartName="/xl/worksheets/sheet${t + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("") + "</Types>";
}
function N(e) {
	return `${j}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>` + e.map((e, t) => `<sheet name="${e}" sheetId="${t + 1}" r:id="rId${t + 1}"/>`).join("") + "</sheets></workbook>";
}
function P(e) {
	return `${j}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` + e.map((e, t) => `<Relationship Id="rId${t + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${t + 1}.xml"/>`).join("") + `<Relationship Id="rId${e.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`;
}
function F(e, t, r, i) {
	let a = [r ?? "Pivot", ...i.map((e) => e.name)].map((e, t) => l(e.replace(/[\\/?*[\]:]/g, " ").slice(0, 31) || `Sheet${t + 1}`));
	return [
		{
			name: "[Content_Types].xml",
			data: n(M(a))
		},
		{
			name: "_rels/.rels",
			data: n(`${j}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`)
		},
		{
			name: "xl/workbook.xml",
			data: n(N(a))
		},
		{
			name: "xl/_rels/workbook.xml.rels",
			data: n(P(a))
		},
		{
			name: "xl/styles.xml",
			data: n(t)
		},
		{
			name: "xl/worksheets/sheet1.xml",
			data: n(e)
		},
		...i.map((e, t) => ({
			name: `xl/worksheets/sheet${t + 2}.xml`,
			data: n(A(e.rows))
		}))
	];
}
// packages/components/dist/components/pivot-grid/pivot-export-xlsx.js
function I(e, t) {
	return [
		...t.source && e.includeSourceData ? [{
			name: "Data",
			rows: t.source
		}] : [],
		...e.includeConfigSheet && t.config ? [{
			name: "Configuration",
			rows: t.config
		}] : [],
		...e.additionalSheets ?? []
	];
}
function L(e, t, n = {}, r = e.rows) {
	let i = new _(), a = (t.outline ?? !1) && t.outlineSummaryPosition ? h(r, t.outlineSummaryPosition) : [...r], { grid: o, merges: s } = y(e, t, i.id({
		bold: t.headerStyle?.bold ?? !0,
		...t.headerStyle?.fill ? { fill: t.headerStyle.fill } : {},
		halign: "center"
	})), l = {
		t: e,
		o: t,
		st: i,
		rows: a,
		hdrRows: e.headers.length,
		formulaCount: 0
	};
	C(l, o);
	let u = e.labelCols + (e.headers[0]?.length ?? e.labelCols) - e.labelCols, { cf: d, native: f, flattened: p } = E(e, t, n.rules ?? [], a, u), { sheetXml: m, freeze: g } = k(e, t, o, a, s, d), v = I(t, n);
	return {
		bytes: c(F(m, i.xml(), t.sheetName, v)),
		sheetXml: m,
		merges: s,
		freeze: g,
		report: {
			flattened: p,
			native: f,
			formulas: l.formulaCount
		}
	};
}
// packages/components/dist/components/pivot-grid/pivot-export-pdf-layout.js
var R = {
	a4: [595.28, 841.89],
	letter: [612, 792],
	legal: [612, 1008]
};
function z(e, t, n) {
	let [r, i] = R[t.pageSize ?? "a4"], a = (t.orientation ?? "portrait") === "landscape", o = a ? i : r, s = a ? r : i, c = typeof t.margins == "number" ? {
		top: t.margins,
		right: t.margins,
		bottom: t.margins,
		left: t.margins
	} : t.margins ?? {
		top: 36,
		right: 36,
		bottom: 36,
		left: 36
	}, l = t.fontSize ?? 9, u = t.minFontSize ?? 6, d = t.fontFamily ?? "helvetica", f = d === "courier" ? .6 : d === "times" ? .48 : .52, p = [...e.headers, ...n.map((e) => [...e.labels, ...e.formatted])], m = Math.max(...p.map((e) => e.length), 1), h = Array.from({ length: m }, (e, t) => Math.max(...p.map((e) => (e[t] ?? "").length), 3) * f), g = o - c.left - c.right, _ = h.slice(0, e.labelCols).reduce((e, t) => e + t, 0), v = h.reduce((e, t) => e + t, 0) + m * .8, y = l;
	return (t.fitMode ?? "fitWidth") === "fitWidth" && v * l > g && (y = Math.max(u, g / v)), {
		W: o,
		H: s,
		m: c,
		fs: y,
		factor: f,
		colW: h,
		nCols: m,
		labelEm: _,
		lineH: y * 1.4,
		fam: d
	};
}
var B = (e, t) => ((e.colW[t] ?? 3) + .8) * e.fs;
function V(e, t, n) {
	let r = t.repeatRowLabels ?? !0, i = n.W - n.m.left - n.m.right, a = Array.from({ length: n.nCols - e.labelCols }, (t, n) => n + e.labelCols), o = [], s = [], c = n.labelEm * n.fs + e.labelCols * .8 * n.fs, l = c;
	for (let e of a) s.length && c + B(n, e) > i && (o.push(s), s = [], c = r ? l : 0), s.push(e), c += B(n, e);
	return (s.length || !o.length) && o.push(s), o;
}
function H(e, t, n, r) {
	let i = (t.header ? r.lineH * 1.5 : 0) + (t.footer ? r.lineH * 1.5 : 0), a = r.H - r.m.top - r.m.bottom - i, o = Math.max(2, Math.floor(a / r.lineH)), s = e.headers.length, c = t.repeatColumnHeaders ?? !0, l = [], u = [], d = (e) => o - (e || c ? s : 0), f = (e) => e.path[0] ?? "";
	for (let e = 0; e < n.length; e++) {
		let r = n[e];
		if (t.keepGroupsTogether && u.length && f(r) !== f(n[e - 1])) {
			let t = 0;
			for (; e + t < n.length && f(n[e + t]) === f(r);) t++;
			t <= d(l.length === 0) && u.length + t > d(l.length === 0) && (l.push(u), u = []);
		}
		u.length >= d(l.length === 0) && (l.push(u), u = []), u.push(e);
	}
	return (u.length || !l.length) && l.push(u), l;
}
function U(e, t, n) {
	let r = [];
	if ((e.pageOrder ?? "downThenOver") === "downThenOver") for (let e = 0; e < t.length; e++) for (let t = 0; t < n.length; t++) r.push({
		rp: t,
		cp: e
	});
	else for (let e = 0; e < n.length; e++) for (let n = 0; n < t.length; n++) r.push({
		rp: e,
		cp: n
	});
	return r;
}
// packages/components/dist/components/pivot-grid/pivot-export-pdf-draw.js
var W = (e) => [...e].map((e) => e.charCodeAt(0) < 256 ? e : "?").join("").replace(/[\\()]/g, (e) => `\\${e}`);
function G(e, t, n) {
	return t.replace(/\{page\}/g, String(n)).replace(/\{pages\}/g, String(e.total)).replace(/\{title\}/g, e.t.title).replace(/\{date\}/g, r(e.now));
}
function K(e, { rp: t, cp: n }, r) {
	let { t: i, o: a, rows: o, g: s } = e, { fs: c, m: l, lineH: u, factor: d } = s, f = a.repeatRowLabels ?? !0, p = [], m = [], h = [...f || n === 0 ? Array.from({ length: i.labelCols }, (e, t) => t) : [], ...e.colPages[n] ?? []], g = s.H - l.top, _ = (e, t, n, r, i = !1) => {
		let a = e.length * d * c;
		m.push(`BT /${r ? "F2" : "F1"} ${c.toFixed(2)} Tf ${(i ? t - a : t).toFixed(2)} ${n.toFixed(2)} Td (${W(e)}) Tj ET`), p.push(e);
	};
	a.header && (_(G(e, a.header, r + 1), l.left, g - c, !0), g -= u * 1.5);
	let v = (e, t, n) => {
		let r = l.left;
		for (let i of h) {
			let a = B(s, i), o = e[i] ?? "";
			i >= n ? _(o, r + a - .4 * c, g - c, t, !0) : _(o, r, g - c, t), r += a;
		}
		g -= u;
	};
	if (r === 0 || (a.repeatColumnHeaders ?? !0) || t === 0) for (let e of i.headers) v(e, !0, i.labelCols);
	for (let n of e.rowPages[t] ?? []) {
		let e = o[n];
		v([...e.labels, ...e.formatted], e.kind !== "value", i.labelCols);
	}
	return a.footer && _(G(e, a.footer, r + 1), l.left, l.bottom, !1), {
		stream: m.join("\n"),
		text: p
	};
}
// packages/components/dist/components/pivot-grid/pivot-export-pdf-objects.js
function q(e) {
	let t = e === "courier" ? "Courier" : e === "times" ? "Times" : "Helvetica";
	return {
		regular: e === "times" ? "Times-Roman" : t,
		bold: e === "times" ? "Times-Bold" : `${t}-Bold`
	};
}
function J(e, t, n, r, i, a) {
	let o = n.headers.length, s = i.length, c = Array.from({ length: o + s }, (e, n) => `${t + 2 + n} 0 R`).join(" ");
	e[t] = `<< /Type /StructTreeRoot /K ${t + 1} 0 R >>`, e[t + 1] = `<< /Type /StructElem /S /Table /P ${t} 0 R /K [${c}] /Alt (${W(r.chartAltText ?? n.title)}) >>`;
	for (let n = 0; n < o + s; n++) {
		let r = n < o;
		e[t + 2 + n] = `<< /Type /StructElem /S /TR /P ${t + 1} 0 R /A << /O /Table /Scope ${r ? "/Column" : "/Row"} /Cells ${a} /Kind /${r ? "TH" : "TD"} >> >>`;
	}
}
function Y(e) {
	let t = "%PDF-1.4\n", n = [];
	for (let r = 1; r < e.length; r++) e[r] !== void 0 && (n[r] = t.length, t += `${r} 0 obj\n${e[r]}\nendobj\n`);
	let r = t.length;
	t += `xref\n0 ${e.length}\n0000000000 65535 f \n`;
	for (let r = 1; r < e.length; r++) t += `${String(n[r] ?? 0).padStart(10, "0")} 00000 n \n`;
	t += `trailer\n<< /Size ${e.length} /Root 1 0 R >>\nstartxref\n${r}\n%%EOF`;
	let i = new Uint8Array(t.length);
	for (let e = 0; e < t.length; e++) i[e] = t.charCodeAt(e) & 255;
	return i;
}
function X(e, t, n, r, i) {
	let { regular: a, bold: o } = q(i.fam), s = [], c = e.map((e, t) => `${5 + t * 2} 0 R`), l = 5 + e.length * 2;
	return s[1] = `<< /Type /Catalog /Pages 2 0 R${n.tagged ? ` /MarkInfo << /Marked true >> /StructTreeRoot ${l} 0 R /Lang (${t.locale || "en"})` : ""} >>`, s[2] = `<< /Type /Pages /Kids [${c.join(" ")}] /Count ${e.length} >>`, s[3] = `<< /Type /Font /Subtype /Type1 /BaseFont /${a} /Encoding /WinAnsiEncoding >>`, s[4] = `<< /Type /Font /Subtype /Type1 /BaseFont /${o} /Encoding /WinAnsiEncoding >>`, e.forEach((e, t) => {
		s[5 + t * 2] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${i.W} ${i.H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6 + t * 2} 0 R${n.tagged ? " /StructParents 0" : ""} >>`, s[6 + t * 2] = `<< /Length ${e.length} >>\nstream\n${e}\nendstream`;
	}), n.tagged && J(s, l, t, n, r, i.nCols), Y(s);
}
// packages/components/dist/components/pivot-grid/pivot-export-pdf.js
function Z(e, t, n = /* @__PURE__ */ new Date(), r = e.rows) {
	let i = z(e, t, r), a = V(e, t, i), o = H(e, t, r, i), s = U(t, a, o), c = {
		t: e,
		o: t,
		rows: r,
		g: i,
		colPages: a,
		rowPages: o,
		total: s.length,
		now: n
	}, l = [];
	return {
		bytes: X(s.map((e, t) => {
			let n = K(c, e, t);
			return l.push(n.text), n.stream;
		}), e, t, r, i),
		pages: s.length,
		pageWidth: i.W,
		pageHeight: i.H,
		fontSize: i.fs,
		columnPages: a.length,
		pagesText: l
	};
}
export { Z as createPdf, L as createXlsx };
