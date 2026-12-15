import { c as e, l as t, n, s as r } from "./warui-pivot-export.mjs";
// packages/components/dist/components/pivot-grid/pivot-export-binary.js
var i = (() => {
	let e = /* @__PURE__ */ new Uint32Array(256);
	for (let t = 0; t < 256; t++) {
		let n = t;
		for (let e = 0; e < 8; e++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1;
		e[t] = n >>> 0;
	}
	return e;
})();
function a(e) {
	let t = 0xffffffff;
	for (let n of e) t = i[(t ^ n) & 255] ^ t >>> 8;
	return (t ^ 0xffffffff) >>> 0;
}
function o(e) {
	let n = [], r = [], i = 0, o = (e) => [e & 255, e >>> 8 & 255], s = (e) => [
		e & 255,
		e >>> 8 & 255,
		e >>> 16 & 255,
		e >>> 24 & 255
	], c = [];
	for (let l of e) {
		let e = [...t(l.name)], u = a(l.data), d = [
			...s(67324752),
			...o(20),
			...o(2048),
			...o(0),
			...o(0),
			...o(33),
			...s(u),
			...s(l.data.length),
			...s(l.data.length),
			...o(e.length),
			...o(0),
			...e
		];
		n.push(d), c.push(l.data), r.push([
			...s(33639248),
			...o(20),
			...o(20),
			...o(2048),
			...o(0),
			...o(0),
			...o(33),
			...s(u),
			...s(l.data.length),
			...s(l.data.length),
			...o(e.length),
			...o(0),
			...o(0),
			...o(0),
			...o(0),
			...s(0),
			...s(i),
			...e
		]), i += d.length + l.data.length;
	}
	let l = r.flat(), u = [
		...s(0x6054b50),
		...o(0),
		...o(0),
		...o(e.length),
		...o(e.length),
		...s(l.length),
		...s(i),
		...o(0)
	], d = new Uint8Array(i + l.length + u.length), f = 0;
	return n.forEach((e, t) => {
		d.set(e, f), f += e.length;
		let n = c[t];
		d.set(n, f), f += n.length;
	}), d.set(l, f), d.set(u, f + l.length), d;
}
var s = (e) => e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ""), c = (e) => {
	let t = e + 1, n = "";
	for (; t > 0;) {
		let e = (t - 1) % 26;
		n = String.fromCharCode(65 + e) + n, t = Math.floor((t - 1) / 26);
	}
	return n;
}, l = (e, t) => `${c(t)}${e + 1}`;
function u(e) {
	return e.getTime() / 864e5 + 25569;
}
var d = /^(\d{4})-(\d{2})-(\d{2})$/, f = class {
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
	xml() {
		let e = {
			General: 0,
			0: 1,
			"0.00": 2,
			"#,##0": 3,
			"#,##0.00": 4,
			"0%": 9,
			"0.00%": 10
		}, t = [], n = (t) => {
			let n = e[t];
			if (n !== void 0) return n;
			/^yyyy-mm-dd$/.test(t) && !this.fmts.includes(t) && this.fmts.push(t);
			let r = this.fmts.indexOf(t);
			return r < 0 && (this.fmts.push(t), r = this.fmts.length - 1), 164 + r;
		}, r = this.xfs.map((e) => {
			let t = n(e.numFmt), r = 0;
			if (e.fill) {
				let t = this.fills.indexOf(e.fill);
				t < 0 && (this.fills.push(e.fill), t = this.fills.length - 1), r = t + 2;
			}
			let i = e.indent || e.halign ? `<alignment${e.halign ? ` horizontal="${e.halign}"` : ""}${e.indent ? ` indent="${e.indent}"` : ""}/>` : "";
			return `<xf numFmtId="${t}" fontId="${+!!e.bold}" fillId="${r}" borderId="0" xfId="0" applyNumberFormat="1"${e.bold ? " applyFont=\"1\"" : ""}${r ? " applyFill=\"1\"" : ""}${i ? " applyAlignment=\"1\">" + i + "</xf>" : "/>"}`;
		});
		for (let e of this.fmts) t.push(e);
		return "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><styleSheet xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\">" + (t.length ? `<numFmts count="${t.length}">${t.map((e, t) => `<numFmt numFmtId="${164 + t}" formatCode="${s(e)}"/>`).join("")}</numFmts>` : "") + `<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="${this.fills.length + 2}"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${this.fills.map((e) => `<fill><patternFill patternType="solid"><fgColor rgb="${e}"/><bgColor indexed="64"/></patternFill></fill>`).join("")}</fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${r.length}">${r.join("")}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
	}
};
function p(e, t) {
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
function m(r, i, a = {}, c = r.rows) {
	let m = new f(), g = i.outline ?? !1, _ = g && i.outlineSummaryPosition ? p(c, i.outlineSummaryPosition) : [...c], v = m.id({
		bold: i.headerStyle?.bold ?? !0,
		...i.headerStyle?.fill ? { fill: i.headerStyle.fill } : {},
		halign: "center"
	}), y = [], b = r.labelCols + (r.headers[0]?.length ?? r.labelCols) - r.labelCols, x = [], S = r.headers.length, C = i.mergeHeaders ?? !0;
	if (r.headers.forEach((e, t) => {
		y[t] = e.map((e) => ({
			v: e,
			s: v
		}));
	}), C) {
		for (let e of r.spans) if (e.rs > 1 || e.cs > 1) {
			x.push(`${l(e.r, e.c)}:${l(e.r + e.rs - 1, e.c + e.cs - 1)}`);
			for (let t = e.r; t < e.r + e.rs; t++) for (let n = e.c; n < e.c + e.cs; n++) (t !== e.r || n !== e.c) && (y[t][n] = {
				v: null,
				s: v
			});
		}
	}
	let w = [], T = [], E = 0, D = i.formulas ?? !1, O = i.formulaFallback ?? "value", k = /* @__PURE__ */ new Map();
	_.forEach((e, t) => k.set(e, S + t));
	let A = (e) => ({
		sum: "SUM",
		count: "SUM",
		min: "MIN",
		max: "MAX",
		average: "AVERAGE",
		avg: "AVERAGE"
	})[e];
	_.forEach((t, n) => {
		let a = [], o = t.kind !== "value" && (i.styles ?? !0);
		t.labels.forEach((e, n) => {
			let s = d.exec(e);
			if (s) a.push({
				v: u(new Date(Date.UTC(+s[1], s[2] - 1, +s[3]))),
				s: m.id({
					numFmt: "yyyy-mm-dd",
					bold: o
				}),
				date: !0
			});
			else {
				let s = i.indentLabels && n === r.labelCols - 1 ? t.depth : 0;
				a.push({
					v: e,
					s: m.id({
						bold: o,
						indent: s
					})
				});
			}
		}), t.values.forEach((s, c) => {
			let u = t.valueIdx[c] ?? 0, d = i.formatMapping?.[r.fieldIds[u] ?? ""] ?? r.formats[u] ?? "General", f = t.fills?.[c], p = {
				v: s,
				s: m.id({
					numFmt: d,
					bold: o,
					...f ? { fill: f } : {}
				})
			}, g = r.aggregates[u] ?? "sum";
			if (D && t.kind !== "value" && e(s)) {
				let e = A(g), a = r.labelCols + c, o = [];
				_.forEach((e, n) => {
					e.kind === "value" && t.path.every((t, n) => e.path[n] === t) && o.push(l(S + n, a));
				});
				let s = e && o.length ? `${e}(${h(o)})` : void 0;
				!s && O === "omit" && (p.v = null);
				let u = i.exportFormula?.({
					row: S + n,
					column: a,
					kind: t.kind,
					aggregate: g,
					formula: s
				});
				u === null ? s = void 0 : typeof u == "string" && (s = u), s && (p.f = s, E++, i.cacheFormulaResults === !1 && (p.v = null));
			}
			a.push(p);
		}), y[S + n] = a;
	});
	let j = [], M = S + 1, N = S + _.length, P = Math.max(0, r.labelCols + (_[0]?.values.length ?? b - r.labelCols) - 1), F = 1;
	if (i.exportConditionalFormats && _.length) for (let e of a.rules ?? []) {
		let t = `${l(M - 1, r.labelCols)}:${l(N - 1, P)}`;
		if (e.type === "colorScale") j.push(`<conditionalFormatting sqref="${t}"><cfRule type="colorScale" priority="${F++}"><colorScale><cfvo type="min"/><cfvo type="max"/><color rgb="${n(255, 255, 255)}"/><color rgb="${n(99, 190, 123)}"/></colorScale></cfRule></conditionalFormatting>`), T.push(e.id);
		else if (e.type === "dataBar") j.push(`<conditionalFormatting sqref="${t}"><cfRule type="dataBar" priority="${F++}"><dataBar><cfvo type="min"/><cfvo type="max"/><color rgb="${n(99, 142, 198)}"/></dataBar></cfRule></conditionalFormatting>`), T.push(e.id);
		else if (e.type === "threshold" && [
			"gt",
			"gte",
			"lt",
			"lte",
			"eq",
			"neq",
			"between"
		].includes(e.operator ?? "")) {
			let n = {
				gt: "greaterThan",
				gte: "greaterThanOrEqual",
				lt: "lessThan",
				lte: "lessThanOrEqual",
				eq: "equal",
				neq: "notEqual",
				between: "between"
			}[e.operator ?? "gt"];
			j.push(`<conditionalFormatting sqref="${t}"><cfRule type="cellIs" priority="${F++}" operator="${n}"><formula>${e.value ?? 0}</formula>${e.operator === "between" ? `<formula>${e.value2 ?? 0}</formula>` : ""}</cfRule></conditionalFormatting>`), T.push(e.id);
		} else w.push(e.id);
	}
	let I = [], L = [];
	y.forEach((e, t) => {
		let n = t - S, r = n >= 0 ? _[n] : void 0, a = [];
		g && r && r.depth > 0 && r.kind === "value" && a.push(`outlineLevel="${Math.min(7, r.depth)}"`), r?.hidden && (i.preserveCollapsedState ?? !1) && a.push("hidden=\"1\"");
		let o = e.map((e, n) => {
			if (e.v === null && !e.f) return e.s ? `<c r="${l(t, n)}" s="${e.s}"/>` : "";
			let r = e.s ? ` s="${e.s}"` : "";
			return L[n] = Math.max(L[n] ?? 8, Math.min(48, String(e.v ?? "").length + 2)), e.f ? `<c r="${l(t, n)}"${r}><f>${s(e.f)}</f>${e.v === null ? "" : `<v>${e.v}</v>`}</c>` : typeof e.v == "number" ? `<c r="${l(t, n)}"${r}><v>${e.v}</v></c>` : `<c r="${l(t, n)}"${r} t="inlineStr"><is><t xml:space="preserve">${s(String(e.v))}</t></is></c>`;
		}).join("");
		I.push(`<row r="${t + 1}"${a.length ? " " + a.join(" ") : ""}>${o}</row>`);
	});
	let R = i.freezeHeaders ?? !0 ? l(S, r.labelCols) : void 0, z = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><outlinePr summaryBelow="${+((i.outlineSummaryPosition ?? "below") === "below")}"/></sheetPr><sheetViews><sheetView workbookViewId="0"${r.rtl ? " rightToLeft=\"1\"" : ""}>${R ? `<pane xSplit="${r.labelCols}" ySplit="${S}" topLeftCell="${R}" activePane="bottomRight" state="frozen"/>` : ""}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>${L.map((e, t) => `<col min="${t + 1}" max="${t + 1}" width="${e}" customWidth="1"/>`).join("")}</cols><sheetData>${I.join("")}</sheetData>` + (x.length ? `<mergeCells count="${x.length}">${x.map((e) => `<mergeCell ref="${e}"/>`).join("")}</mergeCells>` : "") + j.join("") + "</worksheet>", B = [
		...a.source && i.includeSourceData ? [{
			name: "Data",
			rows: a.source
		}] : [],
		...i.includeConfigSheet && a.config ? [{
			name: "Configuration",
			rows: a.config
		}] : [],
		...i.additionalSheets ?? []
	], V = (e) => "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><worksheet xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\"><sheetData>" + e.map((e, t) => `<row r="${t + 1}">${e.map((e, n) => e === null ? "" : typeof e == "number" ? `<c r="${l(t, n)}"><v>${e}</v></c>` : `<c r="${l(t, n)}" t="inlineStr"><is><t xml:space="preserve">${s(e)}</t></is></c>`).join("")}</row>`).join("") + "</sheetData></worksheet>", H = [i.sheetName ?? "Pivot", ...B.map((e) => e.name)].map((e, t) => s(e.replace(/[\\/?*[\]:]/g, " ").slice(0, 31) || `Sheet${t + 1}`));
	return {
		bytes: o([
			{
				name: "[Content_Types].xml",
				data: t("<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><Types xmlns=\"http://schemas.openxmlformats.org/package/2006/content-types\"><Default Extension=\"rels\" ContentType=\"application/vnd.openxmlformats-package.relationships+xml\"/><Default Extension=\"xml\" ContentType=\"application/xml\"/><Override PartName=\"/xl/workbook.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml\"/><Override PartName=\"/xl/styles.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml\"/>" + H.map((e, t) => `<Override PartName="/xl/worksheets/sheet${t + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("") + "</Types>")
			},
			{
				name: "_rels/.rels",
				data: t("<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\"><Relationship Id=\"rId1\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument\" Target=\"xl/workbook.xml\"/></Relationships>")
			},
			{
				name: "xl/workbook.xml",
				data: t("<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><workbook xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\" xmlns:r=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships\"><sheets>" + H.map((e, t) => `<sheet name="${e}" sheetId="${t + 1}" r:id="rId${t + 1}"/>`).join("") + "</sheets></workbook>")
			},
			{
				name: "xl/_rels/workbook.xml.rels",
				data: t("<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\">" + H.map((e, t) => `<Relationship Id="rId${t + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${t + 1}.xml"/>`).join("") + `<Relationship Id="rId${H.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`)
			},
			{
				name: "xl/styles.xml",
				data: t(m.xml())
			},
			{
				name: "xl/worksheets/sheet1.xml",
				data: t(z)
			},
			...B.map((e, n) => ({
				name: `xl/worksheets/sheet${n + 2}.xml`,
				data: t(V(e.rows))
			}))
		]),
		sheetXml: z,
		merges: x,
		freeze: R,
		report: {
			flattened: w,
			native: T,
			formulas: E
		}
	};
}
function h(e) {
	return e.join(",");
}
var g = {
	a4: [595.28, 841.89],
	letter: [612, 792],
	legal: [612, 1008]
}, _ = (e) => [...e].map((e) => e.charCodeAt(0) < 256 ? e : "?").join("").replace(/[\\()]/g, (e) => `\\${e}`);
function v(e, t, n = /* @__PURE__ */ new Date(), i = e.rows) {
	let [a, o] = g[t.pageSize ?? "a4"], s = (t.orientation ?? "portrait") === "landscape", c = s ? o : a, l = s ? a : o, u = typeof t.margins == "number" ? {
		top: t.margins,
		right: t.margins,
		bottom: t.margins,
		left: t.margins
	} : t.margins ?? {
		top: 36,
		right: 36,
		bottom: 36,
		left: 36
	}, d = t.fontSize ?? 9, f = t.minFontSize ?? 6, p = t.fontFamily ?? "helvetica", m = p === "courier" ? .6 : p === "times" ? .48 : .52, h = [...e.headers, ...i.map((e) => [...e.labels, ...e.formatted])], v = Math.max(...h.map((e) => e.length), 1), y = Array.from({ length: v }, (e, t) => Math.max(...h.map((e) => (e[t] ?? "").length), 3) * m), b = c - u.left - u.right, x = y.slice(0, e.labelCols).reduce((e, t) => e + t, 0), S = y.reduce((e, t) => e + t, 0) + v * .8, C = d;
	(t.fitMode ?? "fitWidth") === "fitWidth" && S * d > b && (C = Math.max(f, b / S));
	let w = (e) => ((y[e] ?? 3) + .8) * C, T = t.repeatRowLabels ?? !0, E = Array.from({ length: v - e.labelCols }, (t, n) => n + e.labelCols), D = [], O = [], k = T || D.length === 0 ? x * C + e.labelCols * .8 * C : 0, A = k;
	for (let e of E) O.length && k + w(e) > b && (D.push(O), O = [], k = T ? A : 0), O.push(e), k += w(e);
	(O.length || !D.length) && D.push(O);
	let j = C * 1.4, M = (t.header ? j * 1.5 : 0) + (t.footer ? j * 1.5 : 0), N = l - u.top - u.bottom - M, P = Math.max(2, Math.floor(N / j)), F = e.headers.length, I = t.repeatColumnHeaders ?? !0, L = [], R = [], z = (e) => P - (e || I ? F : 0), B = (e) => e.path[0] ?? "";
	for (let e = 0; e < i.length; e++) {
		let n = i[e];
		if (t.keepGroupsTogether && R.length && B(n) !== B(i[e - 1])) {
			let t = 0;
			for (; e + t < i.length && B(i[e + t]) === B(n);) t++;
			t <= z(L.length === 0) && R.length + t > z(L.length === 0) && (L.push(R), R = []);
		}
		R.length >= z(L.length === 0) && (L.push(R), R = []), R.push(e);
	}
	(R.length || !L.length) && L.push(R);
	let V = [];
	if ((t.pageOrder ?? "downThenOver") === "downThenOver") for (let e = 0; e < D.length; e++) for (let t = 0; t < L.length; t++) V.push({
		rp: t,
		cp: e
	});
	else for (let e = 0; e < L.length; e++) for (let t = 0; t < D.length; t++) V.push({
		rp: e,
		cp: t
	});
	let H = V.length, U = (t, i) => t.replace(/\{page\}/g, String(i)).replace(/\{pages\}/g, String(H)).replace(/\{title\}/g, e.title).replace(/\{date\}/g, r(n)), W = p === "courier" ? "Courier" : p === "times" ? "Times" : "Helvetica", G = p === "times" ? "Times-Roman" : W, K = p === "times" ? "Times-Bold" : `${W}-Bold`, q = [], J = V.map(({ rp: n, cp: r }, a) => {
		let o = [], s = [], c = [...T || r === 0 ? Array.from({ length: e.labelCols }, (e, t) => t) : [], ...D[r] ?? []], d = l - u.top, f = (e, t, n, r, i = !1) => {
			let a = e.length * m * C;
			s.push(`BT /${r ? "F2" : "F1"} ${C.toFixed(2)} Tf ${(i ? t - a : t).toFixed(2)} ${n.toFixed(2)} Td (${_(e)}) Tj ET`), o.push(e);
		};
		t.header && (f(U(t.header, a + 1), u.left, d - C, !0), d -= j * 1.5);
		let p = (e, t, n) => {
			let r = u.left;
			for (let i of c) {
				let a = w(i), o = e[i] ?? "";
				i >= n ? f(o, r + a - .4 * C, d - C, t, !0) : f(o, r, d - C, t), r += a;
			}
			d -= j;
		};
		if (a === 0 || I || n === 0) for (let t of e.headers) p(t, !0, e.labelCols);
		for (let t of L[n] ?? []) {
			let n = i[t];
			p([...n.labels, ...n.formatted], n.kind !== "value", e.labelCols);
		}
		return t.footer && f(U(t.footer, a + 1), u.left, u.bottom, !1), q.push(o), s.join("\n");
	}), Y = [], ee = J.map((e, t) => `${5 + t * 2} 0 R`), X = 5 + J.length * 2;
	if (Y[1] = `<< /Type /Catalog /Pages 2 0 R${t.tagged ? ` /MarkInfo << /Marked true >> /StructTreeRoot ${X} 0 R /Lang (${e.locale || "en"})` : ""} >>`, Y[2] = `<< /Type /Pages /Kids [${ee.join(" ")}] /Count ${J.length} >>`, Y[3] = `<< /Type /Font /Subtype /Type1 /BaseFont /${G} /Encoding /WinAnsiEncoding >>`, Y[4] = `<< /Type /Font /Subtype /Type1 /BaseFont /${K} /Encoding /WinAnsiEncoding >>`, J.forEach((e, n) => {
		Y[5 + n * 2] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${c} ${l}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6 + n * 2} 0 R${t.tagged ? " /StructParents 0" : ""} >>`, Y[6 + n * 2] = `<< /Length ${e.length} >>\nstream\n${e}\nendstream`;
	}), t.tagged) {
		let n = i.length, r = [`<< /Type /StructElem /S /Table /P ${X} 0 R /K [${Array.from({ length: F + n }, (e, t) => `${X + 2 + t} 0 R`).join(" ")}] /Alt (${_(t.chartAltText ?? e.title)}) >>`];
		Y[X] = `<< /Type /StructTreeRoot /K ${X + 1} 0 R >>`, Y[X + 1] = r[0];
		for (let e = 0; e < F + n; e++) {
			let t = e < F, n = v;
			Y[X + 2 + e] = `<< /Type /StructElem /S /TR /P ${X + 1} 0 R /A << /O /Table /Scope ${t ? "/Column" : "/Row"} /Cells ${n} /Kind /${t ? "TH" : "TD"} >> >>`;
		}
	}
	let Z = "%PDF-1.4\n", Q = [];
	for (let e = 1; e < Y.length; e++) Y[e] !== void 0 && (Q[e] = Z.length, Z += `${e} 0 obj\n${Y[e]}\nendobj\n`);
	let te = Z.length;
	Z += `xref\n0 ${Y.length}\n0000000000 65535 f \n`;
	for (let e = 1; e < Y.length; e++) Z += `${String(Q[e] ?? 0).padStart(10, "0")} 00000 n \n`;
	Z += `trailer\n<< /Size ${Y.length} /Root 1 0 R >>\nstartxref\n${te}\n%%EOF`;
	let $ = new Uint8Array(Z.length);
	for (let e = 0; e < Z.length; e++) $[e] = Z.charCodeAt(e) & 255;
	return {
		bytes: $,
		pages: H,
		pageWidth: c,
		pageHeight: l,
		fontSize: C,
		columnPages: D.length,
		pagesText: q
	};
}
export { v as buildPdf, m as buildXlsx };
