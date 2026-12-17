import { t as e } from "./warui-rolldown-runtime.mjs";
import { t } from "./warui-spreadsheet-formulas.mjs";
import { n, t as r } from "./warui-zip-store.mjs";
// ../gemini-lote3/packages/core/dist/grid/renderer.js
function i(e, t, n) {
	let r = /* @__PURE__ */ new Map();
	return {
		get size() {
			return r.size;
		},
		add(i) {
			if (r.has(i)) throw Error("The renderer is already attached.");
			let a = new AbortController(), o = a.signal, s, c = !1, l = !1, u = () => {
				if (r.delete(i)) {
					s = void 0, a.abort();
					try {
						i.detach?.();
					} catch (e) {
						n(e);
					}
				}
			}, d = async (e) => {
				c = !0;
				try {
					for (e && await i.render(e, o); s && !o.aborted;) {
						let e = s;
						s = void 0;
						try {
							await i.render(e, o);
						} catch (e) {
							n(e);
						}
					}
				} finally {
					c = !1;
				}
			}, f = {
				first() {
					return l = !0, s = void 0, d(e());
				},
				measure: async () => {
					o.aborted || await i.measure?.(o);
				},
				send(e) {
					o.aborted || (s = e, l && !c && d().catch(n));
				},
				release: u
			};
			r.set(i, f);
			try {
				i.connect?.({
					signal: o,
					dispatchIntent: (e) => {
						o.aborted || t(e);
					}
				});
			} catch (e) {
				throw u(), e;
			}
			return f;
		},
		remove(e) {
			let t = r.get(e);
			return t ? (t.release(), !0) : !1;
		},
		update() {
			if (!r.size) return;
			let t;
			try {
				t = e();
			} catch (e) {
				n(e);
				return;
			}
			for (let e of [...r.values()]) e.send(t);
		},
		clear() {
			for (let e of [...r.values()]) e.release();
		}
	};
}
function a(e) {
	if (typeof e == "string" || typeof e == "boolean") return e;
	if (typeof e == "number") return Number.isFinite(e) ? e : null;
	if (typeof e == "bigint") return String(e);
	if (e == null) return null;
	try {
		return JSON.stringify(e) ?? null;
	} catch {
		return null;
	}
}
// ../gemini-lote3/packages/core/dist/grid/export-headers.js
function o(e) {
	let t = /* @__PURE__ */ new Map(), n = (e, r) => {
		let i = [...r, e];
		for (let r of e.children) typeof r == "string" ? t.has(r) || t.set(r, i) : n(r, i);
	};
	for (let t of e) n(t, []);
	return t;
}
function s(e, t, n) {
	let r = t.headerGroupMode ?? "merge", i = t.headerGroups ?? [], a = e.map(({ label: e }) => e);
	if (!i.length || r === "omit") return {
		rows: [a],
		merges: [],
		mode: r
	};
	let s = o(i), c = e.map(({ id: e }) => s.get(e) ?? []);
	if (r === "flatten") {
		let n = t.flattenSeparator ?? " / ";
		return {
			rows: [e.map(({ label: e }, t) => [...(c[t] ?? []).map((e) => e.label), e].join(n))],
			merges: [],
			mode: "flatten"
		};
	}
	let l = Math.max(0, ...c.map((e) => e.length));
	if (l === 0) return {
		rows: [a],
		merges: [],
		mode: r
	};
	let u = r === "merge" && !n ? "repeat" : r, d = Array.from({ length: l + 1 }, () => e.map(() => "")), f = [];
	for (let t = 0; t < l; t++) {
		let n = 0;
		for (; n < e.length;) {
			let r = c[n]?.[t];
			if (!r) {
				n++;
				continue;
			}
			let i = n;
			for (; i + 1 < e.length && c[i + 1]?.[t] === r && (c[i + 1] ?? []).slice(0, t).every((e, t) => e === c[n]?.[t]);) i++;
			for (let e = n; e <= i; e++) (u === "repeat" || e === n) && (d[t][e] = r.label);
			u === "merge" && i > n && f.push({
				firstRow: t,
				lastRow: t,
				firstColumn: n,
				lastColumn: i
			}), n = i + 1;
		}
	}
	return e.forEach(({ label: e }, t) => {
		let n = (c[t] ?? []).length;
		d[u === "merge" ? n : l][t] = e, u === "merge" && n < l && f.push({
			firstRow: n,
			lastRow: l,
			firstColumn: t,
			lastColumn: t
		});
	}), {
		rows: d,
		merges: f,
		mode: u
	};
}
// ../gemini-lote3/packages/core/dist/grid/aggregation.js
function c(e, t = 1) {
	let n = 0, r = 0;
	for (let i of e) {
		let e = i / t, a = n + e;
		if (!Number.isFinite(a)) return a;
		r += Math.abs(n) >= Math.abs(e) ? n - a + e : e - a + n, n = a;
	}
	return n + r;
}
function l(e, t, n) {
	if (t === "count") return e.length;
	let r = [], i = 1e400, a = -1e400;
	for (let t of e) {
		let e = n(t);
		typeof e == "number" && Number.isFinite(e) && (i = Math.min(i, e), a = Math.max(a, e), r.push(e));
	}
	if (!r.length) return;
	if (t === "min") return i;
	if (t === "max") return a;
	let o = t === "avg" ? r.length : 1, s = c(r);
	if (Number.isFinite(s)) return s / o;
	let l = Math.max(Math.abs(i), Math.abs(a));
	return c(r, l) / o * l;
}
// ../gemini-lote3/packages/core/dist/grid/grouping.js
function u(e) {
	let t = Object.freeze([]), n;
	function r(n, i, a) {
		let o = i[a];
		if (o === void 0) return t;
		let s = /* @__PURE__ */ new Map();
		for (let t of n) {
			let n = e(t, o), r = s.get(n);
			r ? r.push(t) : s.set(n, [t]);
		}
		return Object.freeze(Array.from(s, ([e, t]) => Object.freeze({
			key: e,
			rows: Object.freeze(t),
			childCount: t.length,
			...a + 1 < i.length && { children: r(t, i, a + 1) }
		})));
	}
	return {
		read(e, t) {
			if (n?.rows === e && n.columns === t) return n.groups;
			let i = r(e, t, 0);
			return n = {
				rows: e,
				columns: t,
				groups: i
			}, i;
		},
		clear() {
			n = void 0;
		}
	};
}
function d(e, t) {
	return e.length === t.length && e.every((e, n) => e === t[n] || Object.is(e, t[n]));
}
function f(e, t) {
	let n = e, r;
	for (let e of t) {
		if (r = n.find((t) => t.key === e || Object.is(t.key, e)), !r) return;
		n = r.children ?? [];
	}
	return r;
}
function p(e, t) {
	return f(e, t) !== void 0;
}
// ../gemini-lote3/packages/core/dist/grid/export-rows.js
function m(e) {
	return e.rowGroups !== void 0 || e.groupTotals === !0 || e.grandTotal === !0;
}
function h(e) {
	return e == null || e === "" ? "(blank)" : e instanceof Date ? e.toISOString() : typeof e == "object" ? JSON.stringify(e) ?? "" : typeof e == "string" ? e : typeof e == "number" || typeof e == "boolean" || typeof e == "bigint" ? String(e) : "";
}
function g(e, t, n) {
	if (t.exportAggregate) return {
		value: t.exportAggregate(n.map((n) => e.getCellValue(n, t.id))),
		aggregate: "custom"
	};
	if (t.aggregate) return {
		value: l(n, t.aggregate, (n) => e.getCellValue(n, t.id)),
		aggregate: t.aggregate
	};
}
function _(e, t, n, r) {
	let i = r.rowGroups === void 0 && !r.groupTotals ? [] : e.getGroupBy?.() ?? [], a = (r.rowGroups ?? "include") === "flatten", o = new Set(n.map(({ id: e }) => e)), s = [...a ? i.flatMap((t) => {
		let n = e.getColumns().find((e) => e.id === t);
		return n && !o.has(t) ? [n] : [];
	}) : [], ...n], c = [], l = (t, n) => {
		let r = /* @__PURE__ */ new Map();
		for (let i of s) {
			if (i === n) continue;
			let a = g(e, i, t);
			a && r.set(i.id, a);
		}
		return r;
	}, d = s[0], f = i.length ? u((t, n) => e.getCellValue(t, n)).read(t, i) : [], m = (t, n, i) => {
		for (let o of t) {
			let t = [...n, o.key], s = r.collapsedGroups !== "respect" || !e.getGroupedRows || !p(e.getGroupedRows(), t) || (e.isGroupExpanded?.(t) ?? !0);
			a || c.push({
				kind: "group",
				level: i,
				label: `${h(o.key)} (${o.childCount})`
			});
			let u = c.length, f = !1;
			if (s) {
				if (o.children) f = !0, m(o.children, t, i + 1);
				else for (let e of o.rows) c.push({
					kind: "leaf",
					level: i + 1,
					row: e
				});
			}
			r.groupTotals && c.push({
				kind: "subtotal",
				level: i,
				label: `Total ${h(o.key)}`,
				aggregates: l(o.rows, d),
				...s && c.length > u && {
					span: {
						first: u,
						last: c.length - 1
					},
					nested: f
				}
			});
		}
	};
	if (f.length) m(f, [], 0);
	else for (let e of t) c.push({
		kind: "leaf",
		level: 0,
		row: e
	});
	if (r.grandTotal) {
		let e = c.some(({ kind: e }) => e === "subtotal");
		c.push({
			kind: "total",
			level: 0,
			label: "Total",
			aggregates: l(t, d),
			...c.length > 0 && r.collapsedGroups !== "respect" && {
				span: {
					first: 0,
					last: c.length - 1
				},
				nested: e || f.length > 0
			}
		});
	}
	return {
		records: c,
		columns: s
	};
}
// ../gemini-lote3/packages/core/dist/grid/export-locale.js
var v = /* @__PURE__ */ new Set([
	"ar",
	"he",
	"fa",
	"ur",
	"ps",
	"sd",
	"ug",
	"yi",
	"dv",
	"ckb"
]);
function y(e) {
	try {
		let t = new Intl.Locale(e);
		return (t.getTextInfo?.().direction ?? t.textInfo?.direction) || (v.has(t.language) ? "rtl" : "ltr");
	} catch {
		return "ltr";
	}
}
function b(e) {
	try {
		return Intl.NumberFormat.supportedLocalesOf(e).length > 0;
	} catch {
		return !1;
	}
}
function x(e, t, n = () => void 0) {
	let r = e ?? t;
	return r === void 0 ? "en-US" : b(r) ? r : (n("unsupported-locale"), "en-US");
}
function S(e, t, n = () => void 0) {
	let r = x(e.locale, t, n), i = e.timeZone;
	if (i !== void 0) try {
		new Intl.DateTimeFormat(r, { timeZone: i });
	} catch {
		n("unsupported-time-zone"), i = "UTC";
	}
	let a = new Intl.NumberFormat(r, e.numberFormat), o = i === void 0 ? {} : { timeZone: i }, s = new Intl.DateTimeFormat(r, e.dateFormat ? {
		...e.dateFormat,
		...o
	} : {
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		...o
	}), c = new Intl.DateTimeFormat(r, {
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
		...o
	}), l = new Intl.DateTimeFormat("en-US", {
		hour: "numeric",
		minute: "numeric",
		second: "numeric",
		hourCycle: "h23",
		...i !== void 0 && { timeZone: i }
	}), u = e.dateFormat !== void 0, d = (e) => Number.isFinite(e.getTime()) ? u ? s.format(e) : (l.formatToParts(e).every(({ type: e, value: t }) => ![
		"hour",
		"minute",
		"second"
	].includes(e) || Number(t) === 0) ? s : c).format(e) : "";
	return {
		locale: r,
		timeZone: i,
		direction: y(r),
		lang: r,
		formatNumber: (e) => a.format(e),
		formatDate: d,
		format(e) {
			if (typeof e == "number" && Number.isFinite(e)) return a.format(e);
			if (e instanceof Date) return d(e);
		}
	};
}
function ee(e) {
	return e.locale !== void 0 || e.timeZone !== void 0 || e.dateFormat !== void 0 || e.numberFormat !== void 0;
}
// ../gemini-lote3/packages/core/dist/grid/csv-export.js
function te(e, t, n) {
	let { column: r, row: i, value: a } = e;
	if (r.exportValueGetter) return r.exportValueGetter(e);
	if (t === "formatted") {
		let e = r.exportFormatter?.(a) ?? r.valueFormatter?.(a, i);
		if (e !== void 0) return e.replace(/<[^<>]*>/gu, "");
		let t = n?.format(a);
		if (t !== void 0) return t;
	}
	return a;
}
function ne(e) {
	let t = e.delimiter ?? ",", n = e.quoteChar ?? "\"";
	if ([...t].length !== 1 || [...n].length !== 1 || /[\r\n]/u.test(t + n)) throw RangeError("CSV delimiter and quote must each be one character other than a line break.");
	if (t === n) throw RangeError("CSV delimiter and quote must differ.");
	return (r) => {
		let i = typeof r == "number" && Number.isFinite(r), o = r instanceof Date ? Number.isNaN(r.getTime()) ? "" : r.toISOString() : typeof r == "object" && r ? JSON.stringify(r) ?? "" : String(a(r) ?? ""), s = i && e.decimalSeparator === "," ? o.replace(".", ",") : o;
		return e.quoteMode === "all" || e.quoteMode === "nonNumeric" && !i || s.includes(t) || s.includes(n) || /[\r\n]/u.test(s) ? `${n}${s.replaceAll(n, n + n)}${n}` : s;
	};
}
function re(e, t, n) {
	let r = (e) => e.exportable !== !1 && e.utility === void 0;
	if (t.columns) {
		if (!t.columns.length) throw RangeError("CSV export requires at least one column.");
		let i = new Map(e.map((e) => [e.id, e])), a = [...new Set(t.columns.filter((e) => !i.has(e)))];
		if (a.length) throw RangeError(`Unknown CSV export columns: ${a.join(", ")}.`);
		let o = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Set();
		for (let e of t.columns) o.has(e) ? s.add(e) : o.add(e);
		return s.size && n?.([...s]), [...o].flatMap((e) => {
			let t = i.get(e);
			return t && r(t) ? [t] : [];
		});
	}
	let i = e.filter((e) => !e.hidden && r(e)).map((e, t) => ({
		column: e,
		index: t
	})).sort((e, t) => (e.column.exportOrder ?? e.index) - (t.column.exportOrder ?? t.index)).map(({ column: e }) => e);
	return t.includeHiddenColumns ? [...i, ...e.filter((e) => e.hidden && r(e))] : i;
}
function C(e, n, r, i, a, o, c) {
	let l = r.csv ?? {}, u = ne(l), d = l.delimiter ?? ",", f = re(e.getColumns(), r, a), p = r.valueMode === "formatted" && (ee(r) || c !== void 0) ? S(r, c, o) : void 0, h = m(r) ? _(e, n, f, r) : void 0, g = h?.columns ?? f, v = h?.records ?? n.map((e) => ({
		kind: "leaf",
		level: 0,
		row: e
	})), y = (e) => u(e), b = v.map((n, a) => (r.signal?.throwIfAborted(), r.progress?.(a + 1, v.length), g.map((a, o) => {
		if (n.kind !== "leaf" || n.row === void 0) {
			if (o === 0 && n.label !== void 0) return y(t(n.label, r));
			let e = n.aggregates?.get(a.id)?.value;
			return e == null ? "" : y(e);
		}
		let s = n.row;
		try {
			let n = e.getCellValue(s, a.id);
			return u(t(te({
				row: s,
				column: a,
				value: n,
				format: r.format
			}, r.valueMode ?? "raw", p), r, {
				row: s,
				columnId: a.id,
				format: "csv"
			}));
		} catch (e) {
			if (!i) throw e;
			return i(a.id, e), "";
		}
	}).join(d)));
	if (r.includeHeader !== !1) {
		let e = s(g.map((e) => ({
			id: e.id,
			label: e.exportHeader ?? e.header ?? e.id
		})), r, !1);
		b.unshift(...e.rows.map((e) => e.map((e) => u(t(e, r))).join(d)));
	}
	let x = r.fileName?.trim() || "export", C = l.lineEnding ?? "\r\n", w = b.join(C);
	return {
		fileName: /\.csv$/iu.test(x) ? x : `${x}.csv`,
		text: (l.includeBom ? "﻿" : "") + w + (l.lineEnding && b.length ? C : "")
	};
}
function w(e, t = "csv") {
	if (typeof document > "u") return;
	let n = URL.createObjectURL(new Blob([e.text], { type: t === "json" ? "application/json" : "text/csv;charset=utf-8" })), r = document.createElement("a");
	r.href = n, r.download = e.fileName;
	try {
		r.click();
	} finally {
		setTimeout(() => URL.revokeObjectURL(n), 0);
	}
}
// ../gemini-lote3/packages/core/dist/grid/link-column.js
var ie = /* @__PURE__ */ new Set([
	"http:",
	"https:",
	"mailto:",
	"tel:"
]);
function T(e, t) {
	return t.some((t) => {
		let n = t.startsWith("*."), r = n ? t.slice(2) : t;
		if (!r || /[\s/:@?#]/u.test(r)) return !1;
		try {
			let t = new URL(`https://${r}`).hostname;
			return n ? e.endsWith(`.${t}`) : e === t;
		} catch {
			return !1;
		}
	});
}
function ae(e, t, n = {}) {
	if (!e.trim() || e.length > 8192 || /[\u0000-\u001f\u007f]/u.test(e)) return {
		allowed: !1,
		reason: "invalid"
	};
	let r = e.trim(), i;
	try {
		i = new URL(r);
	} catch {
		if (!n.allowRelative) return {
			allowed: !1,
			reason: "relative"
		};
		try {
			let e = new URL(t);
			if (i = new URL(r, e), i.origin !== e.origin) return {
				allowed: !1,
				reason: "relative"
			};
		} catch {
			return {
				allowed: !1,
				reason: "invalid"
			};
		}
	}
	let a = n.allowedProtocols?.map((e) => `${e.toLowerCase().replace(/:$/u, "")}:`);
	return !ie.has(i.protocol) || a && !a.includes(i.protocol) ? {
		allowed: !1,
		reason: "protocol"
	} : i.username || i.password ? {
		allowed: !1,
		reason: "credentials"
	} : n.allowedHosts && i.hostname && !T(i.hostname, n.allowedHosts) ? {
		allowed: !1,
		reason: "host"
	} : {
		allowed: !0,
		url: i
	};
}
// ../gemini-lote3/packages/core/dist/grid/xlsx-images.js
var E = new TextDecoder("latin1");
function oe(e) {
	if (e.length > 8 && e[0] === 137 && E.decode(e.subarray(1, 4)) === "PNG") return "png";
	if (e.length > 4 && e[0] === 255 && e[1] === 216) return "jpeg";
	if (e.length > 6 && E.decode(e.subarray(0, 3)) === "GIF") return "gif";
}
function D(e, t) {
	let n = new DataView(e.buffer, e.byteOffset, e.byteLength);
	try {
		if (t === "png") return {
			width: n.getUint32(16),
			height: n.getUint32(20)
		};
		if (t === "gif") return {
			width: n.getUint16(6, !0),
			height: n.getUint16(8, !0)
		};
		let r = 2;
		for (; r + 9 < e.length;) {
			if (e[r] !== 255) return;
			let t = e[r + 1] ?? 0;
			if (t >= 192 && t <= 207 && ![
				196,
				200,
				204
			].includes(t)) return {
				height: n.getUint16(r + 5),
				width: n.getUint16(r + 7)
			};
			r += 2 + n.getUint16(r + 2);
		}
	} catch {
		return;
	}
}
function O(e) {
	let t = /^data:image\/(png|jpeg|jpg|gif);base64,([A-Za-z0-9+/=\s]+)$/iu.exec(e);
	if (!t?.[1] || !t[2]) return;
	let n = atob(t[2].replace(/\s/gu, "")), r = Uint8Array.from(n, (e) => e.charCodeAt(0)), i = t[1].toLowerCase();
	return {
		data: r,
		type: i === "jpg" ? "jpeg" : i
	};
}
function se(e, t) {
	let n = typeof e == "string" ? O(e) : e ?? void 0;
	if (!n || n.data.length === 0 || n.data.length > 1e7) return;
	let r = oe(n.data);
	if (!r || n.type && n.type !== r) return;
	let i = D(n.data, r), a = Math.max(8, Math.min(1e3, t.width ?? 64)), o = Math.max(8, Math.min(1e3, t.height ?? 64));
	if (t.fit === "fill" || !i || i.width === 0 || i.height === 0) return {
		data: n.data,
		type: r,
		width: a,
		height: o
	};
	let s = Math.min(a / i.width, o / i.height);
	return {
		data: n.data,
		type: r,
		width: Math.max(1, Math.round(i.width * s)),
		height: Math.max(1, Math.round(i.height * s))
	};
}
var k = 9525;
function ce(e) {
	let t = (e) => e.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll("\"", "&quot;");
	return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">${e.map((e, n) => `<xdr:oneCellAnchor><xdr:from><xdr:col>${e.column}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${e.row}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:ext cx="${e.width * k}" cy="${e.height * k}"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="${n + 2}" name="Picture ${n + 1}" descr="${t(e.alt)}"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr><xdr:blipFill><a:blip r:embed="${e.relId}"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${e.width * k}" cy="${e.height * k}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor>`).join("")}</xdr:wsDr>`;
}
// ../gemini-lote3/packages/core/dist/grid/xlsx-styles.js
var le = {
	bold: { font: { bold: !0 } },
	accent: {
		font: {
			bold: !0,
			color: "#FFFFFF"
		},
		fill: { color: "#1F4E79" },
		alignment: { vertical: "center" }
	},
	subtle: {
		font: { bold: !0 },
		fill: { color: "#E7E6E6" },
		border: { bottom: {
			style: "thin",
			color: "#7F7F7F"
		} }
	}
}, ue = /* @__PURE__ */ new Map([
	["General", 0],
	["0", 1],
	["0.00", 2],
	["#,##0", 3],
	["#,##0.00", 4],
	["0%", 9],
	["0.00%", 10]
]);
function de(e) {
	if (!e.length || e.length > 255 || /[\u0000-\u001F<>]/u.test(e)) return !1;
	if (e === "General") return !0;
	if ((e.match(/"/gu)?.length ?? 0) % 2 != 0) return !1;
	let t = e.replace(/"[^"]*"/gu, "").replace(/\\./gu, "").replace(/\[[^\]]*\]/gu, (e) => e.includes("[") ? "" : e);
	if (/[[\]]/u.test(t) || e.split(";").length > 4) return !1;
	let n = t.replace(/General/gu, "0");
	return /^[0#?.,%+\-/:;@*_()$€£¥ eEyYmMdDhHsSAaPp]*$/u.test(n) ? /[0#?@yYmMdDhHsS]/u.test(n) || /General/u.test(t) : !1;
}
function A(e) {
	let t = /^#?([0-9a-f]{6}|[0-9a-f]{8})$/iu.exec(e);
	if (!t) return;
	let n = t[1].toUpperCase();
	return n.length === 6 ? `FF${n}` : n;
}
function j(e) {
	return e.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("\"", "&quot;");
}
function M(e = () => void 0) {
	let t = ["<font><sz val=\"11\"/><name val=\"Calibri\"/></font>"], n = ["<fill><patternFill patternType=\"none\"/></fill>", "<fill><patternFill patternType=\"gray125\"/></fill>"], r = ["<border><left/><right/><top/><bottom/><diagonal/></border>"], i = [], a = /* @__PURE__ */ new Map(), o = [{
		numFmtId: 0,
		fontId: 0,
		fillId: 0,
		borderId: 0,
		alignment: "",
		protection: ""
	}], s = /* @__PURE__ */ new Map();
	s.set(JSON.stringify(o[0]), 0);
	let c = (e, t) => {
		let n = e.indexOf(t);
		return n >= 0 ? n : (e.push(t), e.length - 1);
	}, l = (t) => {
		if (t === void 0) return;
		let n = A(t);
		return n || e("invalid-color"), n;
	}, u = (t) => {
		if (t === void 0) return 0;
		if (!de(t)) return e("invalid-number-format"), 0;
		let n = ue.get(t);
		if (n !== void 0) return n;
		let r = a.get(t);
		if (r !== void 0) return r;
		let o = 164 + i.length;
		return i.push(`<numFmt numFmtId="${o}" formatCode="${j(t)}"/>`), a.set(t, o), o;
	}, d = {
		numFmtId: u("yyyy-mm-dd hh:mm:ss"),
		fontId: 0,
		fillId: 0,
		borderId: 0,
		alignment: "",
		protection: ""
	};
	o.push(d), s.set(JSON.stringify(d), 1);
	function f(e, t) {
		if (!t) return `<${e}/>`;
		let n = l(t.color);
		return `<${e} style="${t.style}">${n ? `<color rgb="${n}"/>` : "<color auto=\"1\"/>"}</${e}>`;
	}
	return {
		resolve(e) {
			if (!e) return 0;
			let i = 0;
			if (e.font) {
				let n = l(e.font.color);
				i = c(t, `<font>${e.font.bold ? "<b/>" : ""}${e.font.italic ? "<i/>" : ""}${e.font.underline ? "<u/>" : ""}<sz val="${e.font.size ?? 11}"/>${n ? `<color rgb="${n}"/>` : ""}<name val="${j(e.font.name ?? "Calibri")}"/></font>`);
			}
			let a = 0;
			if (e.fill) {
				let t = l(e.fill.color);
				t && (a = c(n, `<fill><patternFill patternType="solid"><fgColor rgb="${t}"/><bgColor indexed="64"/></patternFill></fill>`));
			}
			let d = 0;
			e.border && (d = c(r, `<border>${f("left", e.border.left)}${f("right", e.border.right)}${f("top", e.border.top)}${f("bottom", e.border.bottom)}<diagonal/></border>`));
			let p = e.alignment ? `<alignment${e.alignment.horizontal ? ` horizontal="${e.alignment.horizontal}"` : ""}${e.alignment.vertical ? ` vertical="${e.alignment.vertical}"` : ""}${e.alignment.wrapText ? " wrapText=\"1\"" : ""}/>` : "", m = e.protection ? `<protection${e.protection.locked === !1 ? " locked=\"0\"" : ""}${e.protection.hidden ? " hidden=\"1\"" : ""}/>` : "", h = {
				numFmtId: u(e.numberFormat),
				fontId: i,
				fillId: a,
				borderId: d,
				alignment: p,
				protection: m
			}, g = JSON.stringify(h), _ = s.get(g);
			return _ === void 0 ? (o.push(h), s.set(g, o.length - 1), o.length - 1) : _;
		},
		get size() {
			return o.length;
		},
		toXml(e) {
			let a = o.map((e) => {
				let t = `numFmtId="${e.numFmtId}" fontId="${e.fontId}" fillId="${e.fillId}" borderId="${e.borderId}" xfId="0"${e.numFmtId ? " applyNumberFormat=\"1\"" : ""}${e.fontId ? " applyFont=\"1\"" : ""}${e.fillId ? " applyFill=\"1\"" : ""}${e.borderId ? " applyBorder=\"1\"" : ""}${e.alignment ? " applyAlignment=\"1\"" : ""}${e.protection ? " applyProtection=\"1\"" : ""}`;
				return e.alignment || e.protection ? `<xf ${t}>${e.alignment}${e.protection}</xf>` : `<xf ${t}/>`;
			}).join("");
			return `<styleSheet xmlns="${e}"><numFmts count="${i.length}">${i.join("")}</numFmts><fonts count="${t.length}">${t.join("")}</fonts><fills count="${n.length}">${n.join("")}</fills><borders count="${r.length}">${r.join("")}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${o.length}">${a}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
		}
	};
}
function fe(e, t = {}) {
	let n = t.max ?? 60, r = Math.min(t.min ?? 6, n), i = 0;
	for (let t of e) for (let e of t.split(/\r\n|\r|\n/u)) i = Math.max(i, [...e].length);
	return Math.min(n, Math.max(r, i + 2));
}
// ../gemini-lote3/packages/core/dist/grid/xlsx-parts.js
var N = "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>", P = "http://schemas.openxmlformats.org/spreadsheetml/2006/main", F = "http://schemas.openxmlformats.org/officeDocument/2006/relationships", I = "http://schemas.openxmlformats.org/package/2006/relationships", L = "application/vnd.openxmlformats-officedocument.spreadsheetml";
function R(e) {
	return e.replace(/[\u0000-\u0008\u000B-\u000C\u000E-\u001F￾￿]/gu, "�").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("\"", "&quot;").replaceAll("'", "&apos;").replaceAll("\r", "&#13;");
}
function z(e) {
	let t = "";
	for (let n = e + 1; n > 0; n = Math.floor((n - 1) / 26)) t = String.fromCharCode(65 + (n - 1) % 26) + t;
	return t;
}
var pe = {
	Letter: 1,
	Legal: 5,
	A3: 8,
	A4: 9
};
function me(e) {
	return R(e.replaceAll("&", "&&").replaceAll("{page}", "&P").replaceAll("{pages}", "&N").replaceAll("{date}", "&D"));
}
function he(e) {
	let t = e.margins ?? {}, n = `<pageMargins left="${t.left ?? .7}" right="${t.right ?? .7}" top="${t.top ?? .75}" bottom="${t.bottom ?? .75}" header="0.3" footer="0.3"/>`, r = `<pageSetup${e.size ? ` paperSize="${pe[e.size]}"` : ""}${e.orientation ? ` orientation="${e.orientation}"` : ""}/>`, i = e.header || e.footer ? `<headerFooter>${e.header ? `<oddHeader>&amp;C${me(e.header)}</oddHeader>` : ""}${e.footer ? `<oddFooter>&amp;C${me(e.footer)}</oddFooter>` : ""}</headerFooter>` : "";
	return n + r + i;
}
function B(e) {
	let t = 0;
	for (let n = e.length - 1; n >= 0; n--) t = t >> 14 & 1 | t << 1 & 32767, t ^= e.charCodeAt(n);
	return t = t >> 14 & 1 | t << 1 & 32767, t ^= e.length, t ^= 52811, t.toString(16).toUpperCase().padStart(4, "0");
}
function ge(e) {
	let t = new Set(e.allow ?? []), n = (e, n) => t.has(n) ? ` ${e}="0"` : "";
	return `<sheetProtection sheet="1" objects="1" scenarios="1"${e.password ? ` password="${B(e.password)}"` : ""}${n("sort", "sort")}${n("autoFilter", "filter")}${n("formatColumns", "formatColumns")}${n("formatRows", "formatRows")}${n("formatCells", "formatCells")}${n("insertRows", "insertRows")}${n("deleteRows", "deleteRows")}/>`;
}
function _e(e, t) {
	let n = (e ?? "").replace(/[^\p{L}\p{N}_.]/gu, "_").replace(/^[^\p{L}_]+/u, "_");
	return (!n || /^[a-z]{1,3}\d+$/iu.test(n) || /^[rc]$/iu.test(n)) && (n = `${n || t}_`), n.slice(0, 255) || t;
}
function ve(e) {
	let { options: t } = e, n = e.headers.map((t, n) => `<tableColumn id="${n + 1}" name="${R(t)}"${e.totals ? e.totals[n] ? " totalsRowFunction=\"sum\"" : n === 0 ? " totalsRowLabel=\"Total\"" : "" : ""}/>`).join("");
	return `${N}<table xmlns="${P}" id="${e.id}" name="${e.name}" displayName="${e.name}" ref="${e.ref}"${e.totals ? " totalsRowCount=\"1\"" : ""}><autoFilter ref="${e.filterRef}"/><tableColumns count="${e.headers.length}">${n}</tableColumns><tableStyleInfo name="${R(t.style ?? "TableStyleMedium2")}" showFirstColumn="0" showLastColumn="0" showRowStripes="${t.bandedRows === !1 ? 0 : 1}" showColumnStripes="${+!!t.bandedColumns}"/></table>`;
}
function ye(e) {
	let t = [...new Set(e.map((e) => e.author))], n = e.map((e) => `<comment ref="${e.ref}" authorId="${t.indexOf(e.author)}"><text><r><t xml:space="preserve">${R(e.text.slice(0, 32767))}</t></r></text></comment>`).join("");
	return `${N}<comments xmlns="${P}"><authors>${t.map((e) => `<author>${R(e)}</author>`).join("")}</authors><commentList>${n}</commentList></comments>`;
}
function be(e, t) {
	let n = t.map(({ row: t, column: n }, r) => `<v:shape id="_x0000_s${e * 1024 + 1025 + r}" type="#_x0000_t202" style="position:absolute;margin-left:80pt;margin-top:5pt;width:160pt;height:60pt;z-index:${r + 1};visibility:hidden" fillcolor="#ffffe1" o:insetmode="auto"><v:fill color2="#ffffe1"/><v:shadow on="t" color="black" obscured="t"/><v:path o:connecttype="none"/><v:textbox style="mso-direction-alt:auto"><div style="text-align:left"></div></v:textbox><x:ClientData ObjectType="Note"><x:MoveWithCells/><x:SizeWithCells/><x:Anchor>${n + 1}, 15, ${Math.max(0, t - 1)}, 2, ${n + 3}, 15, ${t + 3}, 4</x:Anchor><x:AutoFill>False</x:AutoFill><x:Row>${t}</x:Row><x:Column>${n}</x:Column></x:ClientData></v:shape>`).join("");
	return `<xml xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><o:shapelayout v:ext="edit"><o:idmap v:ext="edit" data="${e + 1}"/></o:shapelayout><v:shapetype id="_x0000_t202" coordsize="21600,21600" o:spt="202" path="m,l,21600r21600,l21600,xe"><v:stroke joinstyle="miter"/><v:path gradientshapeok="t" o:connecttype="rect"/></v:shapetype>${n}</xml>`;
}
function V(e) {
	return {
		registry: M(e),
		sheetNames: /* @__PURE__ */ new Set(),
		tableNames: /* @__PURE__ */ new Set(),
		extraSheets: [],
		definedNames: [],
		tableCount: 0,
		commentCount: 0,
		sheetCount: 0,
		mediaCount: 0,
		drawingCount: 0
	};
}
function xe(e, t) {
	let n = [...e.replace(/[\[\]:*?/\\]/gu, "_").replace(/^'+|'+$/gu, "").trim()].slice(0, 31).join("") || "Sheet1", r = n;
	for (let e = 2; t.has(r.toLowerCase()); e++) {
		let t = ` (${e})`;
		r = `${[...n].slice(0, 31 - t.length).join("")}${t}`;
	}
	return t.add(r.toLowerCase()), {
		name: r,
		changed: r !== e
	};
}
function H(e, t) {
	return t == null || t === "" ? "" : typeof t == "number" && Number.isFinite(t) ? `<c r="${e}"><v>${t}</v></c>` : typeof t == "boolean" ? `<c r="${e}" t="b"><v>${Number(t)}</v></c>` : `<c r="${e}" t="inlineStr"><is><t xml:space="preserve">${R(t instanceof Date ? t.toISOString() : typeof t == "string" ? t : JSON.stringify(t))}</t></is></c>`;
}
function Se(e) {
	return `${N}<worksheet xmlns="${P}"><sheetData>${e.map((e, t) => `<row r="${t + 1}">${e.map((e, n) => H(`${z(n)}${t + 1}`, e)).join("")}</row>`).join("")}</sheetData></worksheet>`;
}
function Ce(e, t, r) {
	let i = t.extraSheets.filter((e) => e.position === "before").map((e) => ({
		name: e.name,
		xml: Se(e.rows)
	})), a = t.extraSheets.filter((e) => e.position === "after").map((e) => ({
		name: e.name,
		xml: Se(e.rows)
	})), o = [
		...i,
		...e.map((e) => ({
			name: e.name,
			xml: e.sheetXml,
			bundle: e
		})),
		...a
	], s = {}, c = [], l = (e) => `'${e.replaceAll("'", "''")}'`, u = [];
	o.forEach((e, t) => {
		let n = `xl/worksheets/sheet${t + 1}.xml`, r = e.bundle;
		if (s[n] = e.xml, c.push(`<Override PartName="/${n}" ContentType="${L}.worksheet+xml"/>`), r) {
			for (let [e, t] of Object.entries(r.parts)) s[e] = t;
			for (let [e, t] of r.overrides) c.push(`<Override PartName="/${e}" ContentType="${t}"/>`);
			r.rels.length && (s[`xl/worksheets/_rels/sheet${t + 1}.xml.rels`] = `${N}<Relationships xmlns="${I}">${r.rels.map((e) => `<Relationship Id="${e.id}" Type="${e.type}" Target="${R(e.target)}"${e.external ? " TargetMode=\"External\"" : ""}/>`).join("")}</Relationships>`), r.printTitles && u.push(`<definedName name="_xlnm.Print_Titles" localSheetId="${t}">${R(`${l(e.name)}!${r.printTitles}`)}</definedName>`), r.filterRange && u.push(`<definedName name="_xlnm._FilterDatabase" localSheetId="${t}" hidden="1">${R(`${l(e.name)}!${r.filterRange}`)}</definedName>`);
		}
	});
	for (let e of t.definedNames) u.push(`<definedName name="${R(e.name)}">${R(e.reference)}</definedName>`);
	let d = o.length + 1;
	return s["[Content_Types].xml"] = `${N}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="vml" ContentType="application/vnd.openxmlformats-officedocument.vmlDrawing"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/><Default Extension="gif" ContentType="image/gif"/><Override PartName="/xl/workbook.xml" ContentType="${L}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${L}.styles+xml"/>${c.join("")}</Types>`, s["_rels/.rels"] = `${N}<Relationships xmlns="${I}"><Relationship Id="rId1" Type="${F}/officeDocument" Target="xl/workbook.xml"/></Relationships>`, s["xl/workbook.xml"] = `${N}<workbook xmlns="${P}" xmlns:r="${F}"><workbookPr date1904="${+(r === "1904")}"/><sheets>${o.map((e, t) => `<sheet name="${R(e.name)}" sheetId="${t + 1}" r:id="rId${t + 1}"/>`).join("")}</sheets>${u.length ? `<definedNames>${u.join("")}</definedNames>` : ""}</workbook>`, s["xl/_rels/workbook.xml.rels"] = `${N}<Relationships xmlns="${I}">${o.map((e, t) => `<Relationship Id="rId${t + 1}" Type="${F}/worksheet" Target="worksheets/sheet${t + 1}.xml"/>`).join("")}<Relationship Id="rId${d}" Type="${F}/styles" Target="styles.xml"/></Relationships>`, s["xl/styles.xml"] = `${N}${t.registry.toXml(P)}`, n(s);
}
// ../gemini-lote3/packages/core/dist/grid/xlsx-export.js
var we = /* @__PURE__ */ e({ createXlsxExport: () => K }), Te = "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>", Ee = "http://schemas.openxmlformats.org/spreadsheetml/2006/main", De = "http://schemas.openxmlformats.org/officeDocument/2006/relationships", Oe = "http://schemas.openxmlformats.org/package/2006/relationships", U = "application/vnd.openxmlformats-officedocument.spreadsheetml";
function W(e) {
	return e.replace(/[\u0000-\u0008\u000B-\u000C\u000E-\u001F\uFFFE\uFFFF]/gu, "�").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("\"", "&quot;").replaceAll("'", "&apos;").replaceAll("\r", "&#13;");
}
function G(e, t) {
	let n = "";
	for (let t = e + 1; t > 0; t = Math.floor((t - 1) / 26)) n = String.fromCharCode(65 + (t - 1) % 26) + n;
	return n + String(t);
}
function ke(e, n, r, i, a, o, s = (e) => +!!e) {
	let c = s(!1), l = `<c r="${e}"${c > 0 ? ` s="${c}"` : ""}`;
	if (n == null) return `${l}/>`;
	let u = r?.exportType;
	if (u === "number" && typeof n == "string" && n.trim() !== "" && (n = Number(n)), u === "boolean" && typeof n == "string" && (n.toLowerCase() === "true" ? n = !0 : n.toLowerCase() === "false" && (n = !1)), u === "date" && typeof n == "string" && /^\d{4}-\d{2}-\d{2}/u.test(n) && (n = new Date(n)), u !== "string") {
		if (typeof n == "number" && Number.isFinite(n) && (!u || u === "number")) return `${l}><v>${n}</v></c>`;
		if (typeof n == "boolean" && (!u || u === "boolean")) return `${l} t="b"><v>${Number(n)}</v></c>`;
		if (n instanceof Date && (!u || u === "date") && Number.isFinite(n.getTime())) {
			let t = i.xlsx?.dateSystem === "1904", r = t ? Date.UTC(1904, 0, 1) : Date.UTC(1899, 11, 31);
			if (n.getTime() >= (t ? r : Date.UTC(1900, 0, 1))) {
				let i = +(!t && n.getTime() >= Date.UTC(1900, 2, 1)), a = (n.getTime() - r) / 864e5 + i;
				return `<c r="${e}" s="${s(!0)}"><v>${a}</v></c>`;
			}
			a("early-date");
		} else u && a("invalid-type");
	}
	if ((r?.allowFormula || r && i.allowFormulaColumns?.includes(r.id)) && typeof n == "string" && n.startsWith("=")) return `${l}><f>${W(n.slice(1))}</f></c>`;
	let d = n instanceof Date ? Number.isFinite(n.getTime()) ? n.toISOString() : "" : typeof n == "string" ? n : typeof n == "number" || typeof n == "boolean" || typeof n == "bigint" ? String(n) : JSON.stringify(n) ?? "", f = t(d, i, o && r ? {
		row: o,
		columnId: r.id,
		format: "xlsx"
	} : void 0, "xlsx"), p = typeof f == "string" ? f : d, m = p.length <= 32767 ? p : p.slice(0, 32767).replace(/[\uD800-\uDBFF]$/u, "");
	return m !== p && a("truncated-string"), `${l} t="inlineStr"><is><t xml:space="preserve">${W(m)}</t></is></c>`;
}
function Ae(e) {
	return e == null ? "" : e instanceof Date ? "yyyy-mm-dd hh:mm:ss" : typeof e == "object" ? JSON.stringify(e) ?? "" : typeof e == "string" ? e : typeof e == "number" || typeof e == "boolean" || typeof e == "bigint" ? String(e) : "";
}
var je = {
	sum: {
		plain: "SUM",
		subtotal: 9
	},
	avg: {
		plain: "AVERAGE",
		subtotal: 1
	},
	min: {
		plain: "MIN",
		subtotal: 5
	},
	max: {
		plain: "MAX",
		subtotal: 4
	},
	count: {
		plain: "COUNT",
		subtotal: 2
	}
};
function K(e, t, n, r, i) {
	let a = V((e) => r(e)), o = q(e, t, n, r, i, a), s = t.fileName?.trim() || "export";
	return {
		fileName: /\.xlsx$/iu.test(s) ? s : `${s}.xlsx`,
		bytes: Ce([o], a, t.xlsx?.dateSystem ?? "1900")
	};
}
function q(e, t, n, i, a, o) {
	let c = re(e.getColumns(), t), l = a ?? e.getVisibleRows(), u = t.includeHeader !== !1, d = m(t) ? _(e, l, c, t) : void 0, f = d?.columns ?? c, p = d?.records ?? l.map((e) => ({
		kind: "leaf",
		level: 0,
		row: e
	})), h = (e) => e.exportHeader ?? e.header ?? e.id, g = u ? s(f.map((e) => ({
		id: e.id,
		label: h(e)
	})), t, !0) : void 0, v = g?.rows.length ?? 0;
	if (p.length + v > 1048576) throw RangeError("Too many XLSX rows. Use CSV or a streaming export.");
	if (f.length > 16384) throw RangeError("Too many XLSX columns. Use CSV.");
	let { name: y, changed: b } = xe(t.xlsx?.sheetName ?? "Sheet1", o.sheetNames);
	b && i("sheet-name");
	let x = o.sheetCount++, S = o.registry, ee = t.xlsx?.wrapText === !0, ne = t.xlsx?.outline === !0 && d !== void 0, C = f.map(() => []), w = { font: { bold: !0 } }, ie = (e) => (e ?? []).map((e) => typeof e == "string" ? { text: e } : e).filter((e) => e.text.trim() !== ""), T = t.exportBanner, E = ie(T?.top);
	if (T?.includeFilters) {
		let e = (T.describeFilters?.() ?? []).filter((e) => e.trim());
		e.length && E.push({ text: `Filters: ${e.join("; ")}` });
	}
	let oe = ie(T?.bottom), D = E.length, O = t.xlsx?.asTable, k = O ? O === !0 ? {} : O : void 0, ue = t.xlsx?.autoFilter, de = ue ? ue === !0 ? {} : ue : void 0, A = t.xlsx?.protection, j = t.xlsx?.notes, M = [], N = {}, P = [], I = () => `rId${M.length + 1}`, pe = new Set(A?.editableColumns);
	A?.lockReadOnly && !A.isEditable && !A.editableColumns && i("protection-unresolved");
	let me = (e, t) => A?.lockReadOnly === !0 && (A.isEditable?.(e, t) ?? pe.has(t)), B = [], V = [], H = f.map(() => !0), Se = de?.applyGridFilters ? de.filters ?? [] : [], Ce = /* @__PURE__ */ new Map();
	for (let e of Se) {
		let t = f.findIndex((t) => t.id === e.columnId);
		t < 0 || e.kind === "custom" || !e.equals ? i("filter-skipped", e.columnId) : Ce.set(t, new Set(e.equals));
	}
	let we = /* @__PURE__ */ new Set(), Oe = [], U = t.xlsx?.details, K = p.map(() => void 0);
	U && d !== void 0 ? i("details-unsupported") : U && p.forEach((e, t) => {
		if (e.kind !== "leaf" || e.row === void 0 || U.expandedOnly && U.isExpanded && !U.isExpanded(e.row)) return;
		let n = U.detailExporter(e.row);
		n && (n.rows.length || n.headers?.length) && (K[t] = n);
	});
	let q = U?.mode === "inline", Me = [], Ne = D + v + 1;
	p.forEach((e, t) => {
		Me[t] = Ne;
		let n = K[t];
		Ne += 1 + (q && n ? n.rows.length + +!!n.headers : 0);
	});
	let Pe = D + v + 1, J = Ne - 1, Fe = [], Ie = [], Le = /* @__PURE__ */ new Map(), Re = /* @__PURE__ */ new Map(), ze = f.map(() => 0), Be = [], Y = z(Math.max(0, f.length - 1)), Ve = () => ({
		workbook: {
			get sheetNames() {
				return [...o.sheetNames];
			},
			addSheet(e, t, n) {
				let r = xe(e, o.sheetNames);
				return o.extraSheets.push({
					name: r.name,
					rows: t,
					position: n?.position ?? "after"
				}), r.name;
			},
			defineName(e, t) {
				o.definedNames.push({
					name: e,
					reference: t
				});
			}
		},
		sheet: {
			name: y,
			appendRow: (e) => void Oe.push([...e])
		},
		range: `A${Pe}:${Y}${Math.max(Pe, J)}`
	}), He = (e) => {
		let n = t.xlsx?.[e];
		if (n) try {
			if (n(Ve()) instanceof Promise) throw TypeError("Hooks must be synchronous; await work before exporting.");
		} catch (t) {
			throw i("hook-failed"), Error(`XLSX ${e} hook failed: ${t instanceof Error ? t.message : String(t)}`, { cause: t });
		}
	};
	He("beforeRows");
	let Ue = (e, t, n) => {
		let r = e.exportNumberFormat ?? t?.numberFormat ?? (n ? "yyyy-mm-dd hh:mm:ss" : void 0), i = {
			...t,
			...r !== void 0 && { numberFormat: r },
			...(ee || t?.alignment) && { alignment: {
				...ee && { wrapText: !0 },
				...t?.alignment
			} }
		};
		return r !== void 0 || i.font || i.fill || i.border || i.alignment || i.protection ? S.resolve(i) : 0;
	}, We = (e) => Me[e] ?? D + v + e + 1, Ge = [], Ke = p.length, qe = t.xlsx?.autoWidth, Je = (e, t) => {
		qe && C[e]?.push(t);
	}, Ye = (e) => G(e, 0).slice(0, -1);
	p.forEach((a, s) => {
		t.signal?.throwIfAborted(), t.progress?.(s + 1, Ke);
		let c = We(s), l = ne && a.level > 0 ? ` outlineLevel="${a.level}"` : "", u = [];
		f.forEach((l, d) => {
			let f = G(d, c);
			if (a.kind === "leaf" && a.row !== void 0) {
				try {
					let n = a.row, p = te({
						column: l,
						row: n,
						value: e.getCellValue(n, l.id),
						format: "xlsx"
					}, t.valueMode ?? "raw"), m = t.exportCellStyle?.({
						row: n,
						column: l,
						value: p
					});
					typeof p != "number" && (H[d] = !1);
					let h = Ce.get(d);
					if (h && !h.has(Ae(p)) && we.add(c), l.exportLink) {
						let e = Xe(l.exportLink, n, p, f);
						e !== void 0 && (p = e, m = {
							...m,
							font: {
								underline: !0,
								color: "#0563C1",
								...m?.font
							}
						});
					}
					if (A && (m = {
						...m,
						protection: { locked: !me(n, l.id) }
					}), j && j.include !== !1 && j.getNote) {
						let e = j.getNote({
							row: n,
							column: l,
							rowIndex: s,
							value: p
						});
						if (e) {
							let t = typeof e == "string" ? e : e.text;
							t.trim() && B.push({
								ref: f,
								text: t,
								author: j.hideAuthor ? "" : (typeof e == "string" ? void 0 : e.author) ?? j.author ?? "Author",
								row: c - 1,
								column: d
							});
						}
					}
					if (l.exportImage) {
						let e = se(l.exportImage.src(n), l.exportImage);
						if (e) {
							let t = `${r(e.data)}:${e.data.length}`, i = Le.get(t);
							i || (i = `xl/media/image${++o.mediaCount}.${e.type}`, Le.set(t, i), N[i] = e.data, Ie.push({
								relId: `rId${Ie.length + 1}`,
								path: i
							})), Fe.push({
								column: d,
								row: c - 1,
								width: e.width,
								height: e.height,
								relId: Ie.find((e) => e.path === i).relId,
								alt: l.exportImage.alt?.(n) ?? l.header ?? l.id
							}), Re.set(c, Math.max(Re.get(c) ?? 0, e.height * .75 + 2)), ze[d] = Math.max(ze[d] ?? 0, e.width), u.push(`<c r="${f}"/>`);
							return;
						}
						l.exportImage.src(n) && i("image-failed", l.id), p = l.exportImage.src(n) ? "[image]" : "";
					}
					Je(d, Ae(p)), u.push(ke(f, p, l, t, (e) => i(e, l.id), n, (e) => Ue(l, m, e)));
				} catch (e) {
					n(l.id, e), u.push(`<c r="${f}"/>`);
				}
				return;
			}
			let p = S.resolve(w);
			if (d === 0 && a.label !== void 0) {
				Je(d, a.label), u.push(`<c r="${f}" s="${p}" t="inlineStr"><is><t xml:space="preserve">${W(a.label)}</t></is></c>`);
				return;
			}
			let m = a.aggregates?.get(l.id);
			if (!m) {
				u.push(`<c r="${f}"${p ? ` s="${p}"` : ""}/>`);
				return;
			}
			let h = S.resolve({
				...w,
				...l.exportNumberFormat !== void 0 && { numberFormat: l.exportNumberFormat },
				...A && { protection: {
					locked: !0,
					...A.hideFormulas && t.xlsx?.totalsAsFormulas && { hidden: !0 }
				} }
			});
			Je(d, Ae(m.value)), u.push(Ze(f, h, m, l, a, d));
		});
		let d = Re.get(c), p = K[s];
		if (p && U?.mode === "sheets" && u.length) {
			let e = xe(`${U.sheetPrefix ?? "Detail"} ${p.title ?? c}`, o.sheetNames);
			o.extraSheets.push({
				name: e.name,
				rows: [...p.headers ? [p.headers] : [], ...p.rows],
				position: "after"
			}), Be.push(`<hyperlink ref="A${c}" location="'${e.name.replaceAll("'", "''")}'!A1" display="${R(e.name)}"/>`);
		}
		if (Ge.push(`<row r="${c}"${l}${we.has(c) ? " hidden=\"1\"" : ""}${d ? ` ht="${d}" customHeight="1"` : ""}>${u.join("")}</row>`), p && q) {
			let e = c + 1, t = (t, n) => {
				let r = n ? S.resolve(w) : 0, i = t.map((t, n) => {
					let i = G(n + 1, e);
					if (t == null || t === "") return "";
					if (typeof t == "number" && Number.isFinite(t)) return `<c r="${i}"${r ? ` s="${r}"` : ""}><v>${t}</v></c>`;
					if (typeof t == "boolean") return `<c r="${i}" t="b"><v>${Number(t)}</v></c>`;
					let a = t instanceof Date ? t.toISOString() : typeof t == "string" ? t : JSON.stringify(t);
					return `<c r="${i}"${r ? ` s="${r}"` : ""} t="inlineStr"><is><t xml:space="preserve">${R(a)}</t></is></c>`;
				});
				Ge.push(`<row r="${e}" outlineLevel="1">${i.join("")}</row>`), e++;
			};
			p.headers && t(p.headers, !0);
			for (let e of p.rows) t(e, !1);
		}
	});
	function Xe(e, n, r, a) {
		let o = e.href(n);
		if (o === void 0 || o === "") return;
		let s = t.xlsx?.linkBase, c = ae(o, s ?? "", { allowRelative: s !== void 0 });
		if (!c.allowed || c.url.href.length > 2083) {
			i("link-blocked");
			return;
		}
		let l = I();
		return M.push({
			id: l,
			type: `${F}/hyperlink`,
			target: c.url.href,
			external: !0
		}), V.push(`<hyperlink ref="${a}" r:id="${l}"/>`), e.text?.(n) ?? Ae(r);
	}
	function Ze(e, n, r, a, o, s) {
		let c = `<c r="${e}" s="${n}"`, l = r.value, u = typeof l == "number" && Number.isFinite(l) ? `<v>${l}</v>` : "", d = () => typeof l == "number" && Number.isFinite(l) ? `${c}><v>${l}</v></c>` : typeof l == "string" ? `${c} t="inlineStr"><is><t xml:space="preserve">${W(l)}</t></is></c>` : typeof l == "boolean" ? `${c} t="b"><v>${Number(l)}</v></c>` : `${c}/>`;
		if (!t.xlsx?.totalsAsFormulas) return d();
		let f = (e) => (i(e, a.id), t.formulaFallback === "blank" ? `${c}/>` : d());
		if (a.exportType === "string") return f("formula-type");
		if (!o.span) return f("formula-fallback");
		let p = We(o.span.first), m = We(o.span.last), h = Ye(s), g = `${h}${p}:${h}${m}`;
		if (a.exportFormula) {
			let e = a.exportFormula({
				range: g,
				column: h,
				firstRow: p,
				lastRow: m,
				kind: o.kind === "total" ? "total" : "subtotal",
				nested: o.nested === !0
			});
			return e === void 0 ? f("formula-fallback") : `${c}><f>${W(e.replace(/^=/u, ""))}</f>${u}</c>`;
		}
		if (r.aggregate === "custom") return f("formula-fallback");
		let _ = je[r.aggregate];
		return `${c}><f>${o.nested ? `SUBTOTAL(${_.subtotal},${g})` : `${_.plain}(${g})`}</f>${u}</c>`;
	}
	let Qe = g ? g.rows.map((e) => [...e]) : [], $e = g?.merges ?? [], X = k !== void 0;
	X && d !== void 0 && (X = !1, i("table-grouped")), X && q && K.some(Boolean) && (X = !1, i("table-grouped")), X && (!g || p.length === 0) && (X = !1, i("table-empty"));
	let et = [];
	if (X && g) {
		let e = Qe[Qe.length - 1] ?? [], t = /* @__PURE__ */ new Set();
		e.forEach((n, r) => {
			let a = n || `Column${r + 1}`;
			for (let e = 2; t.has(a.toLowerCase()); e++) a = `${n || `Column${r + 1}`} (${e})`;
			a !== n && (e[r] = a, i("table-header", f[r]?.id)), t.add(a.toLowerCase()), et.push(a);
		}), g.merges.length && (i("table-merge"), $e = []);
	}
	if (g) {
		let e = t.xlsx?.headerStyle, n = typeof e == "string" ? le[e] : e, r = S.resolve(n), a = Qe.map((e, n) => {
			let a = e.map((e, a) => {
				let o = G(a, n + 1 + D);
				return e === "" ? `<c r="${o}"${r ? ` s="${r}"` : ""}/>` : ((n === Qe.length - 1 || g.mode !== "merge") && Je(a, e), ke(o, e, void 0, t, (e) => i(e, f[a]?.id), void 0, () => r));
			});
			return `<row r="${n + 1 + D}">${a.join("")}</row>`;
		});
		Ge.unshift(...a);
	}
	let tt = f.map((e, t) => {
		if (e.exportWidth !== void 0 && e.exportWidth > 0) return Math.min(255, e.exportWidth);
		if (ze[t]) return Math.round((ze[t] / 7 + 1) * 100) / 100;
		if (qe) return fe(C[t] ?? [], typeof qe == "object" ? qe : {});
	}), nt = tt.some((e) => e !== void 0) ? `<cols>${tt.map((e, t) => e === void 0 ? "" : `<col min="${t + 1}" max="${t + 1}" width="${e}" customWidth="1"/>`).join("")}</cols>` : "", rt = t.xlsx?.freezeHeader && v > 0 ? `<sheetViews><sheetView workbookViewId="0"><pane ySplit="${D + v}" topLeftCell="A${D + v + 1}" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A${D + v + 1}" sqref="A${D + v + 1}"/></sheetView></sheetViews>` : "", it = Math.max(ne ? Math.max(0, ...p.map((e) => e.level)) : 0, q && K.some(Boolean) ? 1 : 0), at = it > 0 ? `<sheetFormatPr defaultRowHeight="15" outlineLevelRow="${it}"/>` : "", ot = it > 0 ? "<sheetPr><outlinePr summaryBelow=\"1\"/></sheetPr>" : "", st = $e.map((e) => `<mergeCell ref="${G(e.firstColumn, e.firstRow + 1 + D)}:${G(e.lastColumn, e.lastRow + 1 + D)}"/>`), ct = [], lt = (e, t) => {
		let n = S.resolve({
			alignment: {
				wrapText: !0,
				vertical: "top"
			},
			...t.style
		});
		return T?.mergeAcross !== !1 && f.length > 1 && ct.push(`<mergeCell ref="A${e}:${Y}${e}"/>`), `<row r="${e}"><c r="A${e}"${n ? ` s="${n}"` : ""} t="inlineStr"><is><t xml:space="preserve">${R(t.text)}</t></is></c></row>`;
	}, ut = E.map((e, t) => lt(t + 1, e)), dt = X && k?.totalsRow === !0, Z = J + 1, ft = "";
	if (dt) {
		let e = S.resolve({
			...w,
			...A && { protection: { locked: !0 } }
		}), t = f.map((t, n) => {
			let r = G(n, Z);
			return H[n] ? `<c r="${r}" s="${e}"><f>SUBTOTAL(109,${z(n)}${Pe}:${z(n)}${J})</f></c>` : n === 0 ? `<c r="${r}" s="${e}" t="inlineStr"><is><t>Total</t></is></c>` : `<c r="${r}" s="${e}"/>`;
		});
		ft = `<row r="${Z}">${t.join("")}</row>`, Z++;
	}
	let pt = oe.map((e) => lt(Z++, e));
	He("afterRows");
	let mt = Oe.map((e) => {
		let t = Z++;
		return `<row r="${t}">${e.map((e, n) => {
			let r = G(n, t);
			return e == null || e === "" ? "" : typeof e == "number" && Number.isFinite(e) ? `<c r="${r}"><v>${e}</v></c>` : typeof e == "boolean" ? `<c r="${r}" t="b"><v>${Number(e)}</v></c>` : `<c r="${r}" t="inlineStr"><is><t xml:space="preserve">${R(e instanceof Date ? e.toISOString() : typeof e == "string" ? e : JSON.stringify(e))}</t></is></c>`;
		}).join("")}</row>`;
	}), ht = [...st, ...ct], gt = ht.length ? `<mergeCells count="${ht.length}">${ht.join("")}</mergeCells>` : "", Q = D + v, _t = dt ? J + 1 : J, vt, $ = "", yt = A ? ge(A) : "", bt = "";
	if (X && g) {
		let e = ++o.tableCount, t = _e(k?.name, `Table${e}`), n = t;
		for (let e = 2; o.tableNames.has(n.toLowerCase()); e++) n = `${t}_${e}`;
		n !== k?.name && i("table-name"), o.tableNames.add(n.toLowerCase());
		let r = I();
		M.push({
			id: r,
			type: `${F}/table`,
			target: `../tables/table${e}.xml`
		}), N[`xl/tables/table${e}.xml`] = ve({
			id: e,
			name: n,
			ref: `A${Q}:${Y}${_t}`,
			filterRef: `A${Q}:${Y}${J}`,
			headers: et,
			totals: dt ? H : void 0,
			options: k ?? {}
		}), P.push([`xl/tables/table${e}.xml`, `${L}.table+xml`]), $ += `<tableParts count="1"><tablePart r:id="${r}"/></tableParts>`;
	} else if (de && v > 0) {
		let e = `A${Q}:${Y}${Math.max(Q, J)}`;
		vt = `$A$${Q}:$${Y}$${Math.max(Q, J)}`, bt = `<autoFilter ref="${e}">${[...Ce].map(([e, t]) => `<filterColumn colId="${e}"><filters>${[...t].map((e) => `<filter val="${R(e)}"/>`).join("")}</filters></filterColumn>`).join("")}</autoFilter>`;
	}
	if (Fe.length) {
		let e = ++o.drawingCount, t = I();
		M.push({
			id: t,
			type: `${F}/drawing`,
			target: `../drawings/drawing${e}.xml`
		}), N[`xl/drawings/drawing${e}.xml`] = ce(Fe), N[`xl/drawings/_rels/drawing${e}.xml.rels`] = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${Ie.map((e) => `<Relationship Id="${e.relId}" Type="${F}/image" Target="../media/${e.path.split("/").pop()}"/>`).join("")}</Relationships>`, P.push([`xl/drawings/drawing${e}.xml`, "application/vnd.openxmlformats-officedocument.drawing+xml"]), $ = `<drawing r:id="${t}"/>${$}`;
	}
	if (t.xlsx?.pageSetup && ($ = he(t.xlsx.pageSetup) + $), (V.length || Be.length) && ($ = `<hyperlinks>${[...V, ...Be].join("")}</hyperlinks>${$}`), B.length) {
		let e = ++o.commentCount, t = I();
		M.push({
			id: t,
			type: `${F}/comments`,
			target: `../comments${e}.xml`
		});
		let n = I();
		M.push({
			id: n,
			type: `${F}/vmlDrawing`,
			target: `../drawings/vmlDrawing${e}.vml`
		}), N[`xl/comments${e}.xml`] = ye(B), N[`xl/drawings/vmlDrawing${e}.vml`] = be(x, B), P.push([`xl/comments${e}.xml`, `${L}.comments+xml`]), $ = $.replace(/<tableParts/u, `<legacyDrawing r:id="${n}"/><tableParts`), $.includes("legacyDrawing") || ($ += `<legacyDrawing r:id="${n}"/>`);
	}
	return {
		name: y,
		sheetXml: `${Te}<worksheet xmlns="${Ee}" xmlns:r="${De}">${ot}${rt}${at}${nt}<sheetData>${[
			...ut,
			...Ge,
			...ft ? [ft] : [],
			...pt,
			...mt
		].join("")}</sheetData>${yt}${bt}${gt}${$}</worksheet>`,
		rels: M,
		parts: N,
		overrides: P,
		...vt && { filterRange: vt },
		...t.xlsx?.pageSetup?.repeatHeaderRows && v > 0 && { printTitles: "$" + String(D + 1) + ":$" + String(Q) }
	};
}
function Me(e) {
	if (typeof document > "u") return;
	let t = URL.createObjectURL(new Blob([e.bytes], { type: `${U}.sheet` })), n = document.createElement("a");
	n.href = t, n.download = e.fileName;
	try {
		n.click();
	} finally {
		setTimeout(() => URL.revokeObjectURL(t), 0);
	}
}
export { a as A, u as C, l as D, d as E, s as O, m as S, p as T, te as _, U as a, y as b, Ee as c, Te as d, M as f, re as g, w as h, W as i, i as k, ke as l, ne as m, K as n, Oe as o, C as p, Me as r, De as s, G as t, we as u, S as v, f as w, _ as x, ee as y };
