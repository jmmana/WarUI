import { n as e, t } from "./warui-tree-io.mjs";
import { a as n, h as r, o as i, r as a, t as o } from "./warui-tree-csv.mjs";
import { n as s } from "./warui-dev-warn.mjs";
// packages/components/dist/components/tree-grid/tree-zip.js
var c;
function l(e) {
	if (!c) {
		c = /* @__PURE__ */ new Uint32Array(256);
		for (let e = 0; e < 256; e++) {
			let t = e;
			for (let e = 0; e < 8; e++) t = t & 1 ? 0xedb88320 ^ t >>> 1 : t >>> 1;
			c[e] = t >>> 0;
		}
	}
	let t = 0xffffffff;
	for (let n = 0; n < e.length; n++) t = c[(t ^ e[n]) & 255] ^ t >>> 8;
	return (t ^ 0xffffffff) >>> 0;
}
function u(e) {
	let t = new TextEncoder(), n = [], r = [], i = 0, a = (e) => [e & 255, e >>> 8 & 255], o = (e) => [
		e & 255,
		e >>> 8 & 255,
		e >>> 16 & 255,
		e >>> 24 & 255
	];
	i = d(e, t, o, a, n, r, i);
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
	], u = new Uint8Array(l.reduce((e, t) => e + t.length, 0)), f = 0;
	for (let e of l) u.set(e, f), f += e.length;
	return u;
}
function d(e, t, n, r, i, a, o) {
	for (let [s, c] of Object.entries(e)) {
		let e = t.encode(s), u = t.encode(c), d = l(u), f = Uint8Array.from([
			...n(67324752),
			...r(20),
			...r(2048),
			...r(0),
			...r(0),
			...r(33),
			...n(d),
			...n(u.length),
			...n(u.length),
			...r(e.length),
			...r(0),
			...e
		]);
		i.push(f, u), a.push(Uint8Array.from([
			...n(33639248),
			...r(20),
			...r(20),
			...r(2048),
			...r(0),
			...r(0),
			...r(33),
			...n(d),
			...n(u.length),
			...n(u.length),
			...r(e.length),
			...r(0),
			...r(0),
			...r(0),
			...r(0),
			...n(0),
			...n(o),
			...e
		])), o += f.length + u.length;
	}
	return o;
}
// packages/components/dist/components/tree-grid/tree-xlsx-types.js
var f = 1048576, p = 32767, m = (e) => e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"), h = (e) => e.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
function g(e) {
	let t = e.replace(/[\\/?*[\]:]/g, "_").replace(/^'+|'+$/g, "");
	return t ||= "Sheet1", t.length > 31 && (t = t.slice(0, 31)), {
		name: t,
		changed: t !== e
	};
}
function _(e) {
	let t = "";
	for (let n = e + 1; n > 0; n = Math.floor((n - 1) / 26)) t = String.fromCharCode(65 + (n - 1) % 26) + t;
	return t;
}
var v = /^[#0?.,%$€£¥\s"'()\\/:\-+_*@\w;]*$/, y = (e) => e === "General" || v.test(e.replace(/\[[^\]]*\]/g, "")) && e.length < 255;
function b(e) {
	let t = e.getTime();
	if (Number.isNaN(t)) return;
	let n = t / 864e5 + 25569;
	return n < 61 ? void 0 : n;
}
// packages/components/dist/components/tree-grid/tree-xlsx-styles.js
function x(e) {
	return {
		warnings: e,
		fmts: /* @__PURE__ */ new Map(),
		xfs: ["<xf numFmtId=\"0\" fontId=\"0\" fillId=\"0\" borderId=\"0\"/>"],
		xfKey: /* @__PURE__ */ new Map([["{}", 0]]),
		fonts: ["<font><sz val=\"11\"/><name val=\"Calibri\"/></font>"],
		fontKey: /* @__PURE__ */ new Map([["{}", 0]]),
		fills: ["<fill><patternFill patternType=\"none\"/></fill>", "<fill><patternFill patternType=\"gray125\"/></fill>"],
		fillKey: /* @__PURE__ */ new Map()
	};
}
function S(e, t) {
	let n = 0;
	return t.numFmt && (y(t.numFmt) ? t.numFmt !== "General" && (e.fmts.has(t.numFmt) || e.fmts.set(t.numFmt, 164 + e.fmts.size), n = e.fmts.get(t.numFmt)) : e.warnings.push(`invalid number format "${t.numFmt}", using General`)), n;
}
function ee(e, t) {
	let n = JSON.stringify([
		t.bold,
		t.italic,
		t.fontColor
	]), r = e.fontKey.get(n);
	return r === void 0 && (r = e.fonts.length, e.fontKey.set(n, r), e.fonts.push(`<font>${t.bold ? "<b/>" : ""}${t.italic ? "<i/>" : ""}<sz val="11"/>${t.fontColor ? `<color rgb="${m(t.fontColor)}"/>` : ""}<name val="Calibri"/></font>`)), r;
}
function te(e, t) {
	let n = 0;
	if (t.fill) {
		let r = e.fillKey.get(t.fill);
		r === void 0 && (r = e.fills.length, e.fillKey.set(t.fill, r), e.fills.push(`<fill><patternFill patternType="solid"><fgColor rgb="${m(t.fill)}"/></patternFill></fill>`)), n = r;
	}
	return n;
}
function ne(e) {
	return e.indent || e.align || e.wrap ? `<alignment${e.align ? ` horizontal="${e.align}"` : e.indent ? " horizontal=\"left\"" : ""}${e.indent ? ` indent="${e.indent}"` : ""}${e.wrap ? " wrapText=\"1\"" : ""}/>` : "";
}
function C(e, t) {
	if (!t) return 0;
	let n = {};
	for (let e of Object.keys(t).sort()) t[e] !== void 0 && (n[e] = t[e]);
	let r = JSON.stringify(n), i = e.xfKey.get(r);
	if (i !== void 0) return i;
	let a = S(e, n), o = ee(e, n), s = te(e, n), c = ne(n), l = e.xfs.length;
	return e.xfs.push(`<xf numFmtId="${a}" fontId="${o}" fillId="${s}" borderId="0"${a ? " applyNumberFormat=\"1\"" : ""}${o ? " applyFont=\"1\"" : ""}${s ? " applyFill=\"1\"" : ""}${c ? " applyAlignment=\"1\">" + c + "</xf>" : "/>"}`), e.xfKey.set(r, l), l;
}
function w(e, t) {
	return e && t ? {
		...e,
		...t
	} : t ?? e;
}
function T(e, t, n) {
	let { fmts: r, fonts: i, fills: a, xfs: o } = e;
	return `${t}<styleSheet xmlns="${n}">${r.size ? `<numFmts count="${r.size}">${[...r].map(([e, t]) => `<numFmt numFmtId="${t}" formatCode="${m(e)}"/>`).join("")}</numFmts>` : ""}<fonts count="${i.length}">${i.join("")}</fonts><fills count="${a.length}">${a.join("")}</fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${o.length}">${o.join("")}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
}
// packages/components/dist/components/tree-grid/tree-xlsx.js
function E(e, t, n, r) {
	let a = n ? ` s="${n}"` : "", o = e.v;
	if (e.t === "f") {
		let n = typeof e.cached == "number" && Number.isFinite(e.cached) ? `<v>${e.cached}</v>` : "";
		return `<c r="${t}"${a}><f>${m(i(o))}</f>${n}</c>`;
	}
	if (o == null || o === "") return n ? `<c r="${t}"${a}/>` : void 0;
	if (e.t === "n" || e.t === void 0 && typeof o == "number") return typeof o == "number" && Number.isFinite(o) ? `<c r="${t}"${a}><v>${o}</v></c>` : n ? `<c r="${t}"${a}/>` : void 0;
	if (e.t === "b" || typeof o == "boolean") return `<c r="${t}"${a} t="b"><v>${+!!o}</v></c>`;
	if (e.t === "d" && o instanceof Date) {
		let e = b(o);
		if (e !== void 0) return `<c r="${t}"${a}><v>${e}</v></c>`;
		let r = Number.isNaN(o.getTime()) ? "" : o.toISOString();
		return r ? `<c r="${t}"${a} t="inlineStr"><is><t>${m(r)}</t></is></c>` : n ? `<c r="${t}"${a}/>` : void 0;
	}
	let s = h(i(o));
	return s.length > 32767 && (r.push(`cell ${t} truncated to ${p} characters`), s = s.slice(0, p)), `<c r="${t}"${a} t="inlineStr"><is><t xml:space="preserve">${m(s)}</t></is></c>`;
}
function D(e, t, n, r) {
	let i = [];
	n.cells.forEach((e, a) => {
		let o = E(e, _(a) + String(r + 1), C(t, w(n.style, e.style)), t.warnings);
		o !== void 0 && i.push(o);
	});
	let a = e.outline ? Math.min(7, n.outline ?? 0) : 0;
	return {
		outline: a,
		xml: `<row r="${r + 1}"${a ? ` outlineLevel="${a}"` : ""}${n.hidden ? " hidden=\"1\"" : ""}${n.collapsed ? " collapsed=\"1\"" : ""}>${i.join("")}</row>`
	};
}
function O(e, t, n, r) {
	let i = [], a = 0;
	e.rows.forEach((n, r) => {
		let o = D(e, t, n, r);
		a = Math.max(a, o.outline), i.push(o.xml);
	});
	let o = e.widths?.length ? `<cols>${e.widths.map((e, t) => `<col min="${t + 1}" max="${t + 1}" width="${e}" customWidth="1"/>`).join("")}</cols>` : "", s = e.freezeHeader ? "<sheetViews><sheetView workbookViewId=\"0\"><pane ySplit=\"1\" topLeftCell=\"A2\" activePane=\"bottomLeft\" state=\"frozen\"/></sheetView></sheetViews>" : "<sheetViews><sheetView workbookViewId=\"0\"/></sheetViews>";
	return `${n}<worksheet xmlns="${r}"><sheetPr><outlinePr summaryBelow="${e.summaryBelow === !1 ? 0 : 1}" summaryRight="1"/></sheetPr>${a ? `<sheetFormatPr defaultRowHeight="15" outlineLevelRow="${a}"/>` : ""}${s}${o}<sheetData>${i.join("")}</sheetData></worksheet>`;
}
function k(e) {
	let t = [], n = x(t), r = "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>\n", i = "http://schemas.openxmlformats.org/spreadsheetml/2006/main", a = O(e, n, r, i), o = T(n, r, i), s = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
	return {
		bytes: u({
			"[Content_Types].xml": `${r}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
			"_rels/.rels": `${r}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${s}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
			"xl/workbook.xml": `${r}<workbook xmlns="${i}" xmlns:r="${s}"><sheets><sheet name="${m(e.name)}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
			"xl/_rels/workbook.xml.rels": `${r}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${s}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${s}/styles" Target="styles.xml"/></Relationships>`,
			"xl/styles.xml": o,
			"xl/worksheets/sheet1.xml": a
		}),
		warnings: t,
		styleCount: n.xfs.length
	};
}
// packages/components/dist/components/tree-grid/features/exporting/export-constants.js
var A = {
	csv: "text/csv;charset=utf-8",
	json: "application/json",
	txt: "text/plain;charset=utf-8",
	xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
	pdf: "application/pdf"
}, re = () => new Promise((e) => setTimeout(e, 0));
// packages/components/dist/components/tree-grid/features/exporting/export-json-items.js
function ie(e, t, n, r) {
	let i = t.childrenKey ?? "children", a = n.cols.map((e) => e.field);
	a.includes(i) && r.push(`column "${i}" collides with the children key; the children win`);
	let o = (e) => typeof e == "bigint" ? (r.push("BigInt value converted to a string"), e.toString()) : e;
	return n.rows.map((r, s) => {
		let c = {}, l = t.idField ?? "id";
		return a.includes(l) || (c[l] = r.id), n.cols.forEach((e, t) => {
			e.field !== i && (c[e.field] = o(n.values[s][t]));
		}), t.jsonShape === "flat" && (c[t.parentIdField ?? "parentId"] = r.parentId), t.includeRowMeta && (c._meta = {
			level: r.level,
			expanded: e.isExpanded(r.id),
			selected: n.selected.has(r.id)
		}), c;
	});
}
function ae(e, t, n) {
	let r = e.childrenKey ?? "children", i = new Map(t.rows.map((e, t) => [e.id, n[t]])), a = [];
	if (t.rows.forEach((e, t) => {
		let o = n[t], s = e.parentId ? i.get(e.parentId) : void 0;
		s ? (s[r] ??= []).push(o) : a.push(o);
	}), e.keepEmptyChildren) for (let e of n) e[r] ??= [];
	return a;
}
// packages/components/dist/components/tree-grid/features/exporting/export-aggregates.js
var j = (e, t) => {
	if (e === "count") return t.length;
	if (t.length) {
		if (e === "sum") return t.reduce((e, t) => e + t, 0);
		if (e === "avg") return t.reduce((e, t) => e + t, 0) / t.length;
		if (e === "min") return Math.min(...t);
		if (e === "max") return Math.max(...t);
	}
}, M = {
	avg: 1,
	count: 2,
	max: 4,
	min: 5,
	sum: 9
};
function N(e, t, n, r, i, a, o) {
	let s = r.exportAggregates ?? "none", c = n.map((e, t) => ({
		c: e,
		i: t
	})).filter(({ c: e }) => e.def.aggregate && s !== "none"), l = new Map(t.map((e, t) => [e.id, t])), u = (n) => {
		let r = t[n].node, i = n;
		return e.walkSubtree(r.id, (e) => {
			let t = l.get(e.id);
			t !== void 0 && t > i && (i = t);
		}), i;
	}, d = s === "formulas";
	d && i !== "xlsx" && (d = !1, o("formulas are only supported in Excel exports; values used instead"));
	let f = r.includeHeader === !1 ? 1 : 2;
	return {
		grid: e,
		rows: t,
		aggCols: c,
		index: l,
		lastDesc: u,
		formulas: d,
		leadCount: a,
		rowOff: f
	};
}
var P = (e) => typeof e.def.aggregate == "string" ? e.def.aggregate : void 0;
function F(e, t, n) {
	let i = t.def.aggregate, a = n.map((t) => e.getNodeById(t).row), o = a.map((e) => t.def.valueGetter ? t.def.valueGetter(e) : r(e, t.field)).filter((e) => typeof e == "number" && Number.isFinite(e));
	if (typeof i == "function") return i(a);
	if (typeof i == "string") return j(i, o);
	if (Array.isArray(i)) return j(String(i[0]), o);
}
function I(e, t) {
	let n = [];
	return e.grid.walkSubtree(e.rows[t].id, (t) => {
		e.index.has(t.id) && !t.children.some((t) => e.index.has(t.id)) && n.push(t.id);
	}), n;
}
var L = (e, t) => String.fromCharCode(65 + e + t), R = (e, t, n, r) => `SUBTOTAL(${M[e]},${t}${n}:${t}${r})`;
function z(e, t) {
	let n = /* @__PURE__ */ new Map();
	if (!e.aggCols.length) return n;
	let { grid: r, formulas: i, rowOff: a } = e;
	return e.rows.forEach((o, s) => {
		if (e.lastDesc(s) > s) for (let { c, i: l } of e.aggCols) {
			let u = r.getAggregateValue(o.id, c.field) ?? F(r, c, I(e, s)), d = P(c), f = { value: u };
			i && d && M[d] ? f.formula = R(d, L(e.leadCount, l), s + a + 1, e.lastDesc(s) + a) : i && !d && t(`aggregate of "${c.field}" has no formula form; value used`), n.set(`${s}:${l}`, f);
		}
	}), n;
}
function B(e, t, n, r) {
	let i = n === "json" && (t.jsonShape ?? "nested") !== "flat", a = t.aggregateRowPosition === "below" && !i ? e.rows.filter((t, n) => e.lastDesc(n) > n).length : 0;
	return t.aggregateRowPosition === "below" && !a && i && r("aggregateRowPosition \"below\" needs a flat format; aggregates stay in the group rows"), a;
}
function V(e, t, n) {
	let r = e.aggCols.find((e) => e.c === t);
	if (!r) return;
	let { rows: i, lastDesc: a, rowOff: o } = e, s = i.map((e, t) => t).filter((e) => a(e) === e).map((e) => i[e].id), c = P(t), l = L(e.leadCount, r.i);
	return e.formulas && c && M[c] ? {
		value: F(e.grid, t, s),
		formula: R(c, l, o, i.length + n + o - 1)
	} : { value: F(e.grid, t, s) };
}
function H(e, t, n, r) {
	if (n.exportGrandTotal && e.aggCols.length) return {
		caption: typeof n.exportGrandTotal == "string" ? n.exportGrandTotal : "Total",
		cells: t.map((t) => V(e, t, r))
	};
}
// packages/components/dist/components/tree-grid/features/exporting/export-lead.js
function U(e, t) {
	let n = (e) => e.split("\\").join("\\\\").split(t).join("\\" + t);
	return (r) => [...r.node.path, r.id].map((t) => n(e.get(t) ?? t)).join(t);
}
function W(e, t, n) {
	let r = [], i = [];
	for (let a of e) a === "level" ? (r.push(t.levelColumnHeader ?? "Level"), i.push((e) => e.level)) : a === "parentId" ? (r.push(t.idField ?? "ID", t.parentIdField ?? "Parent ID"), i.push((e) => e.id, (e) => e.parentId ?? "")) : a === "path" && (r.push("Path"), i.push(n));
	return {
		lead: r,
		leadVals: i
	};
}
// packages/components/dist/components/tree-grid/features/exporting/export-summary.js
function G(e) {
	let { ctx: t, cols: n, o: r, values: i, labels: a, treeIdx: o } = e, { rows: s, lastDesc: c } = t, l = /* @__PURE__ */ new Map();
	s.forEach((e, t) => {
		let n = c(t);
		n > t && l.set(n, [t, ...l.get(n) ?? []]);
	});
	let u = [], d = /* @__PURE__ */ new Map(), f = [], p = [], m = /* @__PURE__ */ new Map();
	return s.forEach((e, t) => {
		u[t] = f.length, d.set(f.length, t), f.push(e), p.push(i[t]);
		for (let e of l.get(t) ?? []) {
			let t = s[e], i = `${t.id}::summary`;
			a.set(i, `${r.aggregateRowLabel ?? "Total"} ${a.get(t.id) ?? t.id}`), m.set(f.length, e), f.push({
				...t,
				id: i,
				parentId: t.parentId
			}), p.push(n.map((e, t) => t === o ? a.get(i) : ""));
		}
	}), {
		rowsOut: f,
		valuesOut: p,
		newIndex: u,
		origOf: d,
		summaryOf: m
	};
}
function K(e, t) {
	let { ctx: n, parentAgg: r } = e, { newIndex: i, summaryOf: a } = t, o = /* @__PURE__ */ new Map();
	for (let [e, t] of a) {
		let a = i[t], s = i[n.lastDesc(t)];
		for (let { c: i, i: c } of n.aggCols) {
			let l = r.get(`${t}:${c}`);
			if (!l) continue;
			let u = P(i), d = L(n.leadCount, c);
			o.set(`${e}:${c}`, n.formulas && u && M[u] ? {
				value: l.value,
				formula: R(u, d, a + n.rowOff + 1, s + n.rowOff)
			} : { value: l.value });
		}
	}
	return o;
}
function q(e) {
	let t = G(e), n = K(e, t), r = new Set(t.summaryOf.keys()), { origOf: i, newIndex: a } = t;
	return {
		rows: t.rowsOut,
		values: t.valuesOut,
		agg: n,
		lastDesc: (t) => {
			if (r.has(t)) return t;
			let n = i.get(t);
			return n === void 0 ? t : a[e.ctx.lastDesc(n)];
		}
	};
}
// packages/components/dist/components/tree-grid/features/exporting/export-errors.js
function J(t, n, r = {}) {
	throw new e(t, n, r);
}
// packages/components/dist/components/tree-grid/features/exporting/export-values.js
var oe = class extends t {
	modes(e) {
		let t = e.hierarchyMode ?? "indent";
		return Array.isArray(t) ? [...t] : [t];
	}
	cellText(e) {
		if (e == null) return "";
		if (e instanceof Date) return Number.isNaN(e.getTime()) ? "" : e.toISOString();
		if (typeof e == "object") try {
			return JSON.stringify(e);
		} catch {
			return "[unserializable]";
		}
		return i(e);
	}
	prepareExport(e, t, n) {
		let r = o(t.csv ?? {});
		e === "csv" && r && J("invalid-option", r);
		let i = this.grid.io.getExportRows(t.scope, t);
		(t.scope ?? "all") === "selected" && !i.length && J("empty-selection", "nothing is selected"), e === "xlsx" && i.length + 1 > 1048576 && J("row-limit", `Excel supports at most ${f} rows`);
		let a = this.columns(t, n), s = this.modes(t), c = this.grid.treeColumn, l = a.findIndex((e) => c ? e.id === c || e.field === c : !!e.def.isTreeColumn);
		l < 0 && (l = 0);
		let u = (t.valueMode ?? "raw") === "raw";
		return {
			rows: i,
			cols: a,
			modes: s,
			treeIdx: l,
			raw: u
		};
	}
	readCell(e, t, n, i, a) {
		let o = t.node.row, s = e.def.valueGetter ? e.def.valueGetter(o) : r(o, e.field);
		try {
			e.def.exportFormatter ? s = e.def.exportFormatter(s, o, e.def) : a || (s = e.def.format ? e.def.format(s, o) : s ?? "");
		} catch (n) {
			this.fire("export-error", {
				code: "formatter-error",
				message: String(n.message ?? n),
				rowId: t.id,
				columnId: e.id
			}), s = "";
		}
		if (i.processCellCallback) {
			let r = i.processCellCallback({
				value: s,
				row: o,
				column: e.def,
				format: n,
				rowId: t.id
			});
			r && typeof r.then == "function" && J("async-callback", "processCellCallback must be synchronous"), r !== void 0 && (s = r);
		}
		return s;
	}
	async collectValues(e, t, n, r, i) {
		let { rows: a, cols: o, treeIdx: s, raw: c } = n, l = this.state.epoch, u = Math.max(1, t.chunkSize ?? 5e3), d = [], f = /* @__PURE__ */ new Map();
		for (let n = 0; n < a.length; n++) {
			r() && J("cancelled", "export cancelled"), this.state.epoch !== l && J("destroyed", "the grid was removed");
			let p = a[n], m = o.map((n) => this.readCell(n, p, e, t, c));
			f.set(p.id, this.cellText(m[s])), d.push(m), (n + 1) % u === 0 && (i(n + 1, a.length), await re());
		}
		return i(a.length, a.length), {
			values: d,
			labels: f
		};
	}
};
// packages/components/dist/components/tree-grid/features/exporting/export-build.js
function se(e) {
	return (t) => {
		e.push(t), s("war-tree-grid", t, !0);
	};
}
function ce(e, t) {
	return {
		sanitize: e.sanitizeFormulas !== !1 && (t === "csv" || t === "txt"),
		prefix: e.sanitizePrefix ?? "'",
		exempt: new Set(e.sanitizeExemptColumns ?? [])
	};
}
function le(e, t) {
	let { ctx: n, cols: r, o: i, format: a, values: o, labels: s, treeIdx: c, rows: l } = e, u = z(n, t), d = B(n, i, a, t);
	return {
		parentAgg: u,
		total: H(n, r, i, d),
		out: d ? q({
			ctx: n,
			cols: r,
			o: i,
			values: o,
			labels: s,
			treeIdx: c,
			parentAgg: u
		}) : {
			rows: l,
			values: o,
			agg: u,
			lastDesc: n.lastDesc
		}
	};
}
var ue = class extends oe {
	async build(e, t, n, r, i) {
		let a = se(i), o = this.prepareExport(e, t, a), { rows: s, cols: c, modes: l, treeIdx: u, raw: d } = o, f = e !== "json", p = new Set(e === "json" && t.includeRowMeta ? this.grid.getSelectedKeys({ includeHidden: !0 }) : []), { values: m, labels: h } = await this.collectValues(e, t, o, n, r), g = (e) => h.get(e) ?? e, _ = U(h, t.pathSeparator ?? "/"), { lead: v, leadVals: y } = f ? W(l, t, _) : {
			lead: [],
			leadVals: []
		}, b = N(this.grid, s, c, t, e, v.length, a), { total: x, out: S } = le({
			ctx: b,
			cols: c,
			o: t,
			format: e,
			values: m,
			labels: h,
			treeIdx: u,
			rows: s
		}, a);
		return {
			rows: S.rows,
			cols: c,
			values: S.values,
			headers: [...v, ...c.map((e) => e.header)],
			lead: v,
			leadVals: y,
			indent: f && l.includes("indent"),
			indentStr: t.indentString ?? "  ",
			treeIdx: u,
			parentAgg: S.agg,
			total: x,
			formulas: b.formulas,
			...ce(t, e),
			selected: p,
			labelOf: g,
			pathOf: _,
			raw: d,
			lastDesc: S.lastDesc
		};
	}
};
// packages/components/dist/components/tree-grid/tree-io-worker.js
function Y(e) {
	try {
		switch (e.kind) {
			case "csv": return {
				id: e.id,
				ok: !0,
				kind: "csv",
				text: a(e.matrix, e.format)
			};
			case "json": return {
				id: e.id,
				ok: !0,
				kind: "json",
				text: JSON.stringify(e.data, null, e.indent)
			};
			case "xlsx": {
				let t = k(e.sheet);
				return {
					id: e.id,
					ok: !0,
					kind: "xlsx",
					bytes: t.bytes,
					warnings: t.warnings
				};
			}
		}
	} catch (t) {
		return {
			id: e.id,
			ok: !1,
			error: String(t.message ?? t)
		};
	}
}
var X = globalThis;
X.WorkerGlobalScope !== void 0 && (X.onmessage = (e) => {
	let t = Y(e.data);
	X.postMessage(t, t.ok && t.kind === "xlsx" ? [t.bytes.buffer] : []);
});
// packages/components/dist/components/tree-grid/features/exporting/export-worker-run.js
function de(t, n) {
	return (r) => {
		r && n.push(r);
		let i = Y(t);
		if (!i.ok) throw new e("worker-error", i.error);
		return {
			res: i,
			worker: !1
		};
	};
}
function fe(e, t) {
	return e.exportWorkerFactory?.() ?? new t(new URL("../tree-io-worker.js", "" + import.meta.url), { type: "module" });
}
function pe(t, n, r, i, a) {
	let { resolve: o, reject: s } = a, c = (e) => {
		t.terminate(), s(e instanceof Error ? e : Error(String(e)));
	}, l = () => c(new e("cancelled", "export cancelled"));
	r.signal?.addEventListener("abort", l, { once: !0 });
	let u = () => {
		r.signal?.removeEventListener("abort", l), t.terminate();
	};
	t.onmessage = (t) => {
		u(), t.data.ok ? o({
			res: t.data,
			worker: !0
		}) : s(new e("worker-error", t.data.error));
	}, t.onerror = () => {
		u();
		try {
			o(i("worker crashed; exported on the main thread"));
		} catch (e) {
			s(e instanceof Error ? e : Error(String(e)));
		}
	}, r.signal?.aborted ? l() : t.postMessage(n);
}
// packages/components/dist/components/tree-grid/features/exporting/export-worker.js
var me = class extends ue {
	wantsWorker(e, t) {
		return e.exportInWorker === !0 || e.exportInWorker === "auto" && t >= (e.workerThreshold ?? 5e4);
	}
	workerSeq = 0;
	runInWorker(e, t, n) {
		let r = ++this.workerSeq, i = {
			...e,
			id: r
		}, a = de(i, n), o = globalThis.Worker;
		return !t.exportWorkerFactory && !o ? Promise.resolve(a("worker unavailable; exported on the main thread")) : new Promise((e, n) => {
			let r;
			try {
				r = fe(t, o);
			} catch {
				e(a("worker blocked (CSP?); exported on the main thread"));
				return;
			}
			pe(r, i, t, a, {
				resolve: e,
				reject: n
			});
		});
	}
	csvInWorker(e, t) {
		let n = () => ({
			text: a(e, t),
			worker: !1
		}), r = globalThis.Worker;
		return !r || typeof URL.createObjectURL != "function" ? Promise.resolve(n()) : new Promise((i) => {
			let o;
			try {
				let s = `const ser=${a.toString()};self.onmessage=(e)=>{self.postMessage(ser(e.data.m,e.data.f))};`, c = URL.createObjectURL(new Blob([s], { type: "text/javascript" }));
				o = new r(c);
				let l = (e) => {
					o?.terminate(), URL.revokeObjectURL(c), i(e);
				};
				o.onmessage = (e) => l({
					text: e.data,
					worker: !0
				}), o.onerror = () => l(n()), o.postMessage({
					m: e,
					f: t
				});
			} catch {
				o?.terminate(), i(n());
			}
		});
	}
};
// packages/components/dist/components/tree-grid/features/exporting/export-render-text.js
function he(e, t, n, r) {
	let i = e.includeHeader !== !1;
	return {
		version: 1,
		title: e.title ?? "",
		columns: [...t.lead.map((e, t) => ({
			id: `lead${t}`,
			field: "",
			header: e,
			type: "string",
			align: "start"
		})), ...t.cols.map((e) => ({
			id: e.id,
			field: e.field,
			header: e.header,
			type: e.def.type ?? "string",
			align: e.def.align ?? "start"
		}))],
		rows: t.rows.map((e, t) => ({
			id: e.id,
			parentId: e.parentId,
			level: e.level,
			cells: (n[t + +!!i] ?? []).map((e) => r(e))
		})),
		options: {
			orientation: e.pdfOrientation ?? "portrait",
			pageSize: e.pdfPageSize ?? "A4",
			indentPerLevel: e.pdfIndentPerLevel ?? 12
		}
	};
}
var ge = class extends me {
	isFormulaTarget(e) {
		return typeof e == "string" && n(e);
	}
	matrixCell(e, t, n, r, a) {
		let o = e.parentAgg.get(`${n}:${r}`), s = o ? o.value : a;
		s = this.cellText(s), r === e.treeIdx && e.indent && (s = e.indentStr.repeat(t.level) + i(s));
		let c = e.cols[r];
		if (e.sanitize && !e.exempt.has(c.id) && !e.exempt.has(c.field)) {
			let a = e.values[n][r];
			typeof a == "string" && this.isFormulaTarget(a) && (s = e.prefix + i(s), this.fire("value-sanitized", {
				rowId: t.id,
				field: c.field,
				value: a
			}));
		}
		return s;
	}
	matrix(e, t) {
		let n = [], r = e.exportGrandTotal ? t.total : void 0;
		if (e.includeHeader !== !1 && n.push(t.headers), t.rows.forEach((r, i) => {
			let a = t.leadVals.map((e) => e(r)), o = t.values[i].map((e, n) => this.matrixCell(t, r, i, n, e)), s = [...a, ...o];
			if (e.processRowCallback) {
				let t = e.processRowCallback({
					row: r.node.row,
					rowId: r.id,
					cells: s
				});
				t && (s = t);
			}
			n.push(s);
		}), r) {
			let e = [...Array(t.lead.length).fill(""), ...t.cols.map((e, t) => this.cellText(r.cells[t]?.value))];
			e[t.lead.length + t.treeIdx] = r.caption, n.push(e);
		}
		return n;
	}
	async renderDelimited(e, t, n, r) {
		let i = e === "txt" ? {
			...t.csv,
			delimiter: "	"
		} : { ...t.csv }, o = this.matrix(t, n), s = t.exportInWorker === !0 || t.exportInWorker === "auto" && n.rows.length >= (t.workerThreshold ?? 5e4), c, l = !1;
		if (s) {
			let e = await this.csvInWorker(o, i);
			c = e.text, l = e.worker, l || r.push("worker unavailable; exported on the main thread");
		} else c = a(o, i);
		let u = i.lineEnding === "crlf" ? "\r\n" : "\n", d = i.includeBom ? c.slice(1) : c;
		return c = (i.includeBom ? "﻿" : "") + (t.prependContent ? t.prependContent + u : "") + d + (t.appendContent ? u + t.appendContent : ""), {
			data: c,
			text: c,
			worker: l
		};
	}
	async renderAdapter(t, n, r) {
		let i = this.state.adapters.get(t);
		if (!i) throw new e("adapter-missing", `no export adapter registered for "${t}"`);
		if (i.modelVersion !== void 0 && i.modelVersion !== 1) throw new e("adapter-version", `adapter expects model version ${i.modelVersion}`);
		let a = he(n, r, this.matrix(n, r), (e) => this.cellText(e));
		try {
			return {
				data: await i.render(a, a.options),
				worker: !1
			};
		} catch (t) {
			throw new e("adapter-error", String(t?.message ?? t));
		}
	}
}, _e = class extends ge {
	async renderJson(t, n, r) {
		let i = ie(this.grid, t, n, r), a = t.jsonShape === "flat" ? i : ae(t, n, i), o, s = !1;
		try {
			if (this.wantsWorker(t, n.rows.length)) {
				let e = await this.runInWorker({
					kind: "json",
					data: a,
					indent: t.jsonIndent ?? 2
				}, t, r);
				o = e.res.text, s = e.worker;
			} else o = JSON.stringify(a, null, t.jsonIndent ?? 2);
		} catch (t) {
			throw t instanceof e && t.code !== "worker-error" ? t : new e("circular-reference", String(t.message ?? t));
		}
		return {
			data: o,
			text: o,
			worker: s
		};
	}
};
// packages/components/dist/components/tree-grid/features/exporting/export-xlsx-rows.js
function ve(e, t) {
	return { cells: t.headers.map((t) => ({
		v: t,
		t: "s",
		style: e.excelHeaderStyle ?? { bold: !0 }
	})) };
}
function Z(e, t, n, r) {
	let i, a = e.def.excelType;
	return t instanceof Date ? (i = "d", r.numFmt ??= n.excelDateFormat ?? "yyyy-mm-dd") : i = typeof t == "number" ? Number.isFinite(t) ? "n" : "s" : typeof t == "boolean" ? "b" : "s", a === "string" && (i = "s"), a === "number" && typeof t == "string" && t.trim() !== "" && !Number.isNaN(Number(t)) && (i = "n", t = Number(t)), typeof t == "number" && !Number.isFinite(t) && (t = null), {
		t: i,
		v: t
	};
}
function ye(e, t, n, r, i, a) {
	let { t: o, v: s } = r, c = e.parentAgg.get(`${t}:${n}`);
	return c?.formula ? {
		v: c.formula,
		t: "f",
		cached: c.value,
		style: i
	} : c ? {
		v: c.value,
		t: typeof c.value == "number" ? "n" : "s",
		style: i
	} : {
		v: o === "s" && s !== null && typeof s != "string" ? a(s) : s,
		t: o,
		style: i
	};
}
function be(e, t, n, r, a, o, s) {
	let c = t.cols[a], l = {};
	c.def.excelNumberFormat && (l.numFmt = c.def.excelNumberFormat);
	let u = ye(t, r, a, Z(c, t.values[r][a], e, l), l, s);
	a === t.treeIdx && e.excelIndentTreeColumn ? l.indent = n.level : a === t.treeIdx && t.indent && !e.excelIndentTreeColumn && (u.v = typeof u.v == "string" ? t.indentStr.repeat(n.level) + u.v : u.v), Object.keys(l).length || delete u.style;
	let d = i(u.v).length;
	return o[t.lead.length + a] = Math.max(o[t.lead.length + a] ?? 0, d), u;
}
function xe(e, t, n, r, i, a) {
	if (i.outline = Math.min(n.level, Math.min(7, e.excelMaxOutlineLevel ?? 7)), !e.excelOutlineMirrorCollapse) return;
	let o = !1;
	for (let e = n.node.parent; e; e = e.parent) t.rows.some((t) => t.id === e.id) && !a.get(e.id) && (o = !0);
	i.hidden = o, t.lastDesc(r) > r && !a.get(n.id) && (i.collapsed = !0);
}
function Se(e, t, n, r, i) {
	let { widths: a } = i, o = t.leadVals.map((e, t) => {
		let r = e(n);
		return a[t] = Math.max(a[t] ?? 0, String(r).length), {
			v: r,
			t: typeof r == "number" ? "n" : "s"
		};
	});
	t.values[r].forEach((s, c) => o.push(be(e, t, n, r, c, a, i.toText)));
	let s = e.excelRowStyle?.(n.node.row, n.level), c = {
		cells: o,
		...s ? { style: s } : {}
	};
	return i.outline && xe(e, t, n, r, c, i.expanded), c;
}
function Ce(e) {
	let t = e.total;
	if (!t) return;
	let n = [...Array(e.lead.length).fill({
		v: "",
		t: "s"
	}), ...e.cols.map((e, n) => {
		let r = t.cells[n];
		if (!r) return {
			v: "",
			t: "s"
		};
		let i = { bold: !0 };
		return r.formula ? {
			v: r.formula,
			t: "f",
			cached: r.value,
			style: i
		} : {
			v: r.value,
			t: typeof r.value == "number" ? "n" : "s",
			style: i
		};
	})];
	return n[e.lead.length + e.treeIdx] = {
		v: t.caption,
		t: "s",
		style: { bold: !0 }
	}, { cells: n };
}
// packages/components/dist/components/tree-grid/features/exporting/export-render-xlsx.js
var we = class extends _e {
	resolveOutline(e, t) {
		let n = !!e.excelOutline;
		return n && (e.scope ?? "all") === "selected" && !e.includeAncestorsOfSelected && (n = !1, t.push("outline needs ancestors of the selection; flat output used")), n;
	}
	buildSheet(e, t, n) {
		let r = g(e.sheetName ?? "Sheet1");
		r.changed && n.push(`sheet name sanitized to "${r.name}"`);
		let i = this.resolveOutline(e, n), a = [], o = e.includeHeader !== !1;
		o && a.push(ve(e, t));
		let s = t.headers.map((e) => e.length), c = /* @__PURE__ */ new Map();
		for (let e of t.rows) c.set(e.id, this.grid.isExpanded(e.id));
		let l = {
			widths: s,
			expanded: c,
			outline: i,
			toText: (e) => this.cellText(e)
		};
		t.rows.forEach((n, r) => a.push(Se(e, t, n, r, l)));
		let u = Ce(t);
		return u && a.push(u), {
			name: r.name,
			rows: a,
			outline: i,
			summaryBelow: (e.excelSummaryPosition ?? "below") === "below",
			freezeHeader: e.excelFreezeHeader && o,
			...e.excelAutoWidth ? { widths: s.map((e) => Math.min(60, Math.max(8, Math.round(e * 1.1 + 2)))) } : {}
		};
	}
	async renderXlsx(e, t, n) {
		let r = this.buildSheet(e, t, n);
		if (this.wantsWorker(e, t.rows.length)) {
			let t = await this.runInWorker({
				kind: "xlsx",
				sheet: r
			}, e, n), i = t.res;
			return n.push(...i.warnings), {
				data: i.bytes,
				worker: t.worker
			};
		}
		let i = k(r);
		return n.push(...i.warnings), {
			data: i.bytes,
			worker: !1
		};
	}
}, Te = class extends we {
	async render(e, t, n, r) {
		return e === "csv" || e === "txt" ? this.renderDelimited(e, t, n, r) : e === "json" ? this.renderJson(t, n, r) : e === "xlsx" ? this.renderXlsx(t, n, r) : this.renderAdapter(e, t, n);
	}
}, Q = class extends Te {
	export(e, t) {
		let n = !1, r = { cancel: () => n = !0 }, i = this.opts(t), a = this.runExport(e, i, () => n);
		return a.cancel = r.cancel, a;
	}
	failExport(t) {
		let n = t instanceof e ? t : new e("adapter-error", String(t?.message ?? t));
		throw this.fire("export-error", {
			code: n.code,
			message: n.message,
			...n.detail
		}), n;
	}
	async buildAndRender(t, n, r, i) {
		let a = (e) => this.failExport(e);
		t in A || this.state.adapters.has(t) || a(new e("unknown-format", `unknown format "${t}"`)), this.fire("before-export", {
			format: t,
			options: n
		}, !0) || a(new e("cancelled", "cancelled by before-export"));
		let o = await this.build(t, n, r, (e, t) => this.fire("export-progress", {
			processed: e,
			total: t
		}), i).catch(a);
		r() && a(new e("cancelled", "export cancelled"));
		let s = await this.render(t, n, o, i).catch(a);
		return r() && a(new e("cancelled", "export cancelled")), {
			built: o,
			out: s
		};
	}
	packResult(e, t, n, r) {
		let { built: i, out: a } = n, o = e === "txt" ? "txt" : e, s = t.fileName ?? "export";
		s.toLowerCase().endsWith("." + o) || (s += "." + o);
		let c = new Blob([a.data], { type: A[e] ?? "application/octet-stream" });
		return {
			result: {
				format: e,
				fileName: s,
				rowCount: i.rows.length,
				byteSize: c.size,
				warnings: r,
				workerUsed: a.worker,
				blob: c,
				...a.text === void 0 ? {} : { text: a.text }
			},
			blob: c,
			name: s
		};
	}
	async runExport(e, t, n) {
		let r = [];
		for (; this.running;) await this.running;
		let i;
		this.running = new Promise((e) => i = e);
		try {
			let i = await this.buildAndRender(e, t, () => n() || !!t.signal?.aborted, r), { result: a, blob: o, name: s } = this.packResult(e, t, i, r);
			return this.grid.io.lastResult = a, this.grid.io.lastWarnings = r, t.download !== !1 && this.download(o, s), this.grid.io.announcement = `Exported ${a.rowCount} rows to ${e.toUpperCase()}`, this.grid.requestUpdate(), this.fire("export-complete", {
				format: e,
				fileName: s,
				rowCount: a.rowCount,
				byteSize: a.byteSize
			}), a;
		} finally {
			this.running = void 0, i();
		}
	}
	exportCsv(e) {
		let t = this.export("csv", e).then((t) => this.opts(e).download === !1 ? t.text ?? "" : t.blob);
		return Object.assign(t, { cancel: () => void 0 });
	}
	exportJson(e) {
		let t = this.export("json", e).then((t) => this.opts(e).download === !1 ? t.text ?? "" : t.blob);
		return Object.assign(t, { cancel: () => void 0 });
	}
	exportExcel(e) {
		return this.export("xlsx", e).then((e) => e.blob);
	}
	exportPdf(e) {
		return this.export("pdf", e).then((e) => e.blob);
	}
	download(e, t) {
		if (typeof URL > "u" || typeof URL.createObjectURL != "function") return;
		let n = URL.createObjectURL(e), r = document.createElement("a");
		r.href = n, r.download = t, r.rel = "noopener", document.body.append(r), r.click(), r.remove(), setTimeout(() => URL.revokeObjectURL(n), 0);
	}
}, $ = /* @__PURE__ */ new WeakMap();
function Ee(e, t) {
	let n = $.get(e);
	return n || (n = new Q(e, t), $.set(e, n)), n;
}
export { Q as TreeExport, Ee as get };
