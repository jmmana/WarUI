import { O as e, S as t, _ as n, a as r, c as i, d as a, f as o, g as s, i as c, l, m as u, o as d, s as f, t as p, v as m, y as h } from "./warui-xlsx-export.mjs";
import { n as g, r as _, s as v, t as y } from "./warui-export-output.mjs";
import { t as b } from "./warui-spreadsheet-formulas.mjs";
import { t as x } from "./warui-zip-store.mjs";
// ../gemini-lote3/packages/core/dist/grid/csv-import.js
var S = [
	",",
	";",
	"	",
	"|"
];
function C(e, t) {
	let n = [], r = 1, i = 1, a = [], o = [], s = "", c = "start";
	function l() {
		o.push(s), s = "", c = "start";
	}
	for (let u = 0; u < e.length; u++) {
		let d = e.charAt(u);
		if ((d === "\n" || d === "\r" && e.charAt(u + 1) !== "\n") && r++, c === "quoted") d === "\"" ? e.charAt(u + 1) === "\"" ? (s += "\"", u++) : c = "closed" : s += d;
		else if (d === t) l();
		else if (d === "\r" || d === "\n") d === "\r" && e.charAt(u + 1) === "\n" && (r++, u++), l(), a.push(o), n.push(i), i = r, o = [];
		else if (d === "\"" && c === "start") c = "quoted";
		else {
			if (d === "\"" || c === "closed") throw SyntaxError(`Invalid CSV field in record ${a.length + 1}.`);
			s += d, c = "plain";
		}
	}
	if (c === "quoted") throw SyntaxError("Unterminated CSV field.");
	return (c !== "start" || o.length > 0) && (l(), a.push(o), n.push(i)), {
		records: a,
		lines: n
	};
}
function w(e) {
	let t, n;
	for (let r of S) try {
		let { records: n, lines: i } = C(e, r), a = n[0]?.length ?? 0, o = n.slice(0, 20), s = o.filter((e) => e.length === a).length, c = a > 1 ? s / o.length : 0;
		(!t || c > t.score) && (t = {
			delimiter: r,
			records: n,
			lines: i,
			score: c
		});
	} catch (e) {
		n = e;
	}
	if (!t) throw n;
	return t;
}
function T(e, t = {}) {
	let n = (typeof e == "string" ? e : new TextDecoder(t.encoding).decode(e)).replace(/^\uFEFF/u, ""), r = t.delimiter, { delimiter: i, records: a, lines: o } = r && r !== "auto" ? {
		delimiter: r,
		...C(n, r)
	} : w(n), s = t.hasHeader !== !1, c = a[0] ?? [], l = s ? c : c.map((e, t) => `Column ${t + 1}`), u = s ? a.slice(1) : a;
	return {
		headers: l,
		rows: u,
		delimiter: i,
		raggedRows: u.flatMap((e, t) => e.length === l.length ? [] : [t + (s ? 2 : 1)]),
		sourceLines: s ? o.slice(1) : o
	};
}
function E(e) {
	return e.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
}
function D(e, t, n = {}) {
	let r = /* @__PURE__ */ new Set();
	function i(e) {
		if (!t.some((t) => t.id === e)) throw RangeError(`Unknown CSV import column: ${e}.`);
		if (r.has(e)) throw RangeError(`CSV columns both map to ${e}.`);
		return r.add(e), e;
	}
	let a = e.map((e, t) => {
		let r = n.mapping?.[t];
		return typeof r == "string" ? i(r) : r;
	});
	return n.autoMap !== !1 && e.forEach((e, n) => {
		if (a[n] !== void 0) return;
		let o = E(e);
		if (!o) return;
		let s = t.filter((e) => !r.has(e.id) && [
			e.field ?? e.id,
			e.header ?? "",
			...e.importAliases ?? []
		].some((e) => E(e) === o)), c = s[0];
		s.length === 1 && c && (a[n] = i(c.id));
	}), a.map((e) => e ?? null);
}
function O(e, t, n = {}, r = "CSV") {
	let i = new Set(e.map((e) => e.id)), a = n.mapping ?? {}, o = new Set(Object.values(a).filter((e) => typeof e == "string")), s = {};
	(t.columnIds ?? []).forEach((e, t) => {
		e && i.has(e) && !o.has(e) && (o.add(e), s[t] = e);
	});
	let c = D(t.headers, e, {
		autoMap: n.autoMap,
		mapping: {
			...s,
			...a
		}
	});
	for (let t of e) if (t.importRequired && !c.includes(t.id)) throw RangeError(`${r} import requires a mapping for ${t.id}.`);
	let l = new Map(e.map((e) => [e.id, e.field ?? e.id]));
	return {
		mapping: c,
		importedRows: t.rows.map((e) => Object.fromEntries(c.flatMap((t, n) => {
			let r = t === null ? void 0 : l.get(t);
			return r === void 0 ? [] : [[r, e[n] === void 0 ? "" : e[n]]];
		})))
	};
}
// ../gemini-lote3/packages/core/dist/grid/safe-import.js
var k = /* @__PURE__ */ new Set([
	"__proto__",
	"constructor",
	"prototype"
]), A = /[­͏؜ᅟᅠ឴឵᠋-᠏​-‏‪-‮⁠-⁯︀-️﻿]/gu;
function j(e) {
	if (k.has(e)) return !0;
	let t = e.normalize("NFKC").replace(A, "");
	return k.has(t);
}
// ../gemini-lote3/packages/core/dist/grid/stream-codec.js
var M = new TextEncoder(), N = () => /* @__PURE__ */ new Uint8Array(), P = 0xffffffff;
function F(e) {
	let t = e.reduce((e, t) => e + t.length, 0), n = new Uint8Array(t), r = 0;
	for (let t of e) n.set(t, r), r += t.length;
	return n;
}
function I(e) {
	let t = u(e), n = e.delimiter ?? ",", r = e.lineEnding ?? "\r\n", i = 0;
	return {
		begin: () => e.includeBom ? M.encode("﻿") : N(),
		rows(e) {
			let a = "";
			for (let o of e) i++ && (a += r), a += o.map((e) => typeof e == "object" && e && "verbatim" in e ? e.verbatim : t(e)).join(n);
			return M.encode(a);
		},
		end: () => e.lineEnding && i ? M.encode(r) : N()
	};
}
function L() {
	return {
		begin: () => N(),
		rows: (e) => M.encode(e.map((e) => `${JSON.stringify(e)}\n`).join("")),
		end: () => N()
	};
}
function R(e) {
	let t = [], n = 0, r = 0, i = 0, a = M.encode(e.streamed.name), o = 0, s = (e) => {
		if (n + e > P) throw RangeError("The streamed workbook exceeds the 4 GiB ZIP32 limit. Use CSV or JSON Lines.");
	}, c = (e, t, n, r) => {
		let i = new Uint8Array(30 + e.length), a = new DataView(i.buffer);
		return a.setUint32(0, 67324752, !0), a.setUint16(4, 20, !0), a.setUint16(6, t, !0), a.setUint16(12, 33, !0), a.setUint32(14, n, !0), a.setUint32(18, r, !0), a.setUint32(22, r, !0), a.setUint16(26, e.length, !0), i.set(e, 30), i;
	}, l = (e) => {
		let r = M.encode(e.name), i = M.encode(e.text), a = x(i), o = c(r, 2048, a, i.length);
		return s(o.length + i.length), t.push({
			name: r,
			crc: a,
			size: i.length,
			offset: n,
			flags: 2048
		}), n += o.length + i.length, F([o, i]);
	}, u = (e) => (s(e.length), r = x(e, r), i += e.length, n += e.length, e);
	return {
		begin() {
			let t = e.parts.map(l);
			a = M.encode(e.streamed.name), o = n;
			let r = c(a, 2056, 0, 0);
			return s(r.length), n += r.length, t.push(r, u(M.encode(e.streamed.prefix))), F(t);
		},
		rows: (e) => u(M.encode(e.join(""))),
		end(e = {}) {
			let c = [u(M.encode(e.suffix ?? ""))], d = /* @__PURE__ */ new Uint8Array(16), f = new DataView(d.buffer);
			f.setUint32(0, 0x8074b50, !0), f.setUint32(4, r, !0), f.setUint32(8, i, !0), f.setUint32(12, i, !0), s(16), n += 16, c.push(d), t.push({
				name: a,
				crc: r,
				size: i,
				offset: o,
				flags: 2056
			});
			for (let t of e.parts ?? []) c.push(l(t));
			let p = n;
			for (let e of t) {
				let t = new Uint8Array(46 + e.name.length), r = new DataView(t.buffer);
				r.setUint32(0, 33639248, !0), r.setUint16(4, 20, !0), r.setUint16(6, 20, !0), r.setUint16(8, e.flags, !0), r.setUint16(14, 33, !0), r.setUint32(16, e.crc, !0), r.setUint32(20, e.size, !0), r.setUint32(24, e.size, !0), r.setUint16(28, e.name.length, !0), r.setUint32(42, e.offset, !0), t.set(e.name, 46), s(t.length), n += t.length, c.push(t);
			}
			let m = /* @__PURE__ */ new Uint8Array(22), h = new DataView(m.buffer);
			return h.setUint32(0, 0x6054b50, !0), h.setUint16(8, t.length, !0), h.setUint16(10, t.length, !0), h.setUint32(12, n - p, !0), h.setUint32(16, p, !0), c.push(m), F(c);
		}
	};
}
function z(e) {
	if (e.format === "csv") return I(e.csv ?? {});
	if (e.format === "jsonl") return L();
	if (e.format === "xlsx") return R(e);
	throw RangeError(`Unsupported streaming format "${e.format}".`);
}
var B = 65536;
function V(e) {
	let t = 1, n = 1, r = [], i = "", a = "start", o = "", s = () => {
		r.push(i), i = "", a = "start";
	};
	return (c, l) => {
		let u = [], d = o + c;
		o = "";
		let f = 0;
		for (; f < d.length; f++) {
			let o = d.charAt(f);
			if (f + 1 >= d.length && !l && (o === "\r" || a === "quoted" && o === "\"")) break;
			if ((o === "\n" || o === "\r" && d.charAt(f + 1) !== "\n") && t++, a === "quoted") o === "\"" ? d.charAt(f + 1) === "\"" ? (i += "\"", f++) : a = "closed" : i += o;
			else if (o === e) s();
			else if (o === "\r" || o === "\n") o === "\r" && d.charAt(f + 1) === "\n" && (t++, f++), s(), u.push({
				line: n,
				values: r
			}), n = t, r = [];
			else if (o === "\"" && a === "start") a = "quoted";
			else {
				if (o === "\"" || a === "closed") throw SyntaxError(`Invalid CSV field on line ${t}.`);
				i += o, a = "plain";
			}
		}
		if (o = d.slice(f), l) {
			if (a === "quoted") throw SyntaxError("Unterminated CSV field.");
			(a !== "start" || r.length > 0) && (s(), u.push({
				line: n,
				values: r
			}), r = []);
		}
		return u;
	};
}
function H(e, t) {
	let n = t ? e : e.slice(0, e.lastIndexOf("\n") + 1);
	try {
		return T(n || e, {
			delimiter: "auto",
			hasHeader: !1
		}).delimiter;
	} catch {
		return ",";
	}
}
function U(e) {
	return e == null ? null : typeof e == "string" || typeof e == "number" || typeof e == "boolean" ? e : JSON.stringify(e) ?? null;
}
function W() {
	let e = "", t = 0, n = (e, n) => {
		t++;
		let r = e.endsWith("\r") ? e.slice(0, -1) : e;
		if (!r.trim()) return;
		let i;
		try {
			i = JSON.parse(r);
		} catch (e) {
			n.push({
				line: t,
				error: `Invalid JSON: ${e instanceof Error ? e.message : "syntax error"}`
			});
			return;
		}
		typeof i != "object" || !i || Array.isArray(i) ? n.push({
			line: t,
			error: "Expected a JSON object."
		}) : n.push({
			line: t,
			object: Object.fromEntries(Object.entries(i).filter(([e]) => !j(e)).map(([e, t]) => [e, U(t)]))
		});
	};
	return (t, r) => {
		let i = [], a = e + t, o = 0;
		for (let e = a.indexOf("\n", o); e !== -1; e = a.indexOf("\n", o)) n(a.slice(o, e), i), o = e + 1;
		return e = a.slice(o), r && e && (n(e, i), e = ""), i;
	};
}
function ee(e) {
	let t = new TextDecoder(e.encoding ?? "utf-8");
	if (e.format === "jsonl") {
		let e = W();
		return {
			delimiter: void 0,
			push: (n) => e(t.decode(n, { stream: !0 }), !1),
			end: () => e(t.decode(), !0)
		};
	}
	if (e.format !== "csv") throw RangeError(`Unsupported streaming import format "${e.format}".`);
	let n = e.delimiter && e.delimiter !== "auto" ? e.delimiter : void 0, r = n ? V(n) : void 0, i = "", a = (e, t) => {
		if (!r) {
			if (i += e, i.length < B && !t) return [];
			n = H(i, t), r = V(n);
			let a = i;
			return i = "", r(a, t);
		}
		return r(e, t);
	};
	return {
		get delimiter() {
			return n;
		},
		push: (e) => a(t.decode(e, { stream: !0 }), !1),
		end: () => a(t.decode(), !0)
	};
}
// ../gemini-lote3/packages/core/dist/grid/stream-worker.js
function te(e, t) {
	let n = "seq" in t ? t.seq : 0;
	try {
		switch (t.type) {
			case "encode-begin": {
				let n = z(t.spec);
				return e.set(t.job, n), {
					type: "bytes",
					job: t.job,
					seq: 0,
					bytes: n.begin()
				};
			}
			case "encode-rows":
			case "encode-end": {
				let r = e.get(t.job);
				if (!r || !("rows" in r)) throw Error(`Unknown encode job ${t.job}.`);
				return t.type === "encode-rows" ? {
					type: "bytes",
					job: t.job,
					seq: n,
					bytes: r.rows(t.rows)
				} : (e.delete(t.job), {
					type: "bytes",
					job: t.job,
					seq: n,
					bytes: r.end(t.final)
				});
			}
			case "decode-begin": return e.set(t.job, ee(t.spec)), {
				type: "records",
				job: t.job,
				seq: 0,
				records: []
			};
			case "decode-bytes":
			case "decode-end": {
				let r = e.get(t.job);
				if (!r || !("push" in r)) throw Error(`Unknown decode job ${t.job}.`);
				let i = t.type === "decode-bytes" ? r.push(t.bytes) : r.end();
				return t.type === "decode-end" && e.delete(t.job), {
					type: "records",
					job: t.job,
					seq: n,
					records: i,
					...r.delimiter !== void 0 && { delimiter: r.delimiter }
				};
			}
			case "release":
				e.delete(t.job);
				return;
		}
	} catch (r) {
		return e.delete(t.job), {
			type: "error",
			job: t.job,
			seq: n,
			message: r instanceof Error ? r.message : String(r)
		};
	}
}
function ne(e) {
	return e.byteOffset === 0 && e.byteLength === e.buffer.byteLength ? [e.buffer] : [];
}
var G = class extends Error {
	name = "StreamWorkerError";
};
function re(e) {
	if (e.type === "error") throw new G(e.message);
	return e;
}
function ie() {
	let e = /* @__PURE__ */ new Map();
	return {
		inWorker: !1,
		request: (t) => {
			try {
				let n = te(e, t);
				return Promise.resolve(re(n));
			} catch (e) {
				return Promise.reject(e instanceof Error ? e : Error(String(e)));
			}
		},
		close(t) {
			t === void 0 ? e.clear() : e.delete(t);
		}
	};
}
function ae(e) {
	let t = /* @__PURE__ */ new Map(), n = !1, r = (e) => {
		for (let n of t.values()) n.reject(e);
		t.clear();
	};
	return e.addEventListener("message", (e) => {
		let n = e.data, r = `${n.job}:${n.seq}`, i = t.get(r);
		i && (t.delete(r), n.type === "error" ? i.reject(new G(n.message)) : i.resolve(n));
	}), e.addEventListener("error", () => r(new G("The streaming worker crashed."))), {
		inWorker: !0,
		request(r, i = []) {
			if (n) return Promise.reject(new G("The streaming worker was closed."));
			let a = "seq" in r ? r.seq : 0;
			return new Promise((n, o) => {
				t.set(`${r.job}:${a}`, {
					resolve: n,
					reject: o
				}), e.postMessage(r, i);
			});
		},
		close(t) {
			n || (t !== void 0 && e.postMessage({
				type: "release",
				job: t
			}), n = !0, r(new G("The streaming worker was closed.")), e.terminate());
		}
	};
}
// ../gemini-lote3/packages/core/dist/grid/streaming-export.js
var oe = class extends Error {
	rowsWritten;
	name = "StreamExportError";
	constructor(e, t, n) {
		super(e, n), this.rowsWritten = t;
	}
}, se = [
	"csv",
	"jsonl",
	"xlsx"
], ce = {
	csv: _.csv ?? "text/csv;charset=utf-8",
	jsonl: "application/x-ndjson",
	xlsx: _.xlsx ?? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
}, K = 1048576, le = 16384;
function q() {
	return new DOMException("The export was aborted.", "AbortError");
}
function J() {
	let e = globalThis.scheduler;
	return typeof e?.yield == "function" ? e.yield() : new Promise((e) => setTimeout(e, 0));
}
function ue(e, t) {
	return new Promise((n, r) => {
		if (t.aborted) {
			r(q());
			return;
		}
		let i = setTimeout(() => {
			t.removeEventListener("abort", a), n();
		}, e), a = () => {
			clearTimeout(i), r(q());
		};
		t.addEventListener("abort", a, { once: !0 });
	});
}
function Y(e) {
	return e == null || e instanceof Date || typeof e == "string" || typeof e == "number" || typeof e == "boolean" || typeof e == "bigint" ? e : typeof e == "object" ? JSON.stringify(e) ?? "" : "";
}
function de(t, u, g, _) {
	let { grid: y } = t, x = (e, n) => {
		if (!t.onError) throw n;
		t.onError(e, n);
	};
	if (g === "jsonl") {
		let e = v(y, u, (e, n) => t.onError?.(e, n), (e) => _("non-finite", e));
		return {
			spec: { format: g },
			header: [],
			headerRows: 0,
			rowLimit: 1e400,
			prepare: (t) => e.map(t),
			final: () => void 0
		};
	}
	let S = s(y.getColumns(), u, (e) => {
		t.onDuplicate?.(e), _("duplicate-columns");
	}), C = (e) => e.exportHeader ?? e.header ?? e.id, w = u.includeHeader === !1 ? void 0 : e(S.map((e) => ({
		id: e.id,
		label: C(e)
	})), u, !1);
	if (g === "csv") {
		let e = u.valueMode === "formatted" && (h(u) || t.gridLocale !== void 0) ? m(u, t.gridLocale, (e) => _(e)) : void 0, r = u.valueMode ?? "raw";
		return {
			spec: {
				format: g,
				csv: u.csv ?? {}
			},
			header: (w?.rows ?? []).map((e) => e.map((e) => Y(b(e, u)))),
			headerRows: w?.rows.length ?? 0,
			rowLimit: 1e400,
			prepare: (t) => S.map((i) => {
				try {
					let a = y.getCellValue(t, i.id);
					return Y(b(n({
						row: t,
						column: i,
						value: a,
						format: "csv"
					}, r, e), u, {
						row: t,
						columnId: i.id,
						format: "csv"
					}));
				} catch (e) {
					return x(i.id, e), { verbatim: "" };
				}
			}),
			final: () => void 0
		};
	}
	if (S.length > le) throw RangeError("Too many XLSX columns. Use CSV.");
	let T = u, E = o((e) => _(e)), D = E.resolve({ font: { bold: !0 } }), O = T.xlsx?.wrapText === !0, k = (e, t, n) => {
		let r = e.exportNumberFormat ?? t?.numberFormat ?? (n ? "yyyy-mm-dd hh:mm:ss" : void 0), i = {
			...t,
			...r !== void 0 && { numberFormat: r },
			...(O || t?.alignment) && { alignment: {
				...O && { wrapText: !0 },
				...t?.alignment
			} }
		};
		return r !== void 0 || i.font || i.fill || i.border || i.alignment ? E.resolve(i) : 0;
	}, A = w?.rows.length ?? 0, j = (w?.rows ?? []).map((e, t) => {
		let n = t + 1;
		return `<row r="${n}">${e.map((e, t) => l(p(t, n), e, void 0, T, (e) => _(e), void 0, () => D)).join("")}</row>`;
	}), M = T.xlsx?.sheetName ?? "Sheet1", N = [...M.replace(/[[\]:*?/\\]/gu, "_").replace(/^'+|'+$/gu, "").trim()].slice(0, 31).join("") || "Sheet1";
	N !== M && _("sheet-name");
	let P = T.xlsx?.dateSystem === "1904", F = S.map((e) => e.exportWidth), I = F.some((e) => e !== void 0) ? `<cols>${F.map((e, t) => e === void 0 ? "" : `<col min="${t + 1}" max="${t + 1}" width="${e}" customWidth="1"/>`).join("")}</cols>` : "", L = A ? `<pane ySplit="${A}" topLeftCell="A${A + 1}" activePane="bottomLeft" state="frozen"/>` : "", R = u.valueMode ?? "raw";
	return {
		spec: {
			format: g,
			parts: [
				{
					name: "[Content_Types].xml",
					text: `${a}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${r}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${r}.styles+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${r}.worksheet+xml"/></Types>`
				},
				{
					name: "_rels/.rels",
					text: `${a}<Relationships xmlns="${d}"><Relationship Id="rId1" Type="${f}/officeDocument" Target="xl/workbook.xml"/></Relationships>`
				},
				{
					name: "xl/workbook.xml",
					text: `${a}<workbook xmlns="${i}" xmlns:r="${f}"><workbookPr date1904="${+!!P}"/><sheets><sheet name="${c(N)}" sheetId="1" r:id="rId1"/></sheets></workbook>`
				},
				{
					name: "xl/_rels/workbook.xml.rels",
					text: `${a}<Relationships xmlns="${d}"><Relationship Id="rId1" Type="${f}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${f}/styles" Target="styles.xml"/></Relationships>`
				}
			],
			streamed: {
				name: "xl/worksheets/sheet1.xml",
				prefix: `${a}<worksheet xmlns="${i}" xmlns:r="${f}"><sheetViews><sheetView workbookViewId="0">${L}</sheetView></sheetViews>${I}<sheetData>`
			}
		},
		header: j,
		headerRows: A,
		rowLimit: K - A,
		prepare(e, t) {
			let r = A + t + 1, i = "";
			return S.forEach((t, a) => {
				let o = p(a, r);
				try {
					let r = y.getCellValue(e, t.id), a = n({
						column: t,
						row: e,
						value: r,
						format: "xlsx"
					}, R), s = T.exportCellStyle?.({
						row: e,
						column: t,
						value: a
					});
					i += l(o, a, t, T, (e) => _(e, t.id), e, (e) => k(t, s, e));
				} catch (e) {
					x(t.id, e), i += `<c r="${o}"/>`;
				}
			}), `<row r="${r}">${i}</row>`;
		},
		final: () => ({
			suffix: "</sheetData></worksheet>",
			parts: [{
				name: "xl/styles.xml",
				text: `${a}${E.toXml(i)}`
			}]
		})
	};
}
async function fe(e, t, n, r) {
	let i = (e, t) => ({
		output: t,
		write: async (t) => void await e.write(t),
		close: async (t) => (t.length && await e.write(t), await e.close(), {}),
		abort: async (t) => void await e.abort?.(t)
	});
	if (e.fileHandle) {
		if (typeof e.fileHandle.createWritable == "function") return i(await e.fileHandle.createWritable(), "file");
		r("file-stream-unavailable");
	}
	if (e.writable) {
		let t = e.writable.getWriter();
		return i({
			write: (e) => t.write(e),
			close: () => t.close(),
			abort: (e) => t.abort(e)
		}, "stream");
	}
	let a = e.output ?? "download";
	if (a === "callback") {
		let t = e.onChunk;
		if (!t) throw TypeError("The \"callback\" output requires an onChunk function.");
		let n = 0;
		return {
			output: a,
			write: async (e) => void await t(e, {
				index: n++,
				last: !1
			}),
			close: async (e) => (await t(e, {
				index: n++,
				last: !0
			}), {}),
			abort: () => Promise.resolve()
		};
	}
	if (a === "string") {
		if (n === "xlsx") throw TypeError("The \"string\" output is not available for the binary \"xlsx\" format. Use \"blob\", \"download\" or \"callback\".");
		r("stream-buffered-output");
		let e = [];
		return {
			output: a,
			write: (t) => (e.push(t), Promise.resolve()),
			close: (t) => {
				e.push(t);
				let n = new TextDecoder("utf-8", { ignoreBOM: !0 }), r = "";
				for (let t of e) r += n.decode(t, { stream: !0 });
				return e.length = 0, Promise.resolve({ text: r + n.decode() });
			},
			abort: () => (e.length = 0, Promise.resolve())
		};
	}
	r("stream-blob-assembly");
	let o = [];
	return {
		output: a,
		write: (e) => (o.push(new Blob([e])), Promise.resolve()),
		close: (e) => {
			e.length && o.push(new Blob([e]));
			let n = new Blob(o, { type: t });
			return o = [], Promise.resolve({ blob: n });
		},
		abort: () => (o = [], Promise.resolve())
	};
}
function pe(e) {
	return { fetchRows: ({ startIndex: t, endIndex: n }) => ({
		rows: e.slice(t, n),
		totalCount: e.length,
		isLastBlock: n >= e.length
	}) };
}
function me(e) {
	let t = 0;
	return { async fetchRows({ startIndex: n, endIndex: r, signal: i, cursor: a }) {
		let o = await e.fetchWindow({
			requestId: ++t,
			startIndex: n,
			endIndex: r,
			signal: i,
			...a !== void 0 && { cursor: a }
		});
		return {
			rows: o.rows,
			...o.countKind !== "unknown" && o.totalCount !== void 0 && { totalCount: o.totalCount },
			...o.isLastBlock !== void 0 && { isLastBlock: o.isLastBlock },
			...o.nextCursor !== void 0 && { nextCursor: o.nextCursor }
		};
	} };
}
var X = 0;
async function he(e, n) {
	let r = e.now ?? (() => performance.now()), i = e.yieldToMain ?? J, a = r(), o = { ...n }, s = o.format, c = [], l = /* @__PURE__ */ new Set(), u = (e, t) => {
		let n = `${e}\u0000${t ?? ""}`;
		l.has(n) || (l.add(n), c.push({
			code: e,
			...t !== void 0 && { columnId: t }
		}));
	}, d = new AbortController(), f = () => d.abort(o.signal?.reason), p, m, h, _, v = !1, b = ++X, x = 0, S = (t, n) => e.events?.emit("exportError", {
		error: t,
		reason: n,
		format: String(s)
	}), C = async (e) => {
		o.signal?.removeEventListener("abort", f), d.signal.aborted || d.abort(e), e !== void 0 && await m?.abort(e).catch(() => void 0), p?.close(b), v && (v = !1, await Promise.resolve(h?.closeSnapshot?.(_)).catch(() => void 0));
	};
	try {
		if (o.signal?.aborted) throw q();
		let n = !1, l = [], S = {
			format: String(s),
			scope: o.scope,
			options: o,
			get defaultPrevented() {
				return n;
			},
			preventDefault() {
				n = !0;
			},
			waitUntil(e) {
				l.push(e);
			}
		};
		if (e.events) {
			let t = e.events.emitCollect("exportStart", S);
			if (t.errors.length) throw t.errors[0];
			l.push(...t.pending);
		}
		if (await Promise.all(l), n) throw new y();
		if (o.signal?.aborted) throw q();
		o.signal?.addEventListener("abort", f, { once: !0 });
		let w = o.format;
		if (!se.includes(w)) throw RangeError(`Streaming export supports ${se.join(", ")}; got "${String(o.format)}".`);
		let T = o.chunkSize ?? 1e3, E = Number.isFinite(T) ? Math.min(1e5, Math.max(1, Math.floor(T))) : 1e3;
		t(o) && u("stream-row-model-ignored");
		let D = de(e, o, w, u), O = o.mimeType ?? ce[w], k = o.fileName?.trim() || "export", A = k.toLowerCase().endsWith(`.${w}`) ? k : `${k}.${w}`, j;
		if (o.dataSource) h = o.dataSource, j = h.openSnapshot ? "snapshot" : "offset";
		else if (e.remoteSource) h = me(e.remoteSource), j = "offset";
		else {
			let t = e.getRows?.(o.scope) ?? [];
			o.scope === "selected" && t.length === 0 && u("empty-selection"), h = pe(t), j = "snapshot";
		}
		let M = o.createWorker ?? e.createWorker;
		if (o.useWorker && M) try {
			p = ae(M());
		} catch {
			u("worker-unavailable");
		}
		else o.useWorker && u("worker-unavailable");
		p ??= ie(), m = await fe(o, O, w, (e) => u(e)), h.openSnapshot && (_ = await h.openSnapshot(d.signal), v = !0);
		let N = Math.max(1, o.timeSliceMs ?? 12), P = r(), F = 0, I = () => {
			F = Math.max(F, r() - P);
		}, L = () => {
			P = r();
		}, R = () => {
			if (d.signal.aborted) throw q();
		}, z = 0, B = 0, V = 0, H = async (e) => {
			B = Math.max(B, e.length), I(), await m.write(e), L(), R(), z += e.length;
		}, U = async (e) => {
			I();
			let t = await p.request(e);
			if (L(), R(), t.type !== "bytes") throw Error("Unexpected streaming worker response.");
			return t.bytes;
		}, W = 0;
		await H(await U({
			type: "encode-begin",
			job: b,
			spec: D.spec
		})), D.header.length && await H(await U({
			type: "encode-rows",
			job: b,
			seq: ++W,
			rows: D.header
		}));
		let ee = Math.max(0, Math.floor(o.retry?.retries ?? 2)), te = Math.max(0, o.retry?.delayMs ?? 250), ne = Math.max(1, o.retry?.factor ?? 2), G = Math.max(0, o.retry?.maxDelayMs ?? 5e3), re = 0, K = 0, le = async (e, t) => {
			for (let n = 0;; n++) {
				R(), re++;
				try {
					return await h.fetchRows({
						startIndex: e,
						endIndex: e + E,
						signal: d.signal,
						attempt: n,
						...t !== void 0 && { cursor: t },
						...v && { snapshot: _ }
					});
				} catch (t) {
					if (R(), n >= ee) throw new oe(`Fetching rows ${e}-${e + E} failed after ${n + 1} attempt(s).`, x, { cause: t });
					K++, u("stream-retry"), await ue(Math.min(G, te * ne ** n), d.signal);
				}
			}
		}, J, Y = 0, X = 0, he = !1, ge = !1, Z, _e = 0, ve = (e, t) => {
			let n = le(e, t).then((e) => (Y += e.rows.length, X = Math.max(X, Y), e));
			return n.catch(() => void 0), n;
		}, Q = ve(0, void 0), ye = !0;
		for (; Q;) {
			let t;
			try {
				I(), t = await Q, L();
			} catch (e) {
				if (!(e instanceof oe) || !o.partialOnError) throw e;
				ge = !0, Z = e, u("partial-result");
				break;
			}
			Q = void 0, R(), ye && (ye = !1, o.dataSource && j === "offset" && t.nextCursor !== void 0 && (j = "cursor"), j === "offset" && (o.dataSource || e.remoteSource) && u("stream-offset-paging")), t.totalCount !== void 0 && (J = t.totalCount);
			let n = t.rows;
			_e += n.length;
			let s = n, c = t.isLastBlock === !0 || n.length === 0 || J !== void 0 && _e >= J;
			x + s.length > D.rowLimit && (s = s.slice(0, Math.max(0, D.rowLimit - x)), he = !0, c = !0, u("xlsx-row-limit")), c || (Q = ve(_e, t.nextCursor));
			let l = [];
			for (let e of s) l.push(D.prepare(e, x + l.length)), r() - P >= N && (I(), await i(), L(), R());
			l.length && (await H(await U({
				type: "encode-rows",
				job: b,
				seq: ++W,
				rows: l
			})), V++), x += s.length, Y -= n.length;
			let d = J === void 0 ? void 0 : J === 0 ? 100 : Math.min(100, Math.floor(x / J * 100)), f = r() - a, p = J !== void 0 && x > 0 ? Math.max(0, Math.round(f / x * (J - x))) : void 0;
			if (o.progress?.(x, J ?? x), e.events?.emit("exportProgress", {
				format: w,
				processedRows: x,
				totalRows: J ?? x,
				percent: d ?? 0,
				...p !== void 0 && { etaMs: p },
				bytesWritten: z,
				streaming: !0
			}), c) break;
		}
		let be = await U({
			type: "encode-end",
			job: b,
			seq: ++W,
			...D.final() !== void 0 && { final: D.final() }
		});
		B = Math.max(B, be.length), I();
		let $ = await m.close(be);
		z += be.length, await C(void 0);
		let xe = Math.max(0, r() - a), Se = m.output;
		Se === "download" && $.blob && ((e.download ?? g)($.blob, A) || u("download-unavailable"));
		let Ce = {
			chunkSize: E,
			chunks: V,
			bytesWritten: z,
			peakBufferedRows: X,
			peakChunkBytes: B,
			longestSliceMs: Math.round(F * 100) / 100,
			worker: p.inWorker,
			consistency: j,
			fetches: re,
			retries: K
		};
		return e.events?.emit("exportComplete", {
			format: w,
			scope: o.scope,
			fileName: A,
			output: Se,
			rowCount: x,
			durationMs: xe,
			warnings: c
		}), {
			fileName: A,
			mimeType: O,
			rowCount: x,
			warnings: c,
			partial: ge,
			truncated: he,
			...Z !== void 0 && { error: Z },
			...$.blob && { blob: $.blob },
			...$.text !== void 0 && { text: $.text },
			stats: Ce
		};
	} catch (e) {
		let t = o.signal?.aborted === !0 || e instanceof DOMException && e.name === "AbortError", n = t ? "aborted" : e instanceof y ? "cancelled" : "failed", r = t ? q() : e;
		throw await C(r), S(r, n), r;
	}
}
export { O as i, ae as n, ne as r, he as runStreamingExport, ie as t, J as yieldToMain };
