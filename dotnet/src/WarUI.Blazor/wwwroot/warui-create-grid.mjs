import { A as e, C as t, D as n, E as r, O as i, S as a, T as o, _ as s, b as c, g as l, h as u, k as d, n as f, p, r as m, v as h, w as g, x as _ } from "./warui-xlsx-export.mjs";
import { t as v } from "./warui-dev.mjs";
import { t as y } from "./warui-type-inference.mjs";
import { t as b } from "./warui-spreadsheet-formulas.mjs";
import { a as ee, i as x, o as S } from "./warui-export-output.mjs";
// ../gemini-lote3/packages/core/dist/version.js
var C = "0.0.0";
// ../gemini-lote3/packages/core/dist/grid/value-cache.js
function w(e, t) {
	let n = /* @__PURE__ */ new WeakMap(), r = /* @__PURE__ */ new Map(), i, a = e === "manual", o = (e) => {
		if (e) for (let i of e) a ? r.delete(String(t(i))) : n.delete(i);
		else n = /* @__PURE__ */ new WeakMap(), r.clear();
	};
	return {
		read(s, c, l, u) {
			e === "anyChange" && l !== i && (o(), i = l);
			let d = a ? String(t(s)) : "", f = a ? r.get(d) : n.get(s);
			if (f || (f = /* @__PURE__ */ new Map(), a ? r.set(d, f) : n.set(s, f)), f.has(c)) return f.get(c);
			let p = u();
			return f.set(c, p), p;
		},
		clear: o
	};
}
// ../gemini-lote3/packages/core/dist/grid/storage-wiring.js
var T = 5e3;
function E(e) {
	return { async fetchWindow({ startIndex: t, endIndex: n, signal: r }) {
		return {
			rows: await e.readRows(t, n - t, { signal: r }),
			totalCount: e.getRowCount(),
			countKind: "exact"
		};
	} };
}
function D(e, t) {
	let n = null, r = 0;
	for (let i of t) i !== null && Number.isFinite(i) && (r += 1, n = n === null ? i : e === "sum" ? n + i : e === "min" ? Math.min(n, i) : e === "max" ? Math.max(n, i) : n);
	return e === "count" ? r : n;
}
function te(e, t) {
	let { columnStore: n, columnarEngine: r } = t, i;
	async function a(t) {
		let r = e.getColumns().find((e) => e.id === t);
		if (!r) throw RangeError(`unknown column "${t}"`);
		let i = (e) => typeof e == "number" && Number.isFinite(e) ? e : null;
		if (n) {
			let e = typeof r.field == "string" ? r.field : t, a = [], o = n.getRowCount();
			for (let t = 0; t < o; t += T) {
				let r = await n.readRows(t, Math.min(T, o - t));
				for (let t of r) a.push(i(t[e]));
			}
			return {
				values: a,
				key: `store:${n.getStorageStats().committedVersion}:${o}`
			};
		}
		return {
			values: e.getVisibleRows().map((n) => i(e.getCellValue(n, t))),
			key: `rows:${Math.random()}`
		};
	}
	return {
		getColumnStore: () => n,
		getColumnarEngine: () => r,
		async aggregateColumn(e, t) {
			let n = performance.now(), { values: o, key: s } = await a(t);
			if (!r) return {
				value: D(e, o),
				via: "ts",
				elapsedMs: performance.now() - n
			};
			i && i.key === s && i.column === t || (await r.load({ [t]: o }), i = {
				key: s,
				column: t
			});
			let c = await r.query({
				op: e,
				column: t
			}).result;
			return {
				value: c.value,
				via: "engine",
				build: c.build,
				elapsedMs: c.elapsedMs
			};
		}
	};
}
// ../gemini-lote3/packages/core/dist/grid/csp-styles.js
function ne(e, t = {}) {
	let n = e.ownerDocument ?? e, r = e === n ? n.head : e, i = t.styleInjection ?? "constructable", a = i, o, s;
	if (i === "constructable") {
		let r = n.defaultView?.CSSStyleSheet;
		if (r && "adoptedStyleSheets" in e && "replaceSync" in r.prototype) try {
			let t = new r();
			e.adoptedStyleSheets = [...e.adoptedStyleSheets, t], o = t;
		} catch {
			a = t.cspNonce ? "nonce" : "external";
		}
		else a = t.cspNonce ? "nonce" : "external";
	}
	if (a === "nonce") {
		if (!t.cspNonce) throw TypeError("Nonce style injection requires cspNonce.");
		s = n.createElement("style"), s.setAttribute("nonce", t.cspNonce);
	}
	let c = t.onCspViolation;
	c && n.addEventListener("securitypolicyviolation", c);
	let l = !1;
	return {
		strategy: a,
		replace(e) {
			l || (o && o.replaceSync(e), s && (s.textContent = e, s.isConnected || r.append(s)));
		},
		dispose() {
			l || (l = !0, o && (e.adoptedStyleSheets = e.adoptedStyleSheets.filter((e) => e !== o)), s?.remove(), c && n.removeEventListener("securitypolicyviolation", c));
		}
	};
}
var re = "data-grid-print-host";
function O(e) {
	return e == null ? "" : e instanceof Date ? Number.isNaN(e.getTime()) ? "" : e.toISOString() : typeof e == "object" ? JSON.stringify(e) ?? "" : typeof e == "string" ? e : typeof e == "number" || typeof e == "boolean" || typeof e == "bigint" ? String(e) : "";
}
function k(e, t, n = {}, r) {
	let a = n.sensitive ? n.sensitive.exportGrid(e) : e, o = l(a.getColumns(), {
		...n.columns && { columns: n.columns },
		...n.includeHiddenColumns !== void 0 && { includeHiddenColumns: n.includeHiddenColumns }
	}), u = i(o.map((e) => ({
		id: e.id,
		label: e.exportHeader ?? e.header ?? e.id
	})), n, !0), d = t.map((e) => o.map((t) => {
		try {
			let n = a.getCellValue(e, t.id);
			return O(s({
				row: e,
				column: t,
				value: n,
				format: "csv"
			}, "formatted"));
		} catch {
			return "";
		}
	})), f = n.locale ?? r;
	return {
		title: n.title,
		dir: f ? c(f) : "ltr",
		lang: f,
		headerRows: u.rows,
		merges: u.merges,
		rows: d
	};
}
function A(e = {}) {
	return `
[${re}] { display: none; }
[data-grid-print-preview][open] { display: flex; }
[data-grid-print-preview] [${re}] { display: block; }
.wg-print-root { color-scheme: light; background: #fff; color: #000; font: 12pt/1.3 sans-serif; }
.wg-print-root table { border-collapse: collapse; inline-size: 100%; }
.wg-print-root caption { font-weight: 700; text-align: start; padding-block-end: 0.5em; caption-side: top; }
.wg-print-root thead { display: table-header-group; }
.wg-print-root tfoot { display: table-footer-group; }
.wg-print-root th, .wg-print-root td { border: ${e.showGridLines === !1 ? "none" : "1px solid #000"}; padding: 2px 6px; text-align: start; background: #fff; color: #000; }
.wg-print-root th { font-weight: 700; }
${e.avoidRowBreaks ? ".wg-print-root tr { break-inside: avoid; page-break-inside: avoid; }" : ""}
[data-grid-print-preview] { flex-direction: column; inline-size: min(90vw, 60rem); max-block-size: 90vh; padding: 0; border: 1px solid #666; background: #fff; color: #000; }
.wg-print-bar { display: flex; gap: 0.5rem; padding: 0.5rem; justify-content: flex-end; border-block-end: 1px solid #ccc; }
.wg-print-scroll { overflow: auto; padding: 1rem; }
@media print {
  html, body { background: #fff !important; color: #000 !important; }
  body > *:not([${re}]) { display: none !important; }
  [${re}] { display: block !important; }
  [data-grid-print-preview] { position: static !important; inset: auto !important; inline-size: auto !important; max-inline-size: none !important; max-block-size: none !important; block-size: auto !important; overflow: visible !important; border: 0 !important; display: block !important; }
  [data-grid-print-preview] .wg-print-bar { display: none !important; }
  .wg-print-scroll { overflow: visible !important; padding: 0 !important; }
  [data-grid-print-preview]::backdrop { display: none; }
}
`;
}
function j(e, t) {
	let n = e.createElement("div");
	n.className = "wg-print-root", n.setAttribute(re, ""), n.dir = t.dir, t.lang && (n.lang = t.lang);
	let r = e.createElement("table");
	if (t.title) {
		let n = e.createElement("caption");
		n.textContent = t.title, r.append(n);
	}
	let i = e.createElement("thead"), a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Set();
	for (let e of t.merges) {
		a.set(`${e.firstRow}:${e.firstColumn}`, e);
		for (let t = e.firstRow; t <= e.lastRow; t++) for (let n = e.firstColumn; n <= e.lastColumn; n++) (t !== e.firstRow || n !== e.firstColumn) && o.add(`${t}:${n}`);
	}
	t.headerRows.forEach((t, n) => {
		let r = e.createElement("tr");
		t.forEach((t, i) => {
			if (o.has(`${n}:${i}`)) return;
			let s = e.createElement("th");
			s.scope = "col", s.textContent = t;
			let c = a.get(`${n}:${i}`);
			c && (c.lastColumn > c.firstColumn && (s.colSpan = c.lastColumn - c.firstColumn + 1), c.lastRow > c.firstRow && (s.rowSpan = c.lastRow - c.firstRow + 1)), r.append(s);
		}), i.append(r);
	});
	let s = e.createElement("tbody");
	for (let n of t.rows) {
		let t = e.createElement("tr");
		for (let r of n) {
			let n = e.createElement("td");
			n.textContent = r, t.append(n);
		}
		s.append(t);
	}
	return r.append(i, s), n.append(r), n;
}
function M(e) {
	let t = [];
	for (let n of e.querySelectorAll("*")) (n.scrollTop || n.scrollLeft) && t.push({
		element: n,
		top: n.scrollTop,
		left: n.scrollLeft
	});
	return t;
}
async function N(e, t = {}) {
	let n = t.window ?? (typeof window > "u" ? void 0 : window);
	if (!n) throw Error("print() requires a browser window.");
	let r = n.document, i = t.scope ?? "visible", a = t.preview === !0, o = e.getRows(i), s = o.length;
	if (s > (t.largeRowThreshold ?? 5e3)) {
		let e = `Print ${s} rows?`;
		if (!(t.confirm ? t.confirm(e, s) : n.confirm(e))) return {
			rowCount: s,
			printed: !1,
			cancelled: !0
		};
	}
	let c = k(e.grid, o, t, e.gridLocale), l = {
		scope: i,
		rowCount: s,
		preview: a
	}, u = r.activeElement, d = M(r), f = n.scrollX, p = n.scrollY, m = ne(r, {
		styleInjection: "constructable",
		...t.cspNonce !== void 0 && { cspNonce: t.cspNonce }
	}), h, g = A(t);
	m.replace(g), m.strategy === "external" && (h = r.createElement("style"), h.textContent = g, r.head.append(h)), e.emitBefore(l);
	let _ = j(r, c), v = !1, y, b = (() => {
		if (!a) {
			r.body.append(_);
			return;
		}
		y = r.createElement("dialog"), y.setAttribute("data-grid-print-preview", ""), y.setAttribute("aria-label", t.labels?.preview ?? "Print preview");
		let e = r.createElement("div");
		e.className = "wg-print-bar";
		let n = r.createElement("button");
		n.type = "button", n.textContent = t.labels?.print ?? "Print";
		let i = r.createElement("button");
		i.type = "button", i.textContent = t.labels?.close ?? "Close", e.append(n, i);
		let o = r.createElement("div");
		return o.className = "wg-print-scroll", o.append(_), y.append(e, o), r.body.append(y), {
			printButton: n,
			closeButton: i,
			dialog: y
		};
	})(), ee = () => {
		y?.remove(), _.remove(), h?.remove(), m.dispose();
		for (let { element: e, top: t, left: n } of d) e.scrollTop = t, e.scrollLeft = n;
		n.scrollTo(f, p), u && u.isConnected && u.focus();
	}, x = () => (ee(), e.emitAfter({
		...l,
		printed: v
	}), {
		rowCount: s,
		printed: v,
		cancelled: !v
	}), S = () => new Promise((e) => {
		let r = !1, i, a = () => {
			r || (r = !0, n.removeEventListener("afterprint", a), i !== void 0 && clearTimeout(i), e());
		};
		n.addEventListener("afterprint", a);
		try {
			n.print();
		} finally {
			v = !0, i = setTimeout(a, t.afterPrintTimeoutMs ?? 1e3);
		}
	});
	if (!a || !b) {
		try {
			await S();
		} finally {}
		return x();
	}
	return new Promise((e) => {
		let { printButton: t, closeButton: n, dialog: i } = b;
		typeof i.showModal == "function" ? i.showModal() : i.setAttribute("open", ""), t.focus();
		let a = !1, o = () => {
			a || (a = !0, i.removeEventListener("keydown", s), e(x()));
		}, s = (e) => {
			if (e.key === "Escape") e.preventDefault(), o();
			else if (e.key === "Tab") {
				let i = t, a = n, o = r.activeElement;
				e.shiftKey && o === i ? (e.preventDefault(), a.focus()) : (!e.shiftKey && o === a || o !== i && o !== a) && (e.preventDefault(), i.focus());
			}
		};
		i.addEventListener("keydown", s), i.addEventListener("cancel", (e) => {
			e.preventDefault(), o();
		}), t.addEventListener("click", () => {
			S();
		}), n.addEventListener("click", o);
	});
}
// ../gemini-lote3/packages/core/dist/grid/import-commit.js
var P = class extends Error {
	code;
	keys;
	constructor(e, t, n = []) {
		super(t), this.code = e, this.keys = n, this.name = "ImportCommitError";
	}
}, ie = (e, t) => e instanceof Date && t instanceof Date ? e.getTime() === t.getTime() : Object.is(e, t), ae = (e) => e == null ? "" : typeof e == "string" ? e : e instanceof Date ? String(e.getTime()) : typeof e == "bigint" ? e.toString() : JSON.stringify(e) ?? "";
function oe(e, t = "string") {
	if (typeof t == "function") return t(e);
	if (t === "strict") return e instanceof Date ? `date:${e.getTime()}` : `${typeof e}:${String(e)}`;
	if (t === "number") {
		let t = ae(e).trim(), n = t === "" ? NaN : Number(t);
		return Number.isFinite(n) ? `n:${n}` : `s:${t}`;
	}
	return ae(e);
}
var F = (e) => e == null || e === "";
function I(e, t, n) {
	let { mode: r, keyField: i } = n;
	if (r !== "append" && r !== "replace" && r !== "upsert") throw new P("invalid-mode", `Unknown import mode "${String(r)}".`);
	if (r === "upsert" && !i) throw new P("missing-key-field", "Upsert requires keyField.");
	let a = i !== void 0 && i !== "" && r !== "append", o = (e) => e[i], s = (e) => oe(o(e), n.keyMatch);
	if (!a) {
		let n = t.map((e) => ({ ...e })), i = r === "replace" ? e.map(({ id: e, row: t }) => ({
			id: e,
			row: t
		})) : [];
		return {
			counts: {
				mode: r,
				inserted: n.length,
				updated: 0,
				unchanged: 0,
				deleted: i.length
			},
			updated: [],
			unchangedIds: [],
			deleted: i,
			inserted: n,
			nextRows: r === "replace" ? n : [...e.map((e) => e.row), ...n]
		};
	}
	let c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Set(), u = 0;
	for (let e of t) {
		if (F(o(e))) {
			u++;
			continue;
		}
		let t = s(e);
		c.has(t) && l.add(String(o(e))), c.set(t, (c.get(t) ?? 0) + 1);
	}
	if (l.size) throw new P("duplicate-keys", `The file has duplicate values in "${i}": ${[...l].join(", ")}.`, [...l]);
	if (u) throw new P("missing-keys", `${u} row${u === 1 ? " has" : "s have"} no value in "${i}".`);
	let d = /* @__PURE__ */ new Map();
	for (let t of e) !F(o(t.row)) && !d.has(s(t.row)) && d.set(s(t.row), t);
	let f = n.upsertFields ? new Set(n.upsertFields) : void 0, p = /* @__PURE__ */ new Map(), m = [], h = [], g = [], _ = /* @__PURE__ */ new Set();
	for (let e of t) {
		let t = d.get(s(e));
		if (!t) {
			g.push({ ...e });
			continue;
		}
		_.add(t.id);
		let n = Object.entries(e).filter(([e]) => !f || f.has(e));
		if (!n.some(([e, n]) => !ie(t.row[e], n))) {
			h.push(t.id);
			continue;
		}
		let r = {
			...t.row,
			...Object.fromEntries(n)
		};
		m.push({
			id: t.id,
			before: t.row,
			after: r
		}), p.set(t.id, r);
	}
	let v = r === "replace" ? e.filter(({ id: e }) => !_.has(e)).map(({ id: e, row: t }) => ({
		id: e,
		row: t
	})) : [], y = new Set(v.map((e) => e.id)), b = e.filter(({ id: e }) => !y.has(e)).map(({ id: e, row: t }) => p.get(e) ?? t);
	return {
		counts: {
			mode: r,
			inserted: g.length,
			updated: m.length,
			unchanged: h.length,
			deleted: v.length
		},
		updated: m,
		unchangedIds: h,
		deleted: v,
		inserted: g,
		nextRows: [...b, ...g]
	};
}
var L = (e, t) => {
	let n = e, r = t, i = /* @__PURE__ */ new Set([...Object.keys(n), ...Object.keys(r)]);
	for (let e of i) if (!ie(n[e], r[e])) return !1;
	return !0;
};
function se(e) {
	let t, n = (e, t) => {
		let n = e.updated.map((e) => e.id), r = e.deleted.map((e) => e.id), { mode: i, ...a } = e.counts;
		return {
			mode: i,
			...a,
			insertedIds: t,
			updatedIds: n,
			deletedIds: r,
			changedRowIds: [
				...t,
				...n,
				...r
			]
		};
	}, r = () => {
		if (!t) return {
			available: !1,
			reason: "There is no import to undo."
		};
		if (t.undone) return {
			available: !1,
			reason: "The last import was already undone."
		};
		let n = new Map(e.rows().map((e) => [e.id, e.row]));
		for (let [e, r] of t.touched) {
			let t = n.get(e);
			if (!t) return {
				available: !1,
				reason: `Row "${e}" was removed after the import, so it cannot be undone.`
			};
			if (!L(t, r)) return {
				available: !1,
				reason: `Row "${e}" was edited after the import, so it cannot be undone.`
			};
		}
		for (let e of t.deletedIds) if (!t.touched.has(e) && n.has(e)) return {
			available: !1,
			reason: `Row "${e}" was added again after the import, so it cannot be undone.`
		};
		return { available: !0 };
	};
	return {
		preview(t, r) {
			let i = I(e.rows(), t, r);
			return n(i, i.inserted.map((e, t) => `new:${t}`));
		},
		commit(r, i) {
			let a = e.rows(), o = I(a, r, i);
			if (e.isRemote()) {
				let t = n(o, []);
				return e.onBatchChange?.({
					mode: i.mode,
					inserted: o.inserted,
					updated: o.updated,
					deleted: o.deleted
				}), e.emit({
					...t,
					remote: !0
				}), t;
			}
			let s = [...e.selection()], c = [], l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map();
			e.batch(() => {
				e.setRows(o.nextRows), e.record({ kind: "import" });
			});
			let d = e.rows();
			c = d.slice(o.nextRows.length - o.inserted.length).map((e) => e.id);
			let f = new Map(d.map((e) => [e.id, e.row]));
			for (let e of o.updated) {
				let t = f.get(e.id);
				t && l.set(e.id, { ...t }), u.set(e.id, e.before);
			}
			for (let e of o.deleted) u.set(e.id, e.row);
			for (let e of c) {
				let t = f.get(e);
				t && l.set(e, { ...t });
			}
			t = {
				beforeIds: a.map((e) => e.id),
				beforeRows: a.map((e) => e.row),
				beforeSelection: s,
				afterRows: o.nextRows,
				touched: l,
				deletedIds: o.deleted.map((e) => e.id),
				restore: u,
				undone: !1
			};
			let p = n(o, c);
			return e.emit({
				...p,
				remote: !1
			}), p;
		},
		undo: () => {
			if (!r().available || !t) return !1;
			let n = t, i = e.rows(), a = new Map(i.map((e) => [e.id, e.row])), o = new Set(n.beforeIds), s = [];
			n.beforeIds.forEach((e, t) => {
				let r = n.restore.get(e);
				if (r) s.push(r);
				else {
					let r = a.get(e);
					if (r) s.push(r);
					else if (n.touched.has(e)) s.push(n.beforeRows[t]);
					else return;
				}
			});
			let c = new Set([...n.touched.keys()].filter((e) => !n.restore.has(e)));
			for (let { id: e, row: t } of i) !o.has(e) && !c.has(e) && s.push(t);
			return e.setRows(s), e.setSelection(n.beforeSelection), n.undone = !0, !0;
		},
		redo: () => !t || !t.undone ? !1 : (e.setRows(t.afterRows), t.undone = !1, !0),
		undoState: r
	};
}
// ../gemini-lote3/packages/core/dist/grid/dropped-features.js
var R = class extends Error {
	report;
	constructor(e) {
		super(`${e.operation} aborted: ${e.summary}`), this.report = e, this.name = "DroppedFeaturesError";
	}
};
function ce(e, t, n = {}) {
	let r = /* @__PURE__ */ new Map();
	for (let e of t) {
		let t = r.get(e.feature) ?? [];
		t.push(e.location), r.set(e.feature, t);
	}
	let i = [...r].map(([e, t]) => ({
		feature: e,
		count: t.length,
		locations: [...new Set(t)]
	})), a = t.length ? `${t.length} ${t.length === 1 ? "feature was" : "features were"} not carried over: ${i.map(({ feature: e, count: t }) => `${t} ${e}`).join(", ")}.` : "Nothing was dropped.", o = {
		operation: e,
		items: [...t],
		groups: i,
		total: t.length,
		summary: a
	}, s = typeof n.warn == "function" ? n.warn : n.warn ?? v() ? (e) => console.warn(e) : void 0;
	if (s && t.length) {
		if (t.length > 20) for (let t of i) s(`[warui grid] ${e}: ${t.count} ${t.feature} not carried over (${t.locations.slice(0, 3).join(", ")}${t.locations.length > 3 ? ", ..." : ""}).`);
		else for (let n of t) s(`[warui grid] ${e}: ${n.feature} at ${n.location} not carried over: ${n.reason}`);
	}
	if (n.failOnDrop && t.length) throw new R(o);
	return o;
}
// ../gemini-lote3/packages/core/dist/grid/server-export.js
var z = class extends Error {
	status;
	constructor(e, t) {
		super(e), this.status = t, this.name = "ServerExportError";
	}
};
function le(e, t = {}) {
	let n = t.mode ?? "rows", r = e.getVisibleRows(), i = t.maxRows ?? 1e5;
	if (n === "rows" && r.length > i) throw RangeError(`Too many rows to send (${r.length} > ${i}); use mode "query" or raise maxRows.`);
	return {
		version: 1,
		columns: e.getColumns().filter((e) => e.hidden !== !0 && e.utility === void 0).map((e) => ({
			id: e.id,
			header: e.header ?? e.id,
			...e.width !== void 0 && { width: e.width }
		})),
		sort: e.getSortModel().map(({ columnId: e, direction: t }) => ({
			columnId: e,
			direction: t
		})),
		groupBy: [...e.getGroupBy()],
		...t.filter !== void 0 && { filter: t.filter },
		mode: n,
		...n === "rows" && { rows: r },
		rowCount: r.length
	};
}
function B(e, t) {
	let n = e.headers.get("content-disposition") ?? "", r = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/iu.exec(n);
	if (!r?.[1]) return t;
	try {
		return decodeURIComponent(r[1]);
	} catch {
		return r[1];
	}
}
async function ue(e, t, n = {}) {
	let r = t.fetch ?? globalThis.fetch;
	n.start?.({
		url: t.url,
		format: t.format,
		state: e
	});
	try {
		let i = await r(t.url, {
			method: "POST",
			headers: {
				"content-type": "application/json",
				accept: "*/*",
				...t.headers
			},
			body: JSON.stringify({
				format: t.format,
				state: e,
				...t.merge !== void 0 && { merge: t.merge }
			}),
			...t.signal && { signal: t.signal }
		});
		if (!i.ok) throw new z(`The export server answered ${i.status} ${i.statusText}`.trim(), i.status);
		let a = await i.blob(), o = t.fileName ?? B(i, `export.${t.format}`);
		return (t.deliver ?? V)(a, o), n.end?.({
			url: t.url,
			format: t.format,
			ok: !0,
			fileName: o,
			bytes: a.size
		}), {
			blob: a,
			fileName: o,
			status: i.status
		};
	} catch (e) {
		let r = e instanceof z ? e : new z(e instanceof Error ? e.message : "The export request failed.");
		throw n.end?.({
			url: t.url,
			format: t.format,
			ok: !1,
			error: r
		}), r;
	}
}
function V(e, t) {
	if (typeof document > "u") return;
	let n = URL.createObjectURL(e), r = document.createElement("a");
	r.href = n, r.download = t, r.rel = "noopener";
	try {
		r.click();
	} finally {
		setTimeout(() => URL.revokeObjectURL(n), 0);
	}
}
// ../gemini-lote3/packages/core/dist/grid/features.js
function de(e, t) {
	let n = /* @__PURE__ */ new Map();
	return {
		register: (r) => {
			let i = /* @__PURE__ */ new Map();
			for (let e of r) {
				if (typeof e?.id != "string" || typeof e.install != "function") throw new $("features", "expected feature definitions");
				if (n.has(e.id) || i.has(e.id)) throw new $("features", `duplicate feature id "${e.id}"`);
				i.set(e.id, e);
			}
			for (let e of i.values()) {
				let t = (e.requires ?? []).filter((e) => !n.has(e) && !i.has(e));
				if (t.length) throw new $("features", `feature "${e.id}" requires missing feature(s): ${t.join(", ")}`);
			}
			let a = {}, o = /* @__PURE__ */ new Set(), s = (r, c) => {
				if (o.has(r.id)) return;
				if (c.includes(r.id)) throw new $("features", `feature dependency cycle: ${[...c, r.id].join(" -> ")}`);
				for (let e of r.requires ?? []) {
					let t = i.get(e);
					t && s(t, [...c, r.id]);
				}
				let l = r.install(e);
				for (let e of Object.keys(l)) if (e in t || e in a) throw new $("features", `feature "${r.id}" would overwrite "${e}"`);
				Object.assign(a, l), Object.assign(t, l), n.set(r.id, r), o.add(r.id);
			};
			for (let e of i.values()) s(e, []);
			return a;
		},
		getFeatureIds: () => [...n.keys()],
		hasFeature: (e) => n.has(e),
		dispose() {
			for (let e of [...n.values()].reverse()) try {
				e.dispose?.();
			} catch {}
			n.clear();
		}
	};
}
// ../gemini-lote3/packages/core/dist/grid/state-atoms.js
var fe = (e, t) => Object.is(e, t) || JSON.stringify(e) === JSON.stringify(t), pe = "data-war-grid-instance", me = (e) => {
	let t = e.composedPath?.() ?? [];
	for (let e of t) {
		let t = e?.getAttribute?.(pe);
		if (t) return t;
	}
};
function he(e, t, n = {}) {
	let r, i = [], a, o = !1, s = (t) => {
		let n = me(t);
		return n === void 0 || n === e.getInstanceId();
	}, c = (t, r) => {
		let i = e.getFocusedCell() ?? e.focusGrid();
		if (!i) return;
		let a = e.getVisibleRows(), o = /* @__PURE__ */ new Map();
		e.getState().rows.forEach((e, t) => {
			o.has(e) || o.set(e, t);
		});
		let s = (e) => {
			let t = o.get(e) ?? -1;
			return String(n.getRowId ? n.getRowId(e, t) : t);
		}, c = a.map((e) => s(e)), l = e.getColumns().filter((e) => e.hidden !== !0).map((e) => e.id), u = c.indexOf(i.rowId), d = l.indexOf(i.columnId);
		if (u < 0 || d < 0) return;
		let f = Math.min(c.length - 1, Math.max(0, u + t)), p = Math.min(l.length - 1, Math.max(0, d + r)), m = c[f], h = l[p];
		m !== void 0 && h !== void 0 && e.focusCell(m, h);
	}, l = (e) => {
		if (o || e.defaultPrevented || !s(e) || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
		let t = e.key === void 0 ? void 0 : {
			ArrowDown: [1, 0],
			ArrowUp: [-1, 0],
			ArrowRight: [0, 1],
			ArrowLeft: [0, -1]
		}[e.key];
		t && (e.preventDefault?.(), c(t[0], t[1]));
	}, u = (e) => {
		!o && s(e) && (a = e.pointerId ?? -1);
	}, d = () => {
		a = void 0;
	}, f = () => {
		for (let e of i) e();
		i = [];
	}, p = (e) => {
		i = [
			t.acquireListener(e, "keydown", l),
			t.acquireListener(e, "pointerdown", u),
			t.acquireListener(e, "pointerup", d),
			t.acquireListener(e, "pointercancel", d)
		];
	};
	return n.inputTarget && (r = n.inputTarget, p(r)), {
		getInputTarget: () => r,
		setInputTarget: (e) => {
			if (o || e === r) return;
			let t = r;
			if (t && a !== void 0 && a >= 0) try {
				t.hasPointerCapture?.(a) && t.releasePointerCapture?.(a);
			} catch {}
			a = void 0, f(), r = e, e && p(e), n.onInputTargetChange?.(e, t);
		},
		isBound: () => i.length > 0,
		isPointerActive: () => a !== void 0,
		dispose() {
			o ||= (f(), r = void 0, a = void 0, !0);
		}
	};
}
// ../gemini-lote3/packages/core/dist/grid/dev-diagnostics.js
var ge = "wargrid:", _e = (e) => Object.values(e), ve = (e, t) => {
	let n = Object.values(t);
	if (e.length !== n.length) return !1;
	for (let t = 0; t < e.length; t++) if (!Object.is(e[t], n[t])) return !1;
	return !0;
};
function ye(e = {}) {
	let t = e.enabled === !0, n = e.performance === null ? void 0 : e.performance ?? (typeof performance > "u" ? void 0 : performance), r = e.now ?? (() => n?.now ? n.now() : Date.now()), i = e.maxViolations ?? 100, a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Set(), s = [], c = {
		count: 0,
		lastMs: 0,
		maxMs: 0
	}, l = -1e400, u, d = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new WeakMap(), p = (t, n, a = {}) => {
		let o = `${t}|${a.columnId ?? ""}|${a.rowId ?? ""}|${u ?? ""}`;
		if (d.has(o)) return;
		d.add(o);
		let c = {
			code: t,
			message: n,
			...a,
			...u !== void 0 && { pluginId: u },
			at: r()
		};
		s.push(c), s.length > i && (s = s.slice(-i));
		try {
			e.onViolation?.(c);
		} catch {}
	}, m = () => {
		for (let e of o) try {
			n?.clearMarks?.(e);
		} catch {}
		o.clear();
	}, h = (e, i) => {
		if (!t) return;
		let s = Math.max(0, r() - i), c = a.get(e) ?? {
			count: 0,
			total: 0,
			last: 0,
			max: 0
		};
		if (c.count++, c.total += s, c.last = s, c.max = Math.max(c.max, s), a.set(e, c), n) {
			let t = `${ge}${e}`;
			try {
				n.mark(t), o.add(t);
			} catch {}
		}
	}, g = () => {
		a.clear(), s = [], d.clear(), c = {
			count: 0,
			lastMs: 0,
			maxMs: 0
		}, l = -1e400, f = /* @__PURE__ */ new WeakMap();
	};
	return {
		isEnabled: () => t,
		setEnabled(e) {
			e !== t && (t = e, e || (m(), g()));
		},
		start: () => t ? r() : 0,
		record: h,
		time(e, n) {
			if (!t) return n();
			let i = r();
			try {
				return n();
			} finally {
				h(e, i);
			}
		},
		recordFrame(e) {
			t && (c = {
				count: c.count + 1,
				lastMs: e,
				maxMs: Math.max(c.maxMs, e)
			});
		},
		checkVersion(e) {
			t && (e < l ? p("version-regression", `State version went backwards (${l} -> ${e}).`) : l = e);
		},
		checkRowIds(e) {
			if (!t) return;
			let n = /* @__PURE__ */ new Set();
			for (let t of e) {
				if (n.has(t)) {
					p("duplicate-row-id", `Duplicate row id "${t}".`, { rowId: t });
					return;
				}
				n.add(t);
			}
		},
		checkTabStops(e) {
			t && e > 1 && p("multiple-tab-stops", `The grid has ${e} tab stops; exactly one is expected.`);
		},
		snapshotRows(e, n) {
			if (t) for (let t of e) f.has(t) || f.set(t, _e(t));
		},
		verifyRows(e, n) {
			if (t) for (let t of e) {
				let e = f.get(t);
				e === void 0 ? f.set(t, _e(t)) : ve(e, t) || (f.set(t, _e(t)), p("row-mutated", "A user row object was mutated in place.", { rowId: n(t) }));
			}
		},
		checkGetter(e, n, r) {
			if (!t) return r();
			let i = _e(n), a = r();
			return ve(i, n) || p("getter-mutated-row", `valueGetter of column "${e}" mutated row data.`, { columnId: e }), a;
		},
		attribute(e, n) {
			if (!t) return n();
			let r = u;
			u = e;
			try {
				return n();
			} finally {
				u = r;
			}
		},
		getStageTimings: () => [...a.entries()].map(([e, t]) => ({
			stage: e,
			count: t.count,
			totalMs: t.total,
			lastMs: t.last,
			maxMs: t.max
		})),
		getReport() {
			return {
				enabled: t,
				stageTimings: this.getStageTimings(),
				frameTimings: { ...c },
				violations: [...s],
				marks: [...o]
			};
		},
		clear: g,
		dispose() {
			m(), g(), t = !1;
		}
	};
}
// ../gemini-lote3/packages/core/dist/grid/grid-environment.js
function be(e = {}) {
	let t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Map(), a = 0, o = e.server ?? (typeof document > "u" || typeof window > "u"), s = e.onWarning ?? ((e) => console.warn(e));
	return {
		isServer: () => o,
		claimInstanceId(e) {
			if (e !== void 0) {
				if (typeof e != "string" || !e.trim()) throw new $("instanceId", "expected a non-empty string");
				if (t.has(e)) throw new $("instanceId", `duplicate instance id "${e}"`);
				return t.add(e), e;
			}
			let n;
			do
				n = `war-grid-${++a}`;
			while (t.has(n));
			return t.add(n), n;
		},
		releaseInstanceId(e) {
			t.delete(e);
		},
		getInstanceIds: () => [...t],
		acquireListener(e, t, n) {
			let r = i.get(e);
			r || i.set(e, r = /* @__PURE__ */ new Map());
			let a = r.get(t);
			if (!a) {
				let n = /* @__PURE__ */ new Set(), i = (e) => {
					for (let t of [...n]) t(e);
				};
				a = {
					handlers: n,
					native: i
				}, r.set(t, a), e.addEventListener(t, i);
			}
			let o = n;
			a.handlers.add(o);
			let s = a, c = !1;
			return () => {
				c || (c = !0, s.handlers.delete(o), s.handlers.size || (e.removeEventListener(t, s.native), r.delete(t), r.size || i.delete(e)));
			};
		},
		getNativeListenerCount() {
			let e = 0;
			for (let t of i.values()) e += t.size;
			return e;
		},
		registerAccessibleName(e, t, i) {
			let a = t.trim();
			if (!a) return () => void 0;
			let o = n.get(a);
			return o || n.set(a, o = /* @__PURE__ */ new Set()), o.add(e), o.size > 1 && !r.has(a) && (r.add(a), (i ?? s)(`WarGrid: ${o.size} grids share the accessible name "${a}". Give each grid a distinct name.`)), () => {
				o.delete(e), o.size || (n.delete(a), r.delete(a));
			};
		}
	};
}
var xe;
function H() {
	return xe ??= be();
}
// ../gemini-lote3/packages/core/dist/grid/html-export.js
var Se = (e) => (e ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("\"", "&quot;").replaceAll("'", "&#39;"), Ce = ":root{color-scheme:light dark}body{font:14px/1.4 system-ui,sans-serif;margin:16px;color:CanvasText;background:Canvas}table{border-collapse:collapse;inline-size:100%}caption{text-align:start;font-weight:650;padding:8px 0}th,td{border:1px solid color-mix(in srgb,CanvasText 22%,transparent);padding:4px 8px;text-align:start;vertical-align:top}th{background:color-mix(in srgb,CanvasText 8%,Canvas);font-weight:650}td.end{text-align:end;font-variant-numeric:tabular-nums}tbody tr:nth-child(even){background:color-mix(in srgb,CanvasText 4%,Canvas)}tr.group th,tr.group td,tr.subtotal td,tr.total td{font-weight:650;background:color-mix(in srgb,CanvasText 10%,Canvas)}";
function we(e, t, n = {}) {
	let { columns: r, header: i } = e, a = n.title ?? e.title, o = [], s = i?.rows ?? [r.map((e) => e.label)], c = i?.merges ?? [], l = /* @__PURE__ */ new Set();
	for (let e of c) for (let t = e.firstRow; t <= e.lastRow; t++) for (let n = e.firstColumn; n <= e.lastColumn; n++) (t !== e.firstRow || n !== e.firstColumn) && l.add(`${t}:${n}`);
	s.forEach((e, t) => {
		let n = e.flatMap((e, n) => {
			if (l.has(`${t}:${n}`)) return [];
			let r = c.find((e) => e.firstRow === t && e.firstColumn === n), i = r ? r.lastColumn - r.firstColumn + 1 : 1, a = r ? r.lastRow - r.firstRow + 1 : 1;
			return [`<th scope="${t + a - 1 == s.length - 1 && i === 1 ? "col" : "colgroup"}"${i > 1 ? ` colspan="${i}"` : ""}${a > 1 ? ` rowspan="${a}"` : ""}>${Se(e)}</th>`];
		});
		o.push(`<tr>${n.join("")}</tr>`);
	});
	let u = t.map((e) => {
		let t = r.map((t, n) => {
			let r = Se(e.text[n] ?? ""), i = n === 0 && e.level > 0 ? ` style="padding-inline-start:${8 + e.level * 14}px"` : "", a = t.align === "end" ? " class=\"end\"" : "";
			return e.kind === "group" && n === 0 ? `<th scope="row"${i}>${r}</th>` : `<td${a}${i}>${r}</td>`;
		});
		return `<tr${e.kind === "leaf" ? "" : ` class="${e.kind}"`} data-level="${e.level}">${t.join("")}</tr>`;
	});
	return `<table>${a ? `<caption>${Se(a)}</caption>` : ""}${i !== void 0 || s.length ? `<thead>${o.join("")}</thead>` : ""}<tbody>${u.join("")}</tbody></table>`;
}
function Te(e, t, n) {
	let r = n.title ?? t.title ?? "Export";
	return `<!doctype html><html lang="${Se(n.lang ?? t.locale)}" dir="${t.direction}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${Se(r)}</title>${n.styled === !1 ? "" : `<style>${Ce}</style>`}</head><body>${e}</body></html>`;
}
function Ee() {
	return {
		id: "html",
		label: "HTML",
		extension: "html",
		mimeType: "text/html",
		binary: !1,
		capabilities: {
			groupedHeaders: !0,
			totals: !0
		},
		begin: () => ({ rows: [] }),
		writeRows: (e, t) => {
			e.rows.push(...t);
		},
		end: (e, t) => {
			let n = t.options.html ?? {}, r = we(t, e.rows, n);
			return n.fragment ? r : Te(r, t, n);
		}
	};
}
// ../gemini-lote3/packages/core/dist/grid/export-adapters.js
var De = /* @__PURE__ */ new Map(), Oe = /* @__PURE__ */ new WeakSet();
function ke() {
	return [...De.values()];
}
function Ae(e) {
	return De.get(e);
}
function je(e) {
	return Oe.has(e);
}
function Me(e) {
	return /[",\r\n]/u.test(e) ? `"${e.replaceAll("\"", "\"\"")}"` : e;
}
function Ne(e) {
	return e instanceof Date ? Number.isNaN(e.getTime()) ? null : e.toISOString() : typeof e == "number" && !Number.isFinite(e) ? null : e ?? null;
}
function U(e) {
	Oe.add(e), De.set(e.id, e);
}
U({
	id: "csv",
	label: "CSV",
	extension: "csv",
	mimeType: "text/csv;charset=utf-8",
	binary: !1,
	capabilities: { sanitizeFormulas: !0 },
	begin: () => ({ rows: [] }),
	writeRows: (e, t) => {
		e.rows.push(...t);
	},
	end: (e, t) => [...(t.header?.rows ?? []).map((e) => e.map(Me).join(",")), ...e.rows.map((e) => e.values.map((t, n) => Me(e.text[n] ?? "")).join(","))].join("\r\n")
}), U({
	id: "json",
	label: "JSON",
	extension: "json",
	mimeType: "application/json",
	binary: !1,
	begin: () => ({ rows: [] }),
	writeRows: (e, t) => {
		e.rows.push(...t);
	},
	end: (e, t) => JSON.stringify(e.rows.filter(({ kind: e }) => e === "leaf").map((e) => Object.fromEntries(t.columns.map((t, n) => [t.id, Ne(e.values[n])]))), null, 2)
}), U({
	id: "jsonl",
	label: "JSON Lines",
	extension: "jsonl",
	mimeType: "application/x-ndjson",
	binary: !1,
	capabilities: { streaming: !0 },
	begin: () => ({ rows: [] }),
	writeRows: (e, t) => {
		e.rows.push(...t);
	},
	end: (e, t) => e.rows.filter(({ kind: e }) => e === "leaf").map((e) => `${JSON.stringify(Object.fromEntries(t.columns.map((t, n) => [t.id, Ne(e.values[n])])))}\n`).join("")
}), U({
	id: "xlsx",
	label: "Excel (XLSX)",
	extension: "xlsx",
	mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
	binary: !0,
	capabilities: {
		groupedHeaders: !0,
		totals: !0,
		formulas: !0,
		sanitizeFormulas: !0
	},
	begin: () => void 0,
	writeRows: () => void 0,
	end: () => {
		throw Error("The built-in xlsx adapter is written by the grid. Register your own adapter with { replace: true } to override it.");
	}
}), De.set("pdf", Le()), De.set("html", Ee());
function W(e, t, n) {
	let r = e.capabilities ?? {}, i = { ...t };
	!r.groupedHeaders && t.headerGroups?.length && (n("unsupported-header-groups"), i = {
		...i,
		headerGroupMode: "flatten"
	}), !r.totals && (t.groupTotals || t.grandTotal) && (n("unsupported-totals"), i = {
		...i,
		groupTotals: !1,
		grandTotal: !1
	});
	let a = t.xlsx;
	return !r.formulas && (a?.totalsAsFormulas === !0 || t.allowFormulaColumns?.length) && n("unsupported-formulas"), !r.streaming && t.onChunk && n("unsupported-streaming"), i;
}
function Pe(e) {
	let t = e.find((e) => e != null && e !== "");
	return typeof t == "number" || typeof t == "bigint" ? "number" : typeof t == "boolean" ? "boolean" : t instanceof Date ? "date" : "string";
}
var Fe = 500;
async function Ie(e, t, n, r) {
	if (e.binary && n.output === "string") throw TypeError(`The "string" output is not available for the binary "${e.id}" format. Use "blob", "download" or "callback".`);
	let o = W(e, n, r), c = e.capabilities ?? {}, { grid: u } = t, d = l(u.getColumns(), o, t.onDuplicate), f = a(o) ? _(u, t.rows, d, o) : void 0, p = f?.columns ?? d, m = f?.records ?? t.rows.map((e) => ({
		kind: "leaf",
		level: 0,
		row: e
	})), g = h(o, t.gridLocale, r), v = o.valueMode === "formatted", y = (e) => c.sanitizeFormulas ? b(e, o) : e, ee = (e) => e == null ? "" : typeof e == "string" ? e : e instanceof Date ? Number.isNaN(e.getTime()) ? "" : g.formatDate(e) : typeof e == "number" ? g.formatNumber(e) : typeof e == "object" ? JSON.stringify(e) ?? "" : typeof e == "boolean" || typeof e == "bigint" ? String(e) : "", x = (e) => e.replace(/<[^<>]*>/gu, ""), S = m.length, C = p.map(() => []), w = m.map((e, n) => {
		o.signal?.throwIfAborted();
		let r = [], i = [];
		p.forEach((n, a) => {
			let o = null, c = "";
			if (e.kind !== "leaf" || e.row === void 0) a === 0 && e.label !== void 0 ? (o = e.label, c = e.label) : (o = e.aggregates?.get(n.id)?.value ?? null, c = ee(o));
			else {
				let r = e.row;
				try {
					let e = u.getCellValue(r, n.id);
					C[a]?.push(e);
					let t = {
						row: r,
						column: n,
						value: e,
						format: "csv"
					};
					o = s(t, v ? "formatted" : "raw", g), c = x(ee(v ? o : s(t, "formatted", g)));
				} catch (e) {
					if (!t.onError) throw e;
					t.onError(n.id, e);
				}
			}
			r.push(y(o)), i.push(y(c));
		});
		let a = e.kind === "leaf" && e.row !== void 0 ? t.getRowId?.(e.row, n) : void 0;
		return {
			kind: e.kind,
			level: e.level,
			...a !== void 0 && { rowId: a },
			values: r,
			text: i
		};
	}), T = p.map((e, t) => {
		let n = e.exportType ?? Pe(C[t] ?? []);
		return {
			id: e.id,
			label: e.exportHeader ?? e.header ?? e.id,
			type: n,
			...e.exportWidth !== void 0 && { width: e.exportWidth },
			...e.exportNumberFormat !== void 0 && { numberFormat: e.exportNumberFormat },
			align: n === "number" || n === "date" ? "end" : "start"
		};
	}), E = o.includeHeader === !1 ? void 0 : i(T.map(({ id: e, label: t }) => ({
		id: e,
		label: String(y(t))
	})), o, c.groupedHeaders === !0), D = o.fileName?.trim() || "export", te = `.${e.extension}`, ne = D.toLowerCase().endsWith(te.toLowerCase()) ? D : D + te, re = typeof o.title == "string" ? o.title : void 0, O = {
		format: e.id,
		columns: T,
		header: E,
		direction: g.direction,
		locale: g.locale,
		title: re,
		fileName: ne,
		rowCount: w.length,
		options: o,
		signal: o.signal,
		warn: r
	}, k = await e.begin(O);
	for (let t = 0; t < w.length; t += Fe) {
		o.signal?.throwIfAborted();
		let n = w.slice(t, t + Fe);
		await e.writeRows(k, n, O), o.progress?.(Math.min(S, t + n.length), S);
	}
	o.signal?.throwIfAborted();
	let A = await e.end(k, O), j = {
		fileName: ne,
		rowCount: w.length,
		mimeType: e.mimeType
	};
	if (e.binary) {
		let e = typeof A == "string" ? new TextEncoder().encode(A) : new Uint8Array(A);
		return {
			...j,
			bytes: e
		};
	}
	return {
		...j,
		text: typeof A == "string" ? A : new TextDecoder().decode(A)
	};
}
function Le() {
	let e, t = () => e ??= import("./warui-pdf-export.mjs").then((e) => e.createPdfExportAdapter());
	return {
		id: "pdf",
		label: "PDF",
		extension: "pdf",
		mimeType: "application/pdf",
		binary: !0,
		capabilities: {
			groupedHeaders: !0,
			totals: !0
		},
		begin: () => ({ rows: [] }),
		writeRows: (e, t) => {
			e.rows.push(...t);
		},
		end: async (e, n) => (await t()).end(e, n)
	};
}
// ../gemini-lote3/packages/core/dist/grid/state.js
function Re(e, t, n, r, i) {
	let a = t(e), o = a, s = 0, c = !1, l = !1, u = 0, d = /* @__PURE__ */ new Set(), f = [], p = [], m = [];
	function h() {
		if (!a || !o) return;
		let e = o !== a;
		if ((e || f.length) && (e && (a = t({
			...o,
			version: a.version + 1
		})), o = a, m.push({
			snapshot: a,
			changed: e,
			operations: u,
			commands: p.splice(0),
			effects: f.splice(0)
		}), u = 0, !c)) {
			c = !0;
			try {
				for (let { snapshot: e, changed: t, effects: n, operations: a, commands: o } of m) {
					if (t) for (let t of [...d]) d.has(t) && t(e);
					for (let e of n) e();
					t && i({
						version: e.version,
						operations: a,
						mode: r
					}, o);
				}
			} finally {
				m.length = 0, c = !1;
			}
		}
	}
	function g() {
		s || (r === "sync" ? h() : l || (l = !0, queueMicrotask(() => {
			l = !1, s || h();
		})));
	}
	return {
		flush() {
			s || h();
		},
		read: () => a,
		batching: () => s > 0,
		afterBatch(e) {
			s || o !== a ? f.push(e) : e();
		},
		change(e, t, n) {
			if (!o) return;
			let r = e(o);
			r !== o && (u++, t && f.push(t), n && p.push(n), o = r, g());
		},
		batch(e) {
			let t = o, n = f.length, r = p.length, i = u;
			s++;
			try {
				return e();
			} catch (e) {
				throw a && (o = t), f.length = n, p.length = r, u = i, e;
			} finally {
				s--, g();
			}
		},
		subscribe(e, t, r, i) {
			let a = r.equalityFn ?? Object.is, o;
			try {
				o = e(i);
			} catch (e) {
				return n(e), () => void 0;
			}
			let s = (r) => {
				if (!(r.version <= i.version)) try {
					let n = e(r);
					if (a(o, n)) return;
					let i = o;
					o = n, t(n, i);
				} catch (e) {
					n(e);
				}
			};
			if (d.add(s), r.fireImmediately) try {
				t(o, o);
			} catch (e) {
				n(e);
			}
			return () => {
				d.delete(s);
			};
		},
		clear() {
			a = void 0, o = void 0, d.clear(), f.length = 0, p.length = 0, u = 0, m.length = 0;
		}
	};
}
// ../gemini-lote3/packages/core/dist/grid/events.js
function ze(e) {
	let t = /* @__PURE__ */ new Map();
	function n(e, n, r, i) {
		if (r.signal?.aborted) return () => void 0;
		let a = t.get(e);
		a || (a = /* @__PURE__ */ new Set(), t.set(e, a));
		let o = () => {
			a.delete(s), !a.size && t.get(e) === a && t.delete(e), r.signal?.removeEventListener("abort", o);
		}, s = {
			listener: n,
			priority: r.priority ?? 0,
			remove: o,
			run: (e) => (i && o(), n(e))
		};
		return a.add(s), r.signal?.addEventListener("abort", o, { once: !0 }), o;
	}
	return {
		register: n,
		off(e, n) {
			for (let r of t.get(e) ?? []) r.listener === n && r.remove();
		},
		emit(n, r) {
			let i = t.get(n);
			if (!i) return;
			let a = [...i].sort((e, t) => t.priority - e.priority);
			for (let t of a) if (i.has(t)) try {
				t.run(r);
			} catch (t) {
				e(t);
			}
		},
		emitCollect(e, n) {
			let r = [], i = [], a = t.get(e);
			if (!a) return {
				errors: r,
				pending: i
			};
			for (let e of [...a].sort((e, t) => t.priority - e.priority)) if (a.has(e)) try {
				let t = e.run(n);
				t instanceof Promise && i.push(t);
			} catch (e) {
				r.push(e);
			}
			return {
				errors: r,
				pending: i
			};
		},
		clear() {
			for (let e of t.values()) for (let t of e) t.remove();
		}
	};
}
// ../gemini-lote3/packages/core/dist/grid/identity.js
var Be = class extends Error {
	id;
	name = "DuplicateRowIdError";
	constructor(e) {
		super(`Duplicate WarGrid row id "${e}".`), this.id = e;
	}
}, Ve = class extends Error {
	index;
	name = "InvalidRowIdError";
	constructor(e) {
		super(`getRowId returned no id for the row at index ${e}.`), this.index = e;
	}
};
function He(e, t, n = {}) {
	let r = /* @__PURE__ */ new Map();
	return e.forEach((e, i) => {
		let a = t ? t(e, i) : i;
		if (n.strictId && a == null) throw new Ve(i);
		let o = String(a), s = r.get(o);
		if (s) {
			if (!n.onDuplicate) throw new Be(o);
			n.onDuplicate({
				id: o,
				index: i,
				firstIndex: s.index
			});
		} else r.set(o, Object.freeze({
			id: o,
			index: i,
			data: e
		}));
	}), r;
}
// ../gemini-lote3/packages/core/dist/grid/pipeline.js
function Ue(e, t) {
	return Object.is(e, t) ? 0 : e == null ? 1 : t == null ? -1 : typeof e == "number" && typeof t == "number" || typeof e == "string" && typeof t == "string" ? e < t ? -1 : +(e > t) : 0;
}
function We(e, t, n, r) {
	return t.length ? e.map((e) => ({
		row: e,
		values: t.map(({ columnId: t }) => n(e, t))
	})).sort((e, n) => {
		for (let [i, a] of t.entries()) {
			let t = e.values[i], o = n.values[i], s = a.nulls ?? r;
			if (s) {
				let e = t == null, n = o == null;
				if (e && n) continue;
				if (e || n) return e === (s === "first") ? -1 : 1;
			}
			let c = Ue(t, o);
			if (c) return a.direction === "asc" ? c : -c;
		}
		return 0;
	}).map(({ row: e }) => e) : e;
}
function Ge(e, t) {
	if (!t) return e;
	let n = /* @__PURE__ */ new Map();
	for (let r of e) {
		let e = t(r), i = n.get(e);
		i ? i.push(r) : n.set(e, [r]);
	}
	return [...n.values()].flat();
}
function Ke(e, t, n, r, i = !1) {
	let a, o = /* @__PURE__ */ new Map(), s = !1;
	return {
		read(c, l, u) {
			if (s) {
				if (!a) throw Error("The first row model is still computing.");
				return a;
			}
			let d = /* @__PURE__ */ new Map(), f = [], p = (e, t, r) => {
				let i = o.get(e);
				return (!i || t.some((e, t) => e !== i?.keys[t])) && (i = {
					keys: t,
					rows: n(r())
				}, f.push(e)), d.set(e, i), i;
			};
			s = !0;
			try {
				let t = p("source", [c], () => c), s = u.filterText, m = p("filter", [
					t,
					u.filter,
					s?.columnId,
					s?.text
				], () => {
					let n = s?.text.toLowerCase();
					return s && n ? t.rows.filter((t) => {
						let r = e(t, s.columnId);
						return (typeof r == "string" || typeof r == "number") && String(r).toLowerCase().includes(n);
					}) : u.filter ? t.rows.filter(u.filter) : t.rows;
				}), h = p("sort", [m, l], () => i ? m.rows : We(m.rows, l, e, r)), g = u.groupColumn, _ = p("group", [
					h,
					u.groupBy,
					g
				], () => {
					let t = g === void 0 ? u.groupBy : (t) => {
						let n = e(t, g);
						return typeof n == "string" || typeof n == "number" ? String(n) : "";
					};
					return Ge(h.rows, t);
				}), v = p("flatten", [_], () => _.rows), y = p("paginate", [
					v,
					u.pageIndex,
					u.pageSize
				], () => {
					if (u.pageSize === void 0) return v.rows;
					let e = (u.pageIndex ?? 0) * u.pageSize;
					return v.rows.slice(e, e + u.pageSize);
				}), b = p("visible", [y], () => y.rows);
				(!a || f.length) && (a = n({
					source: t.rows,
					filter: m.rows,
					sort: h.rows,
					group: _.rows,
					flatten: v.rows,
					paginate: y.rows,
					visible: b.rows
				})), o = d;
			} finally {
				s = !1;
			}
			let m = a;
			return f.length && t(n(f)), m;
		},
		clear() {
			o.clear(), a = void 0;
		}
	};
}
// ../gemini-lote3/packages/core/dist/grid/lifecycle.js
var G = class extends Error {
	name = "GridLifecycleError";
};
function qe(e, t) {
	let n = "created", r, i = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set();
	function o(t) {
		n = t, e(t);
	}
	function s(e) {
		for (let t of i) t.reject(e);
		i.clear();
	}
	function c() {
		if (!r) throw new G(`Cannot detach while ${n}.`);
		let e = r;
		r = void 0, e.controller.abort(), s(new G("The attachment was detached before becoming ready."));
		try {
			e.attachment.detach?.();
		} finally {
			n !== "disposing" && n !== "disposed" && o("detached");
		}
	}
	return {
		phase: () => n,
		async attach(e) {
			if (n !== "created" && n !== "detached") throw new G(`Cannot attach while ${n}.`);
			let t = {
				attachment: e,
				controller: new AbortController()
			}, a = () => {
				if (r !== t) throw new G("The attachment was interrupted.");
			};
			r = t, o("attached");
			let s = t.controller.signal, l, u = new Promise((e, t) => {
				l = t;
			}), d = () => l?.(new G("The attachment was interrupted."));
			s.addEventListener("abort", d, { once: !0 });
			try {
				a(), await Promise.race([(async () => {
					await e.render(s), a(), await e.measure(s), a();
				})(), u]), a();
				for (let e of i) e.resolve();
				i.clear(), o("ready");
			} catch (e) {
				throw r === t && c(), e;
			} finally {
				s.removeEventListener("abort", d);
			}
		},
		detach: c,
		whenReady() {
			return n === "ready" ? Promise.resolve() : n === "disposing" || n === "disposed" ? Promise.reject(t()) : new Promise((e, t) => {
				i.add({
					resolve: e,
					reject: t
				});
			});
		},
		onDispose(e) {
			if (n === "disposing" || n === "disposed") throw t();
			let r = { release: e };
			return a.add(r), () => {
				a.delete(r);
			};
		},
		dispose(e) {
			if (n === "disposing" || n === "disposed") return;
			let i = r;
			r = void 0, o("disposing"), i?.controller.abort(), s(t());
			let c = [], l = (e) => {
				try {
					e();
				} catch (e) {
					c.push(e);
				}
			};
			for (let e of [...a].reverse()) a.delete(e) && l(e.release);
			if (i && (l(() => i.attachment.restoreFocus?.()), l(() => i.attachment.detach?.())), o("disposed"), l(e), c.length) throw AggregateError(c, "One or more WarGrid resources failed to dispose.");
		}
	};
}
// ../gemini-lote3/packages/core/dist/grid/safe-error.js
var Je = /[\u0000-\u0008\u000b-\u001f\u007f-\u009f​-‏‪-‮⁦-⁩﻿]/gu;
function Ye(e, t, n = 0) {
	if (typeof e == "string") return e;
	if (e == null) return "";
	if (typeof e == "number" || typeof e == "boolean" || typeof e == "bigint") return String(e);
	if (typeof e == "object") {
		if (t.has(e) || n > 4) return "";
		t.add(e);
		try {
			let r = e.message;
			if (typeof r == "string") return r;
			if (r !== void 0) return Ye(r, t, n + 1);
			let i = e.cause;
			if (i !== void 0) return Ye(i, t, n + 1);
		} catch {
			return "";
		}
	}
	return "";
}
function Xe(e, t = 200) {
	let n = e.replace(Je, " ").replace(/\s+/gu, " ").trim(), r = Math.max(1, Math.floor(t)), i = Array.from(n);
	return i.length <= r ? {
		text: n,
		truncated: !1,
		fullLength: i.length
	} : {
		text: `${i.slice(0, Math.max(0, r - 1)).join("")}…`,
		truncated: !0,
		fullLength: i.length
	};
}
function Ze(e) {
	try {
		let t = e?.stack;
		return typeof t == "string" ? t : void 0;
	} catch {
		return;
	}
}
function Qe(e, t, n = {}) {
	let r = Xe(Ye(e, /* @__PURE__ */ new Set()), n.maxMessageLength), i = r.text || t;
	if (!n.debugMode) return {
		message: i,
		truncated: r.truncated,
		fullLength: r.fullLength
	};
	let a = [`${(() => {
		try {
			return typeof e?.name == "string" ? String(e.name) : typeof e;
		} catch {
			return typeof e;
		}
	})()}, message length ${r.fullLength}`], o = Ze(e);
	return o && a.push(...o.split("\n").slice(0, 20).map((e) => Xe(e, 300).text)), {
		message: i,
		truncated: r.truncated,
		fullLength: r.fullLength,
		detail: a.join("\n")
	};
}
// ../gemini-lote3/packages/core/dist/grid/block-error.js
function $e(e, t, n) {
	let r = t === void 0 ? e.endIndex : Math.min(e.endIndex, t), i = Qe(e.error, "Failed to load rows").message, a;
	if (n) try {
		let t = n({
			blockIndex: e.index,
			startIndex: e.startIndex,
			endIndex: r,
			message: i
		});
		typeof t == "string" && (a = t);
	} catch {
		a = void 0;
	}
	return a ??= `Failed to load rows ${e.startIndex + 1} to ${r}: ${i}`, {
		index: e.index,
		startIndex: e.startIndex,
		endIndex: r,
		error: e.error,
		message: i,
		text: a,
		retryLabel: `Retry loading rows ${e.startIndex + 1} to ${r}`,
		role: "alert"
	};
}
// ../gemini-lote3/packages/core/dist/grid/field-path.js
var et = /* @__PURE__ */ new Set([
	"__proto__",
	"constructor",
	"prototype"
]), tt = (e, t) => t ? [e] : e.split(".");
function nt(e, t) {
	for (let n of tt(e, t)) {
		if (!n) return "expected non-empty path segments";
		if (et.has(n)) return `segment "${n}" is not allowed in a field path`;
	}
}
function rt(e, t, n = !1) {
	let r = e;
	for (let e of tt(t, n)) {
		if (et.has(e) || r == null || typeof r != "object" && typeof r != "function") return;
		r = r[e];
	}
	return r;
}
// ../gemini-lote3/packages/core/dist/grid/remote.js
function it(e) {
	let t = e;
	if (t?.name === "AbortError") return !1;
	let n = t?.status;
	if (typeof n == "number") {
		if (n === 408 || n === 429) return !0;
		if (n >= 400 && n < 500) return !1;
	}
	return !0;
}
function at(e, t = 200, n = 5e3, r = !0, i = Math.random, a) {
	let o = a?.retryAfterMs;
	if (typeof o == "number" && Number.isFinite(o) && o >= 0) return o;
	let s = Math.min(n, t * 2 ** (e - 1));
	return r ? s / 2 + i() * s / 2 : s;
}
function ot(e, t, n, r = "scale") {
	if (!Number.isFinite(e) || e < 0 || !Number.isFinite(t) || t <= 0 || !Number.isFinite(n) || n <= 0) throw RangeError("Invalid virtual height input");
	let i = e * t, a = Math.min(i, n);
	return {
		height: a,
		scale: r === "scale" && a > 0 ? i / a : 1
	};
}
function st(e, t) {
	let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
	function a(e) {
		let t = i.get(e);
		t !== void 0 && (i.delete(e), r.get(t) === e && r.delete(t));
	}
	function o(e) {
		n.delete(e), a(e);
	}
	function s(e, o) {
		a(e), n.set(e, o);
		let s;
		try {
			s = t.getId?.(o, e);
		} catch {
			s = void 0;
		}
		t.getId && s === void 0 && t.warn(`invalidRowId: getRowId returned no id for the row at index ${e}. Index identity is used for it.`), s ??= String(e);
		let c = r.get(s);
		c !== void 0 && c !== e ? t.warn(`duplicateRowId: id "${s}" at index ${e} duplicates index ${c}. The first occurrence is kept.`) : (r.set(s, e), i.set(e, s));
	}
	let c = /* @__PURE__ */ new Set(), l = /* @__PURE__ */ new Set(), u = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Set(), f = !1, p = [], m = -1, h = "down";
	function g(e) {
		for (let t of [...d]) t.cancel(e);
	}
	let _, v = "unknown", y = 0, b = 0, ee = 0, x = 0, S = t.blockSize, C = /* @__PURE__ */ new Set(), w = /* @__PURE__ */ new Set(), T = /* @__PURE__ */ new Map(), E = !1, D = 0, te = -1, ne = !1, re = 0, O, k = /* @__PURE__ */ new Map(), A = 0, j = !1, M = -1, N = -1, P = !1, ie = [];
	function ae(e, t) {
		return ie.some(([n, r]) => n < t && r > e);
	}
	function oe(e, t) {
		ie.push([e, t]);
	}
	function F(e, t) {
		let n = [];
		for (let [r, i] of ie) t <= r || e >= i ? n.push([r, i]) : (r < e && n.push([r, e]), i > t && n.push([t, i]));
		ie = n;
	}
	function I() {
		p.length = 0, g("superseded"), b++, c.clear(), w.clear(), x = 0, O = void 0, te = -1;
	}
	function L(e, t) {
		let r = e, i = t;
		if (S !== void 0) for (let n of [...C]) {
			let a = R(n);
			a.startIndex < t && a.endIndex > e && (C.delete(n), k.delete(n), r = Math.min(r, a.startIndex), i = Math.max(i, a.endIndex));
		}
		for (let e of [...n.keys()]) e >= r && e < i && o(e);
	}
	let se = t.evictionPolicy ?? "lru", R = (e) => {
		let t = S;
		return {
			index: e,
			startIndex: e * t,
			endIndex: (e + 1) * t
		};
	}, ce = (e) => {
		let n = R(e);
		if (n.startIndex < N && n.endIndex > M) return !0;
		if (t.protectBlock) try {
			return !!t.protectBlock(n);
		} catch {
			return !1;
		}
		return !1;
	};
	function z() {
		let e = t.maxCachedBlocks, n = S;
		if (!(e === void 0 || n === void 0 || E)) for (;;) {
			let r = [...C].filter((e) => !ce(e));
			if (r.length <= e) return;
			let i = (M + N) / 2 / n, a = r[0];
			for (let e of r) (se === "lru" ? (k.get(e) ?? 0) < (k.get(a) ?? 0) : Math.abs(e + .5 - i) > Math.abs(a + .5 - i) || Math.abs(e + .5 - i) === Math.abs(a + .5 - i) && (k.get(e) ?? 0) < (k.get(a) ?? 0)) && (a = e);
			let s = R(a);
			for (let e = s.startIndex; e < s.endIndex; e++) o(e), l.delete(e);
			C.delete(a), k.delete(a), t.evicted?.({
				...s,
				policy: se
			});
		}
	}
	function le(r, i, a, f = "visible") {
		let p = S === void 0 ? void 0 : r / S, m = b, g = ++ee, M = new AbortController(), N = !1, P, ie = {
			requestId: g,
			start: r,
			end: i,
			block: p,
			priority: f,
			cancel(e) {
				if (!N) {
					N = !0, P !== void 0 && clearTimeout(P), P = void 0, d.delete(ie), M.abort();
					for (let e = r; e < i; e++) c.delete(e);
					p !== void 0 && w.delete(p), x = Math.max(0, x - 1), t.cancelled?.({
						requestId: g,
						startIndex: r,
						endIndex: i,
						reason: e
					});
				}
			}
		};
		d.add(ie);
		for (let e = r; e < i; e++) c.add(e), l.delete(e);
		x++, p !== void 0 && u.delete(p), p !== void 0 && w.add(p), f === "prefetch" && p !== void 0 && t.prefetchIssued?.({
			requestId: g,
			startIndex: r,
			endIndex: i,
			blockIndex: p,
			direction: h
		});
		let ae = () => {
			if (N || (N = !0, d.delete(ie), m !== b)) return !1;
			p !== void 0 && w.delete(p);
			for (let e = r; e < i; e++) c.delete(e);
			return x--, !0;
		}, oe = (e) => {
			if (!N) {
				if (e?.name === "AbortError") ae();
				else if (ae()) {
					for (let e = r; e < i; e++) l.add(e);
					te = -1, O = void 0, p !== void 0 && u.set(p, e), t.failed({
						requestId: g,
						startIndex: r,
						endIndex: i,
						error: e
					}), p !== void 0 && t.blockFailed?.({
						blockIndex: p,
						index: p,
						startIndex: r,
						endIndex: i,
						error: e
					}), V();
				}
			}
		}, I = (e) => {
			if (!N) try {
				if (!e || !Array.isArray(e.rows)) throw TypeError("fetchWindow must resolve to an object with rows.");
				if (!ae()) return;
				let a = i - r, c = e.rows;
				c.length > a && (t.warn(`fetchWindow returned ${c.length} rows for a window of ${a}. Extra rows were ignored.`), c = c.slice(0, a));
				let l = e.totalCount, u = e.countKind ?? "exact", d = u !== "unknown" && typeof l == "number" && Number.isSafeInteger(l) && l >= 0, f = _, m = v;
				d && g > y && (f = l, m = u, y = g);
				let h = c.length < a && (!d || u !== "exact") || e.isLastBlock === !0;
				h ? (f = ne && _ !== void 0 ? Math.min(_, r + c.length) : r + c.length, m = "exact") : m === "estimate" && f !== void 0 && r + c.length > f && (f = r + c.length);
				let b = _;
				if (_ = f, v = m, b !== void 0 && f !== void 0 && f < b) for (let e of [...n.keys()]) e >= f && o(e);
				f !== void 0 && f !== b && t.countChanged({
					previous: b,
					next: f,
					kind: m
				}), F(r, i);
				for (let e = r + c.length; e < i; e++) o(e);
				let ee = 0;
				if (c.forEach((e, t) => {
					_ !== void 0 && r + t >= _ || (s(r + t, e), re = Math.max(re, r + t + 1), ee++);
				}), p !== void 0 && (C.add(p), j = !0, k.set(p, ++A)), t.loaded({
					requestId: g,
					startIndex: r,
					endIndex: i,
					rowCount: ee,
					..._ !== void 0 && { totalCount: _ }
				}), h && !ne && (ne = !0, t.ended({ totalCount: _ ?? 0 })), p !== void 0) {
					for (C.add(p), j = !0, k.set(p, ++A), T.set(p, e.nextCursor), e.nextCursor !== void 0 && (E = !0); C.has(D);) D++;
					z();
					let t = O;
					t && j ? (O = void 0, me(t[0], t[1])) : pe(), V();
				}
			} catch (e) {
				m === b && c.has(r) ? oe(e) : m === b && t.failed({
					requestId: g,
					startIndex: r,
					endIndex: i,
					error: e
				});
			}
		}, L = t.retry, se = Math.max(0, L?.maxAttempts ?? 0), R = 1, ce = (e) => {
			if (N) return;
			let n = !1;
			if (m === b && !M.signal.aborted && R <= se) try {
				n = (L?.isRetryable ?? it)(e);
			} catch {
				n = !1;
			}
			if (!n) {
				oe(e);
				return;
			}
			R++;
			let a = at(R, L?.baseDelayMs, L?.maxDelayMs, L?.jitter, L?.random, e);
			t.retried?.({
				requestId: g,
				startIndex: r,
				endIndex: i,
				attempt: R,
				delayMs: a,
				error: e
			}), P = setTimeout(() => {
				P = void 0, N || M.signal.aborted || m !== b || le();
			}, a);
		}, le = () => {
			let t;
			try {
				t = Promise.resolve(e.fetchWindow({
					requestId: g,
					startIndex: r,
					endIndex: i,
					signal: M.signal,
					...a !== void 0 && { cursor: a },
					priority: f
				}));
			} catch (e) {
				ce(e);
				return;
			}
			t.then(I, ce);
		};
		le();
	}
	let B = () => {
		let e = t.prefetchBlocks ?? 0, n = t.maxCachedBlocks;
		return n === void 0 ? e : Math.min(e, n);
	};
	function ue(e) {
		let t = S;
		if (e < 0 || ne || !j || E || C.has(e) || w.has(e)) return !1;
		let n = fe();
		if (n !== void 0 && e * t >= n) return !1;
		let r = R(e);
		return !(r.startIndex < N && r.endIndex > M);
	}
	function V() {
		let e = S;
		if (!(e === void 0 || E) && ![...d].some((e) => e.priority === "visible")) for (; p.length;) {
			let t = p.shift();
			ue(t) && le(t * e, (t + 1) * e, void 0, "prefetch");
		}
	}
	function de(e, n) {
		let r = S;
		if (r === void 0) return;
		p.length = 0, t.prefetchDirectionAware === !1 ? h = "down" : m >= 0 && (e > m ? h = "down" : e < m && (h = "up")), m = e;
		let i = B();
		if (i > 0 && !E) {
			let t = Math.floor(e / r), a = Math.ceil(n / r) - 1;
			for (let e = 1; e <= i; e++) p.push(h === "down" ? a + e : t - e);
		}
		V();
	}
	function fe() {
		return v === "exact" ? _ : void 0;
	}
	function pe() {
		let e = S;
		if (e === void 0 || D > te || w.has(D)) return;
		let t = fe();
		t !== void 0 && D * e >= t || le(D * e, (D + 1) * e, D > 0 ? T.get(D - 1) : void 0);
	}
	function me(e, t) {
		let n = S, r = fe(), i = r === void 0 ? t : Math.min(t, r);
		if (i <= e) return;
		let a = Math.floor(e / n), o = Math.ceil(i / n) - 1;
		if (!E && !j && o > 0) O = [e, i], w.has(0) || le(0, n);
		else if (E) te = Math.max(te, o), pe();
		else for (let e = a; e <= o; e++) C.has(e) && !ae(e * n, (e + 1) * n) || w.has(e) || le(e * n, (e + 1) * n);
	}
	return {
		cancelAll(e) {
			p.length = 0, g(e), O = void 0, te = -1;
		},
		request(e, r) {
			if (t.cancelOutOfRange !== !1 && !f && !E) for (let t of [...d]) t.priority === "visible" && (t.end <= e || t.start >= r) && (t.block !== 0 || j) && t.cancel("outOfRange");
			if (M = e, N = r, S !== void 0) {
				M = e, N = r;
				let n = Math.floor(e / S), i = Math.ceil(r / S) - 1, a = t.maxCachedBlocks;
				a !== void 0 && i - n + 1 > a && !P && (P = !0, t.warn(`maxCachedBlocks (${a}) is smaller than the ${i - n + 1} blocks in view. Viewport blocks are never evicted, so the limit is exceeded.`));
				for (let e = n; e <= i && e - n < 1e4; e++) C.has(e) && k.set(e, ++A);
				me(e, r), z(), de(e, r);
				return;
			}
			let i = _ === void 0 || v === "estimate" ? r : Math.min(r, _), a = [], o;
			for (let t = e; t < i; t++) (!n.has(t) || ae(t, t + 1)) && !c.has(t) ? o ??= t : o !== void 0 && (a.push([o, t]), o = void 0);
			o !== void 0 && a.push([o, i]);
			for (let [e, t] of a) le(e, t);
		},
		getRow: (e) => {
			if (S !== void 0) {
				let t = Math.floor(e / S);
				C.has(t) && k.set(t, ++A);
			}
			return n.get(e);
		},
		nodeById(e) {
			let t = r.get(e);
			if (t === void 0) return;
			let i = n.get(t);
			return i === void 0 ? void 0 : {
				id: e,
				index: t,
				data: i
			};
		},
		idAt: (e) => i.get(e),
		purge() {
			let e = _, t = v, n = M, r = N;
			this.reset("superseded"), _ = e, v = t, n >= 0 && this.request(n, r);
		},
		refresh(e, t) {
			if (e === "purge" || E) {
				this.purge();
				return;
			}
			let r = M, i = N, a = [];
			if (e === "all") {
				if (S !== void 0) for (let e of C) {
					let t = R(e);
					a.push([t.startIndex, t.endIndex]);
				}
				else {
					let e = [...n.keys()].sort((e, t) => e - t), t, r = 0;
					for (let n of e) t === void 0 ? t = n : n !== r + 1 && (a.push([t, r + 1]), t = n), r = n;
					t !== void 0 && a.push([t, r + 1]);
				}
			}
			I(), f = !0, oe(0, 1e400), t === "placeholders" && L(0, 1e400);
			for (let [e, t] of a) S === void 0 ? this.request(e, t) : me(e, t);
			M = r, N = i, r >= 0 && this.request(r, i), f = !1;
		},
		invalidate(e, t, n) {
			if (t <= e) return;
			for (let n of c) if (n >= e && n < t) {
				I();
				break;
			}
			oe(e, t), n === "placeholders" && L(e, t);
			let r = M, i = N;
			r >= 0 && this.request(r, i);
		},
		total: () => _,
		kind: () => v,
		loading: () => x > 0,
		loadedEnd: () => re,
		loadState: (e) => n.has(e) ? "loaded" : l.has(e) ? "error" : "loading",
		reset(e = "manual") {
			p.length = 0, m = -1, h = "down", g(e), f = !1, b++, n.clear(), r.clear(), i.clear(), c.clear(), l.clear(), u.clear(), _ = void 0, v = "unknown", y = 0, x = 0, C.clear(), w.clear(), T.clear(), E = !1, D = 0, te = -1, ne = !1, re = 0, O = void 0, k.clear(), ie = [], j = !1, M = -1, N = -1;
		},
		failedBlockList() {
			return S === void 0 ? [] : [...u].sort((e, t) => e[0] - t[0]).map(([e, t]) => ({
				...R(e),
				error: t
			}));
		},
		retryFailed(e) {
			let t = S;
			if (t === void 0) return 0;
			let n = [...u.keys()].filter((t) => e === void 0 || t === e).sort((e, t) => e - t);
			if (!n.length) return 0;
			if (E) return te = Math.max(te, n[0]), pe(), 1;
			let r = 0;
			for (let e of n) w.has(e) || (le(e * t, (e + 1) * t), r++);
			return r;
		},
		cacheState() {
			let e = [];
			if (S !== void 0) {
				let t = /* @__PURE__ */ new Set([...C, ...w]);
				for (let n of [...t].sort((e, t) => e - t)) e.push({
					...R(n),
					state: C.has(n) ? "loaded" : "loading",
					lastAccess: k.get(n) ?? 0,
					protected: ce(n),
					stale: ae(n * S, (n + 1) * S)
				});
			}
			return {
				blockSize: S,
				maxCachedBlocks: t.maxCachedBlocks,
				evictionPolicy: se,
				blocks: e
			};
		}
	};
}
// ../gemini-lote3/packages/core/dist/grid/selection-engine.js
function ct(e = {}) {
	let t = e.mode ?? "multi", n = e.isSelectable ?? (() => !0), r = !0, i = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set(), o = 0, s = /* @__PURE__ */ new Set(), c = /* @__PURE__ */ new Set(), l = !1, u = (e, t) => {
		t ? c.delete(e) || s.add(e) : s.delete(e) || c.add(e);
	}, d = () => {
		if (o > 0 || !s.size && !c.size && !l) return;
		let e = {
			added: [...s],
			removed: [...c],
			allMatching: l
		};
		s = /* @__PURE__ */ new Set(), c = /* @__PURE__ */ new Set(), l = !1;
		for (let t of [...a]) t(e);
	}, f = (e) => {
		o++;
		try {
			e();
		} finally {
			o--;
		}
		d();
	}, p = (e) => {
		n(e) && (r ? i.has(e) || (i.add(e), u(e, !0)) : i.delete(e) && u(e, !0));
	}, m = (e) => {
		r ? i.delete(e) && u(e, !1) : i.has(e) || (i.add(e), u(e, !1));
	};
	return {
		getSelection() {
			return r ? {
				mode: t,
				inclusive: !0,
				ids: [...i]
			} : {
				mode: t,
				inclusive: !1,
				except: [...i]
			};
		},
		selectRows(e) {
			f(() => {
				let r = t === "single" ? e.filter(n).slice(-1) : [...e];
				if (t === "single") for (let e of [...i]) r.includes(e) || m(e);
				for (let e of r) p(e);
			});
		},
		deselectRows(e) {
			f(() => {
				for (let t of e) m(t);
			});
		},
		selectAll() {
			t !== "single" && f(() => {
				if (r) for (let e of i) u(e, !1);
				for (let e of i) c.delete(e);
				r = !1, i = /* @__PURE__ */ new Set(), l = !0;
			});
		},
		clear() {
			f(() => {
				if (r) for (let e of i) u(e, !1);
				else {
					l = !1;
					for (let e of i) c.delete(e);
				}
				r = !0, i = /* @__PURE__ */ new Set();
			});
		},
		isSelected: (e) => r ? i.has(e) : n(e) && !i.has(e),
		getCount(e) {
			return r ? i.size : Math.max(0, e - i.size);
		},
		selectRange(e, t, n) {
			let r = e.indexOf(t), i = e.indexOf(n);
			r < 0 || i < 0 || f(() => {
				for (let t of e.slice(Math.min(r, i), Math.max(r, i) + 1)) p(t);
			});
		},
		pruneRows(e) {
			f(() => {
				for (let t of [...i]) e.has(t) || (i.delete(t), r && u(t, !1));
			});
		},
		notifyQueryChange(e) {
			e === "sort" || r || f(() => {
				r = !0, i = /* @__PURE__ */ new Set();
			});
		},
		batch: f,
		on(e) {
			return a.add(e), () => a.delete(e);
		},
		setMode(e) {
			t = e;
		}
	};
}
// ../gemini-lote3/packages/core/dist/grid/history-engine.js
function lt(e = {}) {
	let t = Math.max(0, e.limit ?? 100), n = e.includeQuery ?? !0, r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Set(), a = [], o = [], s, c = 0, l = /* @__PURE__ */ new Set(), u = (e) => {
		let t = {
			canUndo: a.length > 0,
			canRedo: o.length > 0,
			size: a.length,
			...e !== void 0 && { announcement: e }
		};
		for (let e of [...l]) e(t);
	}, d = (e) => {
		for (a.push(e); a.length > t;) a.shift();
		o = [];
	}, f = (e, t) => {
		let n = 0, i = t === "undo" ? [...e].reverse() : e;
		for (let e of i) {
			let i = r.get(e.type);
			i && i[t](e.payload) !== !1 && n++;
		}
		return n;
	}, p = {
		register(e, t) {
			r.set(e, t), i.delete(e);
		},
		record(e, a) {
			let o = r.get(e);
			if (t === 0) return !1;
			if (!o) return i.add(e), !1;
			if (o.category === "query" && !n) return !1;
			let l = {
				type: e,
				payload: a
			};
			return c > 0 ? (s ??= []).push(l) : (d([l]), u()), !0;
		},
		batch(e) {
			c++;
			try {
				e();
			} finally {
				if (c--, c === 0 && s) {
					let e = s;
					s = void 0, d(e), u();
				}
			}
		},
		historyCheckpoint() {
			c === 0 && s && (d(s), s = void 0, u());
		},
		undo() {
			let e = a.pop();
			if (!e) return !1;
			let t = f(e, "undo");
			return o.push(e), u(`Undid ${t} change${t === 1 ? "" : "s"}`), !0;
		},
		redo() {
			let e = o.pop();
			if (!e) return !1;
			let t = f(e, "redo");
			return a.push(e), u(`Redid ${t} change${t === 1 ? "" : "s"}`), !0;
		},
		canUndo: () => a.length > 0,
		canRedo: () => o.length > 0,
		getEntries: () => a.map((e) => ({ commands: e.length })),
		getExcludedTypes: () => [...i],
		setIncludeQuery(e) {
			n = e;
		},
		clear() {
			a = [], o = [], u();
		},
		handleKeydown(e) {
			if (e.inEditor || !(e.ctrlKey || e.metaKey)) return !1;
			let t = e.key.toLowerCase();
			return t === "z" ? e.shiftKey ? p.redo() : p.undo() : t === "y" && e.ctrlKey ? p.redo() : !1;
		},
		on(e) {
			return l.add(e), () => l.delete(e);
		}
	};
	return p;
}
// ../gemini-lote3/packages/core/dist/grid/validation-engine.js
var ut = (e, t) => `${e}\u0000${t ?? ""}`, dt = () => new Promise((e) => setTimeout(e, 0));
function ft(e = {}) {
	let t = e.policy ?? "block", n = Math.max(1, e.chunkSize ?? 500), r = e.yieldControl ?? dt, i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Set(), s = () => {
		let e = [...i.values()];
		for (let t of [...o]) t(e);
	}, c = (e) => e instanceof Error && e.message ? `Validator failed: ${e.message}` : "Validator failed", l = async (t, n, r, i, a) => {
		for (let o of e.validators?.[n] ?? []) {
			if (a.aborted) return;
			try {
				let e = await o(r, {
					rowId: t,
					columnId: n,
					row: i,
					signal: a
				});
				if (e) return e;
			} catch (e) {
				return c(e);
			}
		}
	}, u = async (t, n, r) => {
		for (let i of e.rowValidators ?? []) {
			if (r.aborted) return;
			try {
				let e = await i(n, {
					rowId: t,
					signal: r
				});
				if (e) return e;
			} catch (e) {
				return c(e);
			}
		}
	};
	return {
		setPolicy(e) {
			t = e;
		},
		async validateCell(e, n, r, o) {
			let c = ut(e, n);
			a.get(c)?.abort();
			let d = new AbortController();
			a.set(c, d);
			let f = await l(e, n, r, o, d.signal);
			if (!f && !d.signal.aborted && (f = await u(e, o, d.signal)), d.signal.aborted) return {
				valid: !0,
				commit: !1,
				errors: [],
				superseded: !0
			};
			a.delete(c);
			let p = f ? {
				rowId: e,
				columnId: n,
				message: f
			} : void 0;
			return p ? i.set(c, p) : i.delete(c), s(), {
				valid: !p,
				commit: !p || t !== "block",
				errors: p ? [p] : [],
				superseded: !1
			};
		},
		async validate(t) {
			let o = [], c = /* @__PURE__ */ new Set(), d = 0;
			for (let { id: s, row: f } of t) {
				let t = new AbortController();
				a.set(ut(s), t);
				for (let n of Object.keys(e.validators ?? {})) {
					let e = await l(s, n, f[n], f, t.signal), r = ut(s, n);
					if (e) {
						let t = {
							rowId: s,
							columnId: n,
							message: e
						};
						i.set(r, t), o.push(t), c.add(s);
					} else i.delete(r);
				}
				let p = await u(s, f, t.signal), m = ut(s);
				if (p) {
					let e = {
						rowId: s,
						message: p
					};
					i.set(m, e), o.push(e), c.add(s);
				} else i.delete(m);
				a.delete(m), ++d >= n && (d = 0, await r());
			}
			return s(), {
				total: t.length,
				invalid: c.size,
				errors: o,
				message: c.size === 0 ? "No validation errors" : `${c.size} of ${t.length} rows have validation errors`
			};
		},
		getValidationErrors() {
			return [...i.values()];
		},
		isPending(e, t) {
			return a.has(ut(e, t));
		},
		removeRow(e) {
			let t = !1;
			for (let [t, n] of a) t.startsWith(`${e}\u0000`) && (n.abort(), a.delete(t));
			for (let n of [...i.keys()]) n.startsWith(`${e}\u0000`) && (i.delete(n), t = !0);
			t && s();
		},
		getCellAria(e, t, n) {
			let r = {};
			return i.has(ut(e, t)) && (r["aria-invalid"] = "true", r["aria-describedby"] = n), r;
		},
		on(e) {
			return o.add(e), () => o.delete(e);
		}
	};
}
// ../gemini-lote3/packages/core/dist/grid/plugin-guard.js
function pt(e = {}) {
	let t = e.errorPolicy ?? "quarantine", n = e.maxReportsPerWindow ?? 10, r = e.windowMs ?? 1e3, i = e.now ?? (() => Date.now()), a = /* @__PURE__ */ new Set(), o = -1e400, s = 0, c = 0, l = (t) => {
		let a = i();
		if (a - o >= r && (o = a, s = 0), s >= n) c++;
		else {
			s++;
			try {
				e.onError?.(t);
			} catch {}
		}
	};
	return {
		run(n, r, i) {
			if (a.has(n)) return;
			let o = [];
			try {
				return i({ contribute: (e) => void o.push(e) });
			} catch (i) {
				for (let e of o.reverse()) try {
					e();
				} catch {}
				let s = t === "quarantine";
				s && a.add(n), l({
					source: {
						pluginId: n,
						hook: r
					},
					error: i,
					quarantined: s
				});
				try {
					e.checkInvariants?.();
				} catch (e) {
					l({
						source: {
							pluginId: "core",
							hook: "invariants"
						},
						error: e,
						quarantined: !1
					});
				}
				if (s) try {
					e.onQuarantine?.(n);
				} catch {}
				if (t === "rethrow") throw i;
				return;
			}
		},
		getQuarantinedPlugins: () => [...a],
		reenablePlugin: (e) => a.delete(e),
		isQuarantined: (e) => a.has(e),
		getDroppedReports: () => c
	};
}
// ../gemini-lote3/packages/core/dist/grid/viewport.js
var mt = (e) => {
	typeof requestAnimationFrame == "function" ? requestAnimationFrame(e) : setTimeout(e, 16);
};
function ht(e) {
	let t = e.schedule ?? mt, n = (t) => typeof e.rowHeight == "number" ? e.rowHeight : e.rowHeight(t), r, i, a, o = 0, s = !1, c = {
		anchorRowId: void 0,
		offset: 0,
		columnAnchorId: void 0
	}, l = /* @__PURE__ */ new Set(), u = (t) => {
		let r = 0;
		for (let i of e.getRowIds()) {
			if (i === t) return r;
			r += n(i);
		}
	}, d = () => {
		if (!r) return c;
		let t = r.getScrollTop(), i = 0, s = e.getRowIds();
		for (let e = 0; e < s.length; e++) {
			let r = s[e], c = n(r);
			if (i + c > t) return o = e, {
				anchorRowId: r,
				offset: t - i,
				columnAnchorId: a
			};
			i += c;
		}
		return {
			anchorRowId: void 0,
			offset: 0,
			columnAnchorId: a
		};
	}, f = () => e.prefersReducedMotion?.() ? "auto" : "smooth", p = (e, t, a = 0) => {
		let o = u(e);
		if (o === void 0) return !1;
		if (!r) return i = {
			rowId: e,
			align: t
		}, !0;
		let s = n(e), l = r.getHeight(), p = r.getScrollTop(), m = o;
		return t === "center" ? m = o - (l - s) / 2 : t === "end" ? m = o - (l - s) : t === "nearest" && (m = o < p ? o : o + s > p + l ? o + s - l : p), r.setScrollTop(Math.max(0, m + a), f()), c = d(), !0;
	};
	return {
		attach(e) {
			if (r = e, i) {
				let { rowId: e, align: t } = i;
				i = void 0, p(e, t);
			}
		},
		getViewport: () => r ? d() : c,
		scrollToRow: (e, t = "start") => p(e, t),
		scrollToColumn(e) {
			a = e, c = {
				...c,
				columnAnchorId: e
			};
		},
		notifyScroll() {
			s || (s = !0, t(() => {
				s = !1, c = d();
				for (let e of [...l]) e(c);
			}));
		},
		save: () => r ? d() : c,
		restore(t) {
			a = t.columnAnchorId;
			let n = e.getRowIds(), r = t.anchorRowId, i = t.offset;
			r !== void 0 && n.includes(r) || (r = n[Math.min(o, n.length - 1)], i = 0), r !== void 0 && p(r, "start", i);
		},
		on(e) {
			return l.add(e), () => l.delete(e);
		}
	};
}
// ../gemini-lote3/packages/core/dist/grid/computed-columns.js
function gt(e) {
	let t = /* @__PURE__ */ new Map();
	e.columns.forEach((e, n) => {
		if (!e || typeof e.id != "string" || !e.id) throw new $(`columns[${n}].id`, "expected a column id");
		if (t.has(e.id)) throw new $(`columns[${n}].id`, `duplicate "${e.id}"`);
		t.set(e.id, e);
	});
	let n = new Set(e.sourceColumnIds ?? []), r = (e) => t.has(e) || n.has(e);
	for (let n of t.values()) for (let t of n.dependsOn ?? []) if (e.sourceColumnIds && !r(t)) throw new $(`columns.${n.id}.dependsOn`, `unknown column "${t}"`);
	let i = /* @__PURE__ */ new Map(), a = [], o = (e) => {
		if (i.get(e) !== 2 && t.has(e)) {
			if (i.get(e) === 1) throw new $("dependsOn", `cycle detected: ${[...a.slice(a.indexOf(e)), e].join(" -> ")}`);
			i.set(e, 1), a.push(e);
			for (let n of t.get(e)?.dependsOn ?? []) o(n);
			a.pop(), i.set(e, 2);
		}
	};
	for (let e of t.keys()) o(e);
	let s = /* @__PURE__ */ new Map();
	for (let e of t.values()) for (let t of e.dependsOn ?? []) s.set(t, [...s.get(t) ?? [], e.id]);
	let c = /* @__PURE__ */ new Map(), l = (e) => {
		let n = c.get(e);
		if (n !== void 0) return n;
		let r = 1 + Math.max(-1, ...(t.get(e)?.dependsOn ?? []).map((e) => t.has(e) ? l(e) : -1));
		return c.set(e, r), r;
	};
	for (let e of t.keys()) l(e);
	let u = !0, d = 0, f = e.getSourceValue ?? ((e, t) => e[t]), p = {
		getDependents(e) {
			if (!u) return [];
			let t = /* @__PURE__ */ new Set(), n = (e) => {
				for (let r of s.get(e) ?? []) t.has(r) || (t.add(r), n(r));
			};
			return e.forEach(n), [...t].sort((e, t) => (c.get(e) ?? 0) - (c.get(t) ?? 0) || e.localeCompare(t));
		},
		computeRow(e, n) {
			let r = {}, i = (n) => {
				if (n in r) return r[n];
				let a = t.get(n);
				return a?.valueGetter ? (d += 1, r[n] = a.valueGetter({
					data: e,
					getValue: i
				}), r[n]) : f(e, n);
			};
			return [...n].sort((e, t) => (c.get(e) ?? 0) - (c.get(t) ?? 0)).forEach((e) => {
				if (!t.has(e)) throw new $("columnIds", `unknown column "${e}"`);
				i(e);
			}), r;
		},
		getValue(e, n) {
			return t.has(n) ? p.computeRow(e, [n])[n] : f(e, n);
		},
		setEnabled(e) {
			u = e;
		},
		isEnabled: () => u,
		getInvocationCount: () => d
	};
	return p;
}
// ../gemini-lote3/packages/core/dist/grid/expression-engine.js
var _t = Object.freeze({
	maxLength: 1e3,
	maxDepth: 32,
	maxSteps: 1e4
}), vt = Object.freeze({
	maxLength: 1e5,
	maxDepth: 256,
	maxSteps: 1e7
}), yt = {
	syntax: "#ERROR!",
	"unknown-field": "#NAME?",
	"forbidden-name": "#NAME?",
	"unknown-function": "#NAME?",
	"function-not-allowed": "#NAME?",
	arity: "#ERROR!",
	"max-length": "#ERROR!",
	"max-depth": "#ERROR!",
	"max-steps": "#STEPS!",
	cycle: "#CYCLE!",
	"div-zero": "#DIV/0!",
	type: "#VALUE!",
	num: "#NUM!",
	"read-error": "#ERROR!",
	"function-error": "#ERROR!"
}, bt = class {
	label;
	diagnostic;
	constructor(e) {
		this.diagnostic = Object.isFrozen(e) ? e : Object.freeze({ ...e }), this.label = yt[e.code], Object.freeze(this);
	}
	get code() {
		return this.diagnostic.code;
	}
	get message() {
		return this.diagnostic.message;
	}
	toString() {
		return this.label;
	}
}, K = (e) => e instanceof bt;
function xt(e) {
	switch (e.type) {
		case "unary": return [e.operand];
		case "binary":
		case "logical": return [e.left, e.right];
		case "call": return e.args;
		default: return [];
	}
}
var q = 255, J = /* @__PURE__ */ new Map([
	["IF", {
		min: 2,
		max: 3
	}],
	["IFERROR", {
		min: 2,
		max: 2
	}],
	["AND", {
		min: 1,
		max: q
	}],
	["OR", {
		min: 1,
		max: q
	}],
	["COALESCE", {
		min: 1,
		max: q
	}],
	["ISBLANK", {
		min: 1,
		max: 1
	}],
	["ISERROR", {
		min: 1,
		max: 1
	}],
	["ISNUMBER", {
		min: 1,
		max: 1
	}],
	["ISTEXT", {
		min: 1,
		max: 1
	}],
	["SUM", {
		min: 1,
		max: q
	}],
	["AVERAGE", {
		min: 1,
		max: q
	}],
	["MIN", {
		min: 1,
		max: q
	}],
	["MAX", {
		min: 1,
		max: q
	}],
	["ABS", {
		min: 1,
		max: 1
	}],
	["ROUND", {
		min: 1,
		max: 2
	}],
	["FLOOR", {
		min: 1,
		max: 1
	}],
	["CEILING", {
		min: 1,
		max: 1
	}],
	["MOD", {
		min: 2,
		max: 2
	}],
	["SQRT", {
		min: 1,
		max: 1
	}],
	["LEN", {
		min: 1,
		max: 1
	}],
	["UPPER", {
		min: 1,
		max: 1
	}],
	["LOWER", {
		min: 1,
		max: 1
	}],
	["TRIM", {
		min: 1,
		max: 1
	}],
	["LEFT", {
		min: 1,
		max: 2
	}],
	["RIGHT", {
		min: 1,
		max: 2
	}],
	["MID", {
		min: 3,
		max: 3
	}],
	["CONCAT", {
		min: 1,
		max: q
	}]
]);
Object.freeze([...J.keys()]);
var St = /* @__PURE__ */ new Set([
	"__proto__",
	"constructor",
	"prototype"
]);
function Ct(e) {
	for (let t of e.split(".")) {
		let e = t.normalize("NFKC").toLowerCase();
		if (St.has(e) || e.length > 4 && e.startsWith("__") && e.endsWith("__")) return !0;
	}
	return !1;
}
var Y = /^[A-Z][A-Z0-9_]{0,63}$/, wt = (e, t) => {
	if (e === void 0) return _t[t];
	let n = vt[t];
	if (!Number.isInteger(e) || e < 1 || e > n) throw new $(`expressionEngine.${t}`, `expected an integer from 1 to ${n}`);
	return e;
};
function Tt(e = {}) {
	let t = Object.freeze({
		maxLength: wt(e.maxLength, "maxLength"),
		maxDepth: wt(e.maxDepth, "maxDepth"),
		maxSteps: wt(e.maxSteps, "maxSteps")
	}), n = /* @__PURE__ */ new Map(), r = e.functions;
	if (r !== void 0) {
		if (typeof r != "object" || !r) throw new $("expressionEngine.functions", "expected an object");
		for (let e of Object.keys(r)) {
			let t = `expressionEngine.functions.${e}`;
			if (!Y.test(e) || Ct(e)) throw new $(t, "expected an upper-case ASCII name such as \"TAX\"");
			if (J.has(e)) throw new $(t, "cannot replace a built-in function");
			let i = Object.getOwnPropertyDescriptor(r, e), a = i && "value" in i ? i.value : void 0;
			if (!a || typeof a != "object" || typeof a.call != "function" || !Number.isInteger(a.minArgs) || !Number.isInteger(a.maxArgs) || a.minArgs < 0 || a.maxArgs < a.minArgs || a.maxArgs > q) throw new $(t, `expected { minArgs, maxArgs (at most ${q}), call }`);
			let { minArgs: o, maxArgs: s, call: c } = a;
			n.set(e, Object.freeze({
				minArgs: o,
				maxArgs: s,
				call: c
			}));
		}
	}
	let i;
	if (e.allowedFunctions === void 0) i = /* @__PURE__ */ new Set([...J.keys(), ...n.keys()]);
	else {
		if (!Array.isArray(e.allowedFunctions)) throw new $("expressionEngine.allowedFunctions", "expected an array of function names");
		i = /* @__PURE__ */ new Set(), e.allowedFunctions.forEach((e, t) => {
			let r = typeof e == "string" ? e.toUpperCase() : "";
			if (!J.has(r) && !n.has(r)) throw new $(`expressionEngine.allowedFunctions[${t}]`, `unknown function "${String(e).slice(0, 64)}"`);
			i.add(r);
		});
	}
	return {
		limits: t,
		allowed: i,
		custom: n
	};
}
var Et = class extends Error {
	diagnostic;
	constructor(e) {
		super(e.message), this.diagnostic = e;
	}
};
function X(e, t) {
	let n = 1, r = 0;
	for (let i = 0; i < t && i < e.length; i++) e.charCodeAt(i) === 10 && (n++, r = i + 1);
	return {
		line: n,
		column: t - r + 1
	};
}
function Z(e, t, n, r, i, a = {}) {
	return Object.freeze({
		code: t,
		message: n,
		start: r,
		end: Math.max(i, r),
		...X(e, r),
		...a
	});
}
var Dt = /\s+/uy, Ot = /\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/y, kt = /[\p{ID_Start}_][\p{ID_Continue}]*/uy, At = [
	"==",
	"!=",
	"<>",
	"<=",
	">=",
	"&&",
	"||",
	"+",
	"-",
	"*",
	"/",
	"^",
	"&",
	"=",
	"<",
	">",
	"(",
	")",
	",",
	".",
	"!"
], jt = (e, t) => {
	let n = e.codePointAt(t) ?? 0, r = String.fromCodePoint(n);
	return n < 32 || n === 127 || /\p{Cf}|\p{Zl}|\p{Zp}/u.test(r) ? `U+${n.toString(16).toUpperCase().padStart(4, "0")}` : `"${r}"`;
};
function Mt(e) {
	let t = [], n = 0, r = (t, n, r) => {
		throw new Et(Z(e, "syntax", t, n, r));
	}, i = (t) => {
		t.lastIndex = n;
		let r = t.exec(e);
		return r ? r[0] : void 0;
	};
	for (; n < e.length;) {
		let a = i(Dt);
		if (a) {
			n += a.length;
			continue;
		}
		let o = n, s = e[n], c = i(Ot);
		if (c) {
			n += c.length, t.push({
				type: "number",
				text: c,
				start: o,
				end: n
			});
			continue;
		}
		if (s === "\"" || s === "'") {
			let i = "";
			for (n++;;) {
				n >= e.length && r("Unterminated text literal", o, e.length);
				let t = e[n];
				if (t === s) {
					if (e[n + 1] === s) {
						i += s, n += 2;
						continue;
					}
					n++;
					break;
				}
				i += t, n++;
			}
			t.push({
				type: "string",
				text: i,
				start: o,
				end: n
			});
			continue;
		}
		if (s === "[") {
			let i = "";
			for (n++;;) {
				n >= e.length && r("Unterminated [field name]", o, e.length);
				let t = e[n];
				if (t === "]") {
					if (e[n + 1] === "]") {
						i += "]", n += 2;
						continue;
					}
					n++;
					break;
				}
				i += t, n++;
			}
			i.trim() || r("Empty [field name]", o, n), t.push({
				type: "quoted",
				text: i,
				start: o,
				end: n
			});
			continue;
		}
		let l = i(kt);
		if (l) {
			n += l.length, t.push({
				type: "ident",
				text: l,
				start: o,
				end: n
			});
			continue;
		}
		let u = At.find((t) => e.startsWith(t, n));
		if (u) {
			n += u.length, t.push({
				type: "op",
				text: u,
				start: o,
				end: n
			});
			continue;
		}
		let d = (e.codePointAt(n) ?? 0) > 65535 ? 2 : 1;
		r(`Unexpected character ${jt(e, n)}`, o, o + d);
	}
	return t.push({
		type: "eof",
		text: "",
		start: e.length,
		end: e.length
	}), t;
}
var Nt = /* @__PURE__ */ new Map([
	["=", "="],
	["==", "="],
	["<>", "<>"],
	["!=", "<>"],
	["<", "<"],
	[">", ">"],
	["<=", "<="],
	[">=", ">="]
]), Pt = (e, t) => e.type === "ident" && e.text.toUpperCase() === t, Ft = /* @__PURE__ */ new Set([
	"TRUE",
	"FALSE",
	"NULL",
	"AND",
	"OR",
	"NOT"
]);
function It(e) {
	let { text: t, engine: n } = e, r = n.limits.maxDepth, i = () => e.tokens[e.index], a = () => e.tokens[e.index++], o = (e, t) => e.type === "op" && e.text === t, s = (e, n, r, i, a) => {
		throw new Et(Z(t, e, n, r, i, a ? { limit: a } : {}));
	}, c = (e) => e.type === "eof" ? "end of expression" : `"${t.slice(e.start, e.end).slice(0, 40)}"`, l = (t) => {
		let n = 1;
		for (let r of xt(t)) n = Math.max(n, (e.depth.get(r) ?? 1) + 1);
		n > r && s("max-depth", `Expression is nested too deeply (maxDepth ${r}). Use SUM() or AND() for long lists.`, t.start, t.end, "maxDepth");
		let i = Object.freeze(t);
		return e.depth.set(i, n), i;
	}, u = (t) => {
		e.nesting++, e.nesting > r && s("max-depth", `Expression is nested too deeply (maxDepth ${r})`, t.start, t.end, "maxDepth");
	}, d = () => {
		e.nesting--;
	}, f = () => {
		let e = p();
		for (;;) {
			let t = i();
			if (!Pt(t, "OR") && !o(t, "||")) return e;
			a();
			let n = p();
			e = l({
				type: "logical",
				op: "OR",
				left: e,
				right: n,
				start: e.start,
				end: n.end
			});
		}
	}, p = () => {
		let e = m();
		for (;;) {
			let t = i();
			if (!Pt(t, "AND") && !o(t, "&&")) return e;
			a();
			let n = m();
			e = l({
				type: "logical",
				op: "AND",
				left: e,
				right: n,
				start: e.start,
				end: n.end
			});
		}
	}, m = () => {
		let e = i();
		if (!Pt(e, "NOT") && !o(e, "!")) return h();
		a(), u(e);
		let t = m();
		return d(), l({
			type: "unary",
			op: "NOT",
			operand: t,
			start: e.start,
			end: t.end
		});
	}, h = () => {
		let e = g(), t = i(), n = t.type === "op" ? Nt.get(t.text) : void 0;
		if (!n) return e;
		a();
		let r = g(), o = i();
		return o.type === "op" && Nt.has(o.text) && s("syntax", "Comparisons cannot be chained; combine them with AND", o.start, o.end), l({
			type: "binary",
			op: n,
			left: e,
			right: r,
			start: e.start,
			end: r.end
		});
	}, g = () => {
		let e = _();
		for (; o(i(), "&");) {
			a();
			let t = _();
			e = l({
				type: "binary",
				op: "&",
				left: e,
				right: t,
				start: e.start,
				end: t.end
			});
		}
		return e;
	}, _ = () => {
		let e = v();
		for (;;) {
			let t = i();
			if (!o(t, "+") && !o(t, "-")) return e;
			a();
			let n = v();
			e = l({
				type: "binary",
				op: t.text,
				left: e,
				right: n,
				start: e.start,
				end: n.end
			});
		}
	}, v = () => {
		let e = y();
		for (;;) {
			let t = i();
			if (!o(t, "*") && !o(t, "/")) return e;
			a();
			let n = y();
			e = l({
				type: "binary",
				op: t.text,
				left: e,
				right: n,
				start: e.start,
				end: n.end
			});
		}
	}, y = () => {
		let e = i();
		if (!o(e, "-") && !o(e, "+")) return b();
		a(), u(e);
		let t = y();
		return d(), l({
			type: "unary",
			op: e.text,
			operand: t,
			start: e.start,
			end: t.end
		});
	}, b = () => {
		let e = C();
		if (!o(i(), "^")) return e;
		let t = a();
		u(t);
		let n = y();
		return d(), l({
			type: "binary",
			op: "^",
			left: e,
			right: n,
			start: e.start,
			end: n.end
		});
	}, ee = (e, t, n) => {
		Ct(e) && s("forbidden-name", `"${e.slice(0, 40)}" is not allowed in expressions: it could reach JavaScript internals`, t, n);
	}, x = (t) => {
		let n = [t.text];
		ee(t.text, t.start, t.end);
		let r = t.end;
		for (; o(i(), ".");) {
			let e = a(), t = a();
			t.type !== "ident" && t.type !== "quoted" && s("syntax", "Expected a field name after \".\"", e.start, t.end), ee(t.text, t.start, t.end), n.push(t.text), r = t.end;
		}
		o(i(), "(") && s("syntax", "Only function names can be called", i().start, i().end);
		let c = n.join("."), u = e.fields.get(c.normalize("NFC"));
		if (u === void 0) {
			let n = [...e.fields.values()], i = n.length ? ` Available fields: ${n.slice(0, 12).join(", ")}${n.length > 12 ? ", …" : ""}.` : "";
			s("unknown-field", `Unknown field "${c.slice(0, 60)}". Identifiers can only name declared fields; quote names with spaces as [Unit price].${i}`, t.start, r);
		}
		return e.usedFields.add(u), l({
			type: "field",
			name: u,
			start: t.start,
			end: r
		});
	}, S = (t) => {
		ee(t.text, t.start, t.end);
		let r = /^[A-Za-z_][A-Za-z0-9_]*$/.test(t.text) ? t.text.toUpperCase() : "", p = J.get(r), m = n.custom.get(r);
		!p && !m && s("unknown-function", `Unknown function "${t.text.slice(0, 40)}"`, t.start, t.end), n.allowed.has(r) || s("function-not-allowed", `Function ${r} is not allowed by expressionEngine.allowedFunctions`, t.start, t.end);
		let h = a();
		u(h);
		let g = [];
		if (!o(i(), ")")) for (; g.length >= q && s("arity", `${r} accepts at most ${q} arguments`, t.start, i().end), g.push(f()), o(i(), ",");) a();
		let _ = a();
		o(_, ")") || s("syntax", `Expected "," or ")" but found ${c(_)}`, _.start, _.end), d();
		let v = p ? p.min : m.minArgs, y = p ? p.max : m.maxArgs;
		return (g.length < v || g.length > y) && s("arity", v === y ? `${r} expects ${v} argument${v === 1 ? "" : "s"}, got ${g.length}` : `${r} expects ${v} to ${y} arguments, got ${g.length}`, t.start, _.end), e.usedFunctions.add(r), l({
			type: "call",
			name: r,
			args: g,
			start: t.start,
			end: _.end
		});
	}, C = () => {
		let t = a();
		switch (t.type) {
			case "number": {
				let e = Number(t.text);
				return Number.isFinite(e) || s("num", "Number is out of range", t.start, t.end), l({
					type: "number",
					value: e,
					start: t.start,
					end: t.end
				});
			}
			case "string": return l({
				type: "string",
				value: t.text,
				start: t.start,
				end: t.end
			});
			case "quoted": return x(t);
			case "ident": {
				let e = t.text.toUpperCase();
				return o(i(), "(") ? S(t) : e === "TRUE" || e === "FALSE" ? l({
					type: "boolean",
					value: e === "TRUE",
					start: t.start,
					end: t.end
				}) : e === "NULL" ? l({
					type: "null",
					start: t.start,
					end: t.end
				}) : (Ft.has(e) && s("syntax", `Expected a value but found ${e}; quote a field with that name as [${t.text}]`, t.start, t.end), x(t));
			}
			case "op":
				if (t.text === "(") {
					u(t);
					let n = f(), r = a();
					o(r, ")") || s("syntax", `Expected ")" but found ${c(r)}`, r.start, r.end), d();
					let i = Object.freeze({
						...n,
						start: t.start,
						end: r.end
					});
					return e.depth.set(i, e.depth.get(n) ?? 1), i;
				}
				return s("syntax", `Expected a value but found ${c(t)}`, t.start, t.end);
			default: return s("syntax", "Expression is incomplete", t.start, t.end);
		}
	}, w = f(), T = i();
	return T.type !== "eof" && (o(T, "(") && s("syntax", "Only function names can be called", T.start, T.end), s("syntax", `Unexpected ${c(T)}`, T.start, T.end)), w;
}
var Q = class extends Error {}, Lt = (e, t) => Object.prototype.hasOwnProperty.call(e, t) ? e[t] : void 0;
function Rt(e, t) {
	if (Object.prototype.hasOwnProperty.call(e, t)) return Lt(e, t);
	let n = e;
	for (let e of t.split(".")) {
		if (typeof n != "object" || !n) return;
		n = Lt(n, e);
	}
	return n;
}
function zt(e, t) {
	let { text: n } = t, r = (e, t, r) => new bt(Z(n, e, t, r.start, r.end)), i = (e, t) => {
		if (K(e) || typeof e == "number") return e;
		if (e === null) return 0;
		if (typeof e == "boolean") return +!!e;
		let n = e.trim();
		return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(n) ? Number(n) : r("type", `Expected a number but got text "${e.slice(0, 20)}"`, t);
	}, a = (e) => e === null ? "" : typeof e == "boolean" ? e ? "TRUE" : "FALSE" : String(e), o = (e, t) => K(e) || typeof e == "boolean" ? e : e === null ? !1 : typeof e == "number" ? e !== 0 : r("type", "Expected TRUE or FALSE but got text", t), s = (e, t) => Number.isFinite(e) ? Object.is(e, -0) ? 0 : e : r("num", "Result is out of range", t), c = (e, t) => {
		if (e == null) return null;
		if (typeof e == "string" || typeof e == "boolean") return e;
		if (typeof e == "number") return Number.isNaN(e) ? null : s(e, t);
		if (typeof e == "bigint") return Number.isSafeInteger(Number(e)) ? Number(e) : r("num", "Integer is too large", t);
		if (e instanceof bt) return e;
		if (e instanceof Date) try {
			let t = Date.prototype.getTime.call(e);
			return Number.isNaN(t) ? null : t;
		} catch {
			return r("type", "Unsupported date value", t);
		}
		return r("type", "Field holds a value that expressions cannot use", t);
	}, l = (e, t, n, i) => {
		let a = t, o = n;
		if (a === null && o !== null && (a = typeof o == "string" ? "" : typeof o == "number" && 0), o === null && a !== null && (o = typeof a == "string" ? "" : typeof a == "number" && 0), typeof a == "boolean" && typeof o == "number" && (a = +!!a), typeof o == "boolean" && typeof a == "number" && (o = +!!o), typeof a != typeof o) return e === "=" ? !1 : e === "<>" || r("type", "Cannot order text against a number", i);
		let s = a, c = o;
		switch (e) {
			case "=": return s === c;
			case "<>": return s !== c;
			case "<": return s < c;
			case ">": return s > c;
			case "<=": return s <= c;
			default: return s >= c;
		}
	}, u = (e) => {
		if (t.steps++, t.steps > t.engine.limits.maxSteps) throw new Q();
		switch (e.type) {
			case "number":
			case "string":
			case "boolean": return e.value;
			case "null": return null;
			case "field": {
				let n;
				try {
					n = t.read(e.name);
				} catch (t) {
					if (t instanceof Q) throw t;
					return r("read-error", `Could not read field "${e.name.slice(0, 60)}"`, e);
				}
				return c(n, e);
			}
			case "unary": {
				let t = u(e.operand);
				if (e.op === "NOT") {
					let n = o(t, e.operand);
					return K(n) ? n : !n;
				}
				let n = i(t, e.operand);
				return K(n) ? n : s(e.op === "-" ? -n : n, e);
			}
			case "logical": {
				let t = o(u(e.left), e.left);
				return K(t) || (e.op === "AND" ? !t : t) ? t : o(u(e.right), e.right);
			}
			case "binary": {
				let t = u(e.left);
				if (K(t)) return t;
				let n = u(e.right);
				if (K(n)) return n;
				if (e.op === "&") return a(t) + a(n);
				if (Nt.has(e.op)) return l(e.op, t, n, e);
				let o = i(t, e.left);
				if (K(o)) return o;
				let c = i(n, e.right);
				if (K(c)) return c;
				switch (e.op) {
					case "+": return s(o + c, e);
					case "-": return s(o - c, e);
					case "*": return s(o * c, e);
					case "/": return c === 0 ? r("div-zero", "Division by zero", e) : s(o / c, e);
					default: return s(o ** c, e);
				}
			}
			case "call": return f(e);
		}
	}, d = (e, t) => {
		let n = [];
		for (let r of e.args) {
			let e = u(r);
			if (K(e)) return e;
			if (t && e === null) continue;
			let a = i(e, r);
			if (K(a)) return a;
			n.push(a);
		}
		return n;
	}, f = (e) => {
		let n = e.args, c = (e) => e < n.length ? u(n[e]) : null, l = (t) => i(c(t), n[t] ?? e), f = (e) => {
			let t = c(e);
			return K(t) ? t : a(t);
		}, p = (e, t) => {
			if (e >= n.length) return t;
			let r = l(e);
			return K(r) || Number.isInteger(r) ? r : Math.trunc(r);
		};
		switch (e.name) {
			case "IF": {
				let e = o(c(0), n[0]);
				return K(e) ? e : c(e ? 1 : 2);
			}
			case "IFERROR": {
				let e = c(0);
				return K(e) ? c(1) : e;
			}
			case "AND":
			case "OR": {
				let t = e.name === "AND";
				for (let e = 0; e < n.length; e++) {
					let r = o(c(e), n[e]);
					if (K(r) || (t ? !r : r)) return r;
				}
				return t;
			}
			case "COALESCE":
				for (let e = 0; e < n.length; e++) {
					let t = c(e);
					if (t !== null && t !== "") return t;
				}
				return null;
			case "ISBLANK": {
				let e = c(0);
				return K(e) ? e : e === null || e === "";
			}
			case "ISERROR": return K(c(0));
			case "ISNUMBER": {
				let e = c(0);
				return K(e) ? e : typeof e == "number";
			}
			case "ISTEXT": {
				let e = c(0);
				return K(e) ? e : typeof e == "string";
			}
			case "SUM":
			case "AVERAGE":
			case "MIN":
			case "MAX": {
				let t = d(e, !0);
				return K(t) ? t : e.name === "SUM" ? s(t.reduce((e, t) => e + t, 0), e) : t.length ? e.name === "AVERAGE" ? s(t.reduce((e, t) => e + t, 0) / t.length, e) : e.name === "MIN" ? Math.min(...t) : Math.max(...t) : e.name === "AVERAGE" ? r("div-zero", "AVERAGE of no numbers", e) : null;
			}
			case "ABS":
			case "FLOOR":
			case "CEILING":
			case "SQRT": {
				let t = l(0);
				return K(t) ? t : e.name === "ABS" ? Math.abs(t) : e.name === "FLOOR" ? s(Math.floor(t), e) : e.name === "CEILING" ? s(Math.ceil(t), e) : t < 0 ? r("num", "SQRT of a negative number", e) : Math.sqrt(t);
			}
			case "ROUND": {
				let t = l(0);
				if (K(t)) return t;
				let n = p(1, 0);
				if (K(n)) return n;
				if (n < -15 || n > 15) return r("num", "ROUND digits must be between -15 and 15", e);
				let i = 10 ** n, a = Math.abs(t) * i, o = Math.round(a * (1 + 2 ** -52)) / i;
				return s(Math.sign(t) * o, e);
			}
			case "MOD": {
				let t = l(0);
				if (K(t)) return t;
				let n = l(1);
				return K(n) ? n : n === 0 ? r("div-zero", "MOD by zero", e) : s(t - n * Math.floor(t / n), e);
			}
			case "LEN": {
				let e = f(0);
				return K(e) ? e : [...e].length;
			}
			case "UPPER":
			case "LOWER":
			case "TRIM": {
				let t = f(0);
				return K(t) ? t : e.name === "UPPER" ? t.toUpperCase() : e.name === "LOWER" ? t.toLowerCase() : t.trim().replace(/\s+/gu, " ");
			}
			case "LEFT":
			case "RIGHT": {
				let t = f(0);
				if (K(t)) return t;
				let n = p(1, 1);
				if (K(n)) return n;
				if (n < 0) return r("type", `${e.name} count cannot be negative`, e);
				let i = [...t];
				return e.name === "LEFT" ? i.slice(0, n).join("") : i.slice(Math.max(0, i.length - n)).join("");
			}
			case "MID": {
				let t = f(0);
				if (K(t)) return t;
				let n = p(1, 1);
				if (K(n)) return n;
				let i = p(2, 0);
				return K(i) ? i : n < 1 || i < 0 ? r("type", "MID needs a start of 1 or more and a count of 0 or more", e) : [...t].slice(n - 1, n - 1 + i).join("");
			}
			case "CONCAT": {
				let e = "";
				for (let t = 0; t < n.length; t++) {
					let n = f(t);
					if (K(n)) return n;
					e += n;
				}
				return e;
			}
			default: {
				let i = t.engine.custom.get(e.name);
				if (!i) return r("unknown-function", `Unknown function ${e.name}`, e);
				let a = [];
				for (let e = 0; e < n.length; e++) {
					let t = c(e);
					if (K(t)) return t;
					a.push(t);
				}
				let o;
				try {
					o = i.call(Object.freeze(a));
				} catch (t) {
					if (t instanceof Q) throw t;
					return r("function-error", `Function ${e.name} failed`, e);
				}
				return o instanceof bt ? o : o === null || typeof o == "string" || typeof o == "boolean" || typeof o == "number" ? typeof o == "number" ? s(o, e) : o : r("function-error", `Function ${e.name} returned an unsupported value`, e);
			}
		}
	};
	try {
		return u(e);
	} catch (r) {
		if (!(r instanceof Q)) throw r;
		return new bt(Z(n, "max-steps", `Evaluation stopped after maxSteps (${t.engine.limits.maxSteps}) steps`, e.start, e.end, { limit: "maxSteps" }));
	}
}
function Bt(e, t, n) {
	if (typeof e != "string") return {
		ok: !1,
		error: Z("", "syntax", "Expression must be text", 0, 0)
	};
	let r = n.limits.maxLength;
	if (e.length > r) return {
		ok: !1,
		error: Z(e, "max-length", `Expression is ${e.length} characters long; maxLength is ${r}`, r, e.length, { limit: "maxLength" })
	};
	let i = /* @__PURE__ */ new Map();
	for (let e of t) typeof e == "string" && e && !Ct(e) && i.set(e.normalize("NFC"), e);
	try {
		let t = Mt(e);
		if (t.length === 1) return {
			ok: !1,
			error: Z(e, "syntax", "Expression is empty", 0, e.length)
		};
		let r = {
			text: e,
			tokens: t,
			index: 0,
			nesting: 0,
			engine: n,
			fields: i,
			usedFields: /* @__PURE__ */ new Set(),
			usedFunctions: /* @__PURE__ */ new Set(),
			depth: /* @__PURE__ */ new WeakMap()
		}, a = It(r), o = Object.freeze([...r.usedFields]), s = Object.freeze([...r.usedFunctions]);
		return {
			ok: !0,
			expression: Object.freeze({
				source: e,
				ast: a,
				fields: o,
				functions: s,
				evaluate(t, r) {
					let i = r ?? Rt;
					return zt(a, {
						text: e,
						engine: n,
						read: (e) => i(t, e),
						steps: 0
					});
				}
			})
		};
	} catch (e) {
		if (e instanceof Et) return {
			ok: !1,
			error: e.diagnostic
		};
		throw e;
	}
}
function Vt(e) {
	let t = Tt(e.expressionEngine), n = /* @__PURE__ */ new Set();
	e.columns.forEach((e, t) => {
		if (!e || typeof e.id != "string" || !e.id) throw new $(`columns[${t}].id`, "expected a column id");
		if (n.has(e.id)) throw new $(`columns[${t}].id`, `duplicate "${e.id}"`);
		if (typeof e.expression != "string") throw new $(`columns[${t}].expression`, "expected a string");
		n.add(e.id);
	});
	let r = e.fields.filter((e) => !n.has(e)), i = [...r, ...n], a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Set(), c = /* @__PURE__ */ new Map(), l = (t, n) => {
		let r = `${n.code}\u0000${t}`;
		s.has(r) || (s.add(r), e.onExpressionError?.(Object.freeze({
			columnId: t,
			expression: c.get(t) ?? "",
			error: n
		})));
	};
	for (let n of e.columns) {
		c.set(n.id, n.expression);
		let e = Bt(n.expression, i, t);
		e.ok ? a.set(n.id, e.expression) : o.set(n.id, Object.freeze({
			...e.error,
			columnId: n.id
		}));
	}
	let u = (e) => (a.get(e)?.fields ?? []).filter((e) => a.has(e)), d = /* @__PURE__ */ new Map();
	for (let e of a.keys()) {
		if (d.has(e)) continue;
		let t = [{
			id: e,
			next: 0
		}];
		for (d.set(e, 1); t.length;) {
			let e = t[t.length - 1], n = u(e.id);
			if (e.next >= n.length) {
				d.set(e.id, 2), t.pop();
				continue;
			}
			let r = n[e.next++];
			if (d.get(r) === 1) {
				let e = t.map((e) => e.id), n = [...e.slice(e.indexOf(r)), r];
				for (let e = 0; e < n.length - 1; e++) {
					let t = n[e], r = n[e + 1];
					if (o.has(t)) continue;
					let i = a.get(t), s = Ht(i.ast, r) ?? i.ast;
					o.set(t, Z(i.source, "cycle", `Circular reference: ${n.join(" -> ")}`, s.start, s.end, { columnId: t }));
				}
			} else d.has(r) || (d.set(r, 1), t.push({
				id: r,
				next: 0
			}));
		}
	}
	for (let [e, t] of o) l(e, t);
	let f = /* @__PURE__ */ new Map();
	for (let [e, t] of o) f.set(e, new bt(t));
	let p = e.getFieldValue ?? ((e, t) => Rt(e, t)), m = gt({
		sourceColumnIds: r,
		getSourceValue: p,
		columns: e.columns.map((e) => {
			let t = f.get(e.id);
			if (t) return {
				id: e.id,
				dependsOn: [],
				valueGetter: () => t
			};
			let n = a.get(e.id);
			return {
				id: e.id,
				dependsOn: n.fields,
				valueGetter: ({ data: t, getValue: r }) => {
					let i = n.evaluate(t, (e, t) => r(t));
					if (!K(i) || i.diagnostic.columnId !== void 0) return i;
					let a = new bt({
						...i.diagnostic,
						columnId: e.id
					});
					return a.code === "max-steps" && l(e.id, a.diagnostic), a;
				}
			};
		})
	});
	return Object.freeze({
		getValue: (e, t) => n.has(t) ? m.getValue(e, t) : p(e, t),
		computeRow: (e, t) => m.computeRow(e, t),
		getDependents: (e) => m.getDependents(e),
		getError: (e) => o.get(e),
		getErrors: () => Object.freeze([...o].map(([e, t]) => Object.freeze({
			columnId: e,
			expression: c.get(e) ?? "",
			error: t
		}))),
		getExpression: (e) => a.get(e),
		isExpressionColumn: (e) => n.has(e)
	});
}
function Ht(e, t) {
	let n = [e];
	for (; n.length;) {
		let e = n.pop();
		if (e.type === "field" && e.name === t) return e;
		let r = xt(e);
		for (let e = r.length - 1; e >= 0; e--) n.push(r[e]);
	}
}
var Ut = class extends Error {
	name = "PersistedStateError";
}, Wt = [
	"columns",
	"query",
	"selection",
	"viewport",
	"expandedGroups"
];
function Gt(e, t = {}) {
	let n = new Set(t.include ?? Wt), r = { version: t.version ?? 2 };
	for (let t of n) {
		let n = e[t];
		n !== void 0 && (r[t] = n);
	}
	return r;
}
function Kt(e, t = {}) {
	let n = t.currentVersion ?? 2, r = e;
	if (typeof e == "string") try {
		r = JSON.parse(e);
	} catch {
		throw new Ut("Invalid JSON: the state was not imported");
	}
	if (!r || typeof r != "object" || Array.isArray(r)) throw new Ut("State must be an object");
	let i = { ...r }, a = i.version;
	if (typeof a != "number" || !Number.isInteger(a) || a < 1) throw new Ut("State has no valid version");
	if (a > n) throw new Ut(`State version ${a} is newer than the supported version ${n}`);
	let o = [], s = [];
	for (let e = a; e < n; e++) {
		let n = t.stateMigrations?.[e];
		if (!n) throw new Ut(`Missing migration from version ${e}`);
		i = {
			...n(i),
			version: e + 1
		}, s.push(e);
	}
	let c = new Set(t.include ?? Wt), l = { version: n };
	for (let e of c) i[e] !== void 0 && (l[e] = i[e]);
	let u = t.knownColumnIds;
	if (u && Array.isArray(l.columns) && (l.columns = l.columns.filter((e) => u.has(e.id) ? !0 : (o.push(`Dropped unknown column "${e.id}"`), !1))), u && l.query && typeof l.query == "object") {
		let e = l.query;
		e.sort && (l.query = {
			...e,
			sort: e.sort.filter((e) => u.has(e.columnId) ? !0 : (o.push(`Dropped sort on unknown column "${e.columnId}"`), !1))
		});
	}
	let d = l.selection, f = d && t.loadedRowIds ? d.ids.filter((e) => !t.loadedRowIds?.has(e)) : [];
	return s.length && o.push(`Migrated saved state from version ${a} to ${n}`), {
		state: l,
		warnings: o,
		migratedFrom: s,
		deferredSelection: f,
		announcement: `View loaded: ${d?.ids.length ?? 0} selected row(s)`
	};
}
// ../gemini-lote3/packages/core/dist/grid/capabilities.js
var qt = class extends Error {
	capability;
	name = "CapabilityMissingError";
	constructor(e) {
		super(`The "${e}" capability is unavailable. Install the WarGrid ${e} plugin.`), this.capability = e;
	}
};
function Jt() {
	let e = [
		"core",
		"row-model",
		"lifecycle",
		"export"
	], t = /* @__PURE__ */ new Map();
	return {
		list: () => Object.freeze([...e, ...t.keys()]),
		has: (n) => e.includes(n) || t.has(n),
		provide(e) {
			let n = e.capability, r = t.get(n);
			r || (r = /* @__PURE__ */ new Set(), t.set(n, r));
			let i = { ...e };
			return r.add(i), () => {
				r.delete(i), !r.size && t.get(n) === r && t.delete(n);
			};
		},
		undo() {
			let e = t.get("history"), n = e && [...e].at(-1);
			if (n?.capability !== "history") throw new qt("history");
			n.undo();
		},
		clear: () => t.clear()
	};
}
// ../gemini-lote3/packages/core/dist/grid/placeholder.js
function Yt(e, t, n, r) {
	let i;
	if (r) try {
		let n = r({
			index: e,
			loadState: t
		});
		typeof n == "string" && (i = n);
	} catch {
		i = void 0;
	}
	return i ??= t === "error" ? "Failed to load" : n === "text" ? "Loading…" : "", {
		index: e,
		loadState: t,
		style: n,
		text: i,
		label: t === "error" ? "Error loading row" : "Loading",
		className: t === "error" ? "war-row--error" : "war-row--loading",
		selectable: !1,
		editable: !1
	};
}
// ../gemini-lote3/packages/core/dist/grid/command-log.js
function Xt(e, t) {
	let n = [], r = typeof e == "object" ? e.redact : void 0, i = !1, a = 0, o = typeof e == "object" ? e.maxBatches ?? 1e3 : 1e3, s = () => {
		n.length > o && n.splice(0, n.length - o);
	};
	return {
		get enabled() {
			return !!e && !i;
		},
		commit(o) {
			if (i || !e || !o.length) return;
			let c = [];
			for (let e of o) try {
				let t = r ? r(structuredClone(e)) : e;
				t && c.push(JSON.parse(JSON.stringify(t)));
			} catch (e) {
				t(e);
			}
			c.length && (n.push({
				schemaVersion: 1,
				sequence: ++a,
				commands: c
			}), s());
		},
		replay(e) {
			let t = i;
			i = !0;
			try {
				e();
			} finally {
				i = t;
			}
		},
		setLimit(e) {
			o = e, s();
		},
		read: () => structuredClone(n),
		clear() {
			n.length = 0;
		}
	};
}
// ../gemini-lote3/packages/core/dist/grid/data-source.js
var Zt = class {
	kind = "client";
	current;
	constructor(e) {
		this.current = [...e];
	}
	getRows() {
		return {
			rows: this.current,
			totalCount: this.current.length
		};
	}
	withTransaction(e, t) {
		let n = this.current;
		if (e.remove) {
			let r = new Set(e.remove);
			n = n.filter((e, n) => !r.has(String(t(e, n))));
		}
		if (e.update) {
			let r = new Map(e.update.map((e) => [String(t(e, 0)), e]));
			n = n.map((e, n) => r.get(String(t(e, n))) ?? e);
		}
		return e.add && (n = [...n, ...e.add]), n;
	}
	replaceRows(e) {
		this.current = [...e];
	}
};
function Qt(e) {
	return typeof e == "object" && !!e && typeof e.then == "function";
}
var $t = (e) => typeof e == "object" && !!e && !Array.isArray(e);
function en(e, t, n, r) {
	if (!$t(e)) return n("query", "expected an object");
	if (e.version !== 1) return n("query.version", `unsupported version ${JSON.stringify(e.version) ?? "undefined"}, expected 1`);
	let i = (e, r) => typeof e != "string" || !e ? n(r, "expected a non-empty string") : t(e) ? e : n(r, `unknown column "${e}"`), a = e.sort ?? [];
	if (!Array.isArray(a)) return n("query.sort", "expected an array");
	if (r !== void 0 && a.length > r) return n("query.sort", `expected at most ${r} sort keys, got ${a.length}`);
	let o = /* @__PURE__ */ new Set(), s = a.map((e, t) => {
		let r = `query.sort[${t}]`;
		if (!$t(e)) return n(r, "expected an object");
		let a = i(e.columnId, `${r}.columnId`);
		if (o.has(a)) return n(`${r}.columnId`, `duplicate sort column "${a}"`);
		if (o.add(a), e.direction !== "asc" && e.direction !== "desc") return n(`${r}.direction`, "expected \"asc\" or \"desc\"");
		let s = e.nulls, c;
		if (s === "first" || s === "last") c = s;
		else if (s !== void 0) return n(`${r}.nulls`, "expected \"first\" or \"last\"");
		return {
			columnId: a,
			direction: e.direction,
			...c && { nulls: c }
		};
	}), c;
	if (e.filter !== void 0) {
		if (!$t(e.filter)) return n("query.filter", "expected an object");
		let t = i(e.filter.columnId, "query.filter.columnId");
		if (typeof e.filter.text != "string") return n("query.filter.text", "expected a string");
		c = {
			columnId: t,
			text: e.filter.text
		};
	}
	let l;
	e.groupBy !== void 0 && (l = i(e.groupBy, "query.groupBy"));
	let u;
	if (e.page !== void 0) {
		if (!$t(e.page)) return n("query.page", "expected an object");
		let { index: t, size: r } = e.page;
		if (typeof t != "number" || !Number.isSafeInteger(t) || t < 0) return n("query.page.index", "expected a non-negative safe integer");
		if (typeof r != "number" || !Number.isSafeInteger(r) || r <= 0) return n("query.page.size", "expected a positive safe integer");
		u = {
			index: t,
			size: r
		};
	}
	return {
		version: 1,
		sort: s,
		...c && { filter: c },
		...l !== void 0 && { groupBy: l },
		...u && { page: u }
	};
}
function tn(e, t, n) {
	if (!$t(t)) return n("query", "expected an object");
	if (t.version !== void 0 && t.version !== 1) return n("query.version", `unsupported version ${JSON.stringify(t.version)}, expected 1`);
	let r = { ...e };
	for (let e of [
		"sort",
		"filter",
		"groupBy",
		"page"
	]) {
		if (!(e in t)) continue;
		let n = t[e];
		n == null ? e === "sort" ? r.sort = [] : delete r[e] : r[e] = n;
	}
	return r;
}
function nn(e, t) {
	return {
		version: 1,
		sort: e.map(({ columnId: e, direction: t, nulls: n }) => ({
			columnId: e,
			direction: t,
			...n && { nulls: n }
		})),
		...t.filterText && { filter: {
			columnId: t.filterText.columnId,
			text: t.filterText.text
		} },
		...t.groupColumn !== void 0 && { groupBy: t.groupColumn },
		...t.pageSize !== void 0 && { page: {
			index: t.pageIndex ?? 0,
			size: t.pageSize
		} }
	};
}
function rn(e) {
	return {
		...e.filter && { filterText: { ...e.filter } },
		...e.groupBy !== void 0 && { groupColumn: e.groupBy },
		...e.page && {
			pageIndex: e.page.index,
			pageSize: e.page.size
		}
	};
}
// ../gemini-lote3/packages/core/dist/grid/plugin.js
var an = class extends Error {
	name = "PluginError";
}, on = class extends an {
	path;
	name = "PluginCycleError";
	constructor(e) {
		super(`Plugin dependency cycle: ${e.join(" -> ")}`), this.path = e;
	}
}, sn = class extends an {
	name = "PluginDependencyError";
}, cn = class extends an {
	name = "PluginConflictError";
};
function ln(e) {
	let t = (e) => {
		throw new an(`Invalid plugin: ${e}`);
	};
	if (typeof e != "object" || !e) return t("expected an object");
	let n = e;
	if (typeof n.id != "string" || !n.id.trim()) return t("id must be a non-empty string");
	if (typeof n.version != "string" || !n.version.trim()) return t(`"${n.id}" needs a non-empty version string`);
	if (n.dependsOn !== void 0 && (!Array.isArray(n.dependsOn) || n.dependsOn.some((e) => typeof e != "string"))) return t(`"${n.id}".dependsOn must be an array of strings`);
	if (n.provides !== void 0 && !Array.isArray(n.provides)) return t(`"${n.id}".provides must be an array`);
	if (n.keybindings !== void 0) {
		if (!Array.isArray(n.keybindings)) return t(`"${n.id}".keybindings must be an array`);
		for (let e of n.keybindings) {
			let r = e;
			if (typeof r?.key != "string" || !r.key.trim() || typeof r.description != "string") return t(`"${n.id}".keybindings need a key and a description`);
		}
	}
	for (let e of ["setup", "teardown"]) if (n[e] !== void 0 && typeof n[e] != "function") return t(`"${n.id}".${e} must be a function`);
}
var un = (e) => e.replace(/\s+/g, "").toLowerCase();
function dn(e, t) {
	let n = /* @__PURE__ */ new Map();
	function r(e) {
		let t = /* @__PURE__ */ new Map();
		for (let r of e) {
			ln(r);
			let e = n.get(r.id)?.plugin ?? t.get(r.id);
			if (e) throw new cn(e.version === r.version ? `Plugin "${r.id}" is already registered.` : `Plugin "${r.id}" is registered as version ${e.version}; cannot register version ${r.version}.`);
			t.set(r.id, r);
		}
		let r = /* @__PURE__ */ new Map();
		for (let { plugin: e } of n.values()) for (let t of e.keybindings ?? []) r.set(un(t.key), e.id);
		for (let e of t.values()) for (let t of e.keybindings ?? []) {
			let n = un(t.key), i = r.get(n);
			if (i !== void 0) throw new cn(`Shortcut "${t.key}" of plugin "${e.id}" conflicts with plugin "${i}".`);
			r.set(n, e.id);
		}
		for (let e of t.values()) {
			let r = (e.dependsOn ?? []).filter((e) => !t.has(e) && !n.has(e));
			if (r.length) throw new sn(`Plugin "${e.id}" requires missing plugin(s): ${r.join(", ")}.`);
		}
		let i = [], a = /* @__PURE__ */ new Map(), o = (e, n) => {
			let r = a.get(e);
			if (r === 2) return;
			if (r === 1) throw new on([...n.slice(n.indexOf(e)), e]);
			a.set(e, 1);
			let s = t.get(e);
			if (s) {
				for (let r of s.dependsOn ?? []) t.has(r) && o(r, [...n, e]);
				a.set(e, 2), i.push(s);
			}
		};
		for (let e of t.keys()) o(e, []);
		return i;
	}
	function i(t) {
		let r = new AbortController(), i = [], a = (e) => (i.push(e), e), o = {
			plugin: t,
			context: Object.freeze({
				pluginId: t.id,
				signal: r.signal,
				getState: () => e().getState(),
				hasCapability: (t) => e().hasCapability(t),
				on: (t, n, r) => a(e().on(t, n, r)),
				subscribe: (t, n, r) => a(e().subscribe(t, n, r)),
				provideCapability: (t) => a(e().provideCapability(t)),
				onCleanup: (e) => (a(e), () => {
					let t = i.indexOf(e);
					t >= 0 && i.splice(t, 1);
				})
			}),
			controller: r,
			cleanups: i
		};
		return n.set(t.id, o), o;
	}
	function a(e) {
		e.controller.abort();
		for (let n of e.cleanups.splice(0).reverse()) try {
			n();
		} catch (e) {
			t.report(e);
		}
	}
	async function o(e) {
		let { plugin: r } = e;
		try {
			await r.setup?.(e.context);
		} catch (t) {
			throw n.get(r.id) === e && n.delete(r.id), a(e), t;
		}
		n.get(r.id) === e && t.registered({
			id: r.id,
			version: r.version
		});
	}
	async function s(e) {
		try {
			await e.plugin.teardown?.(e.context);
		} catch (e) {
			t.report(e);
		} finally {
			a(e);
		}
	}
	return {
		add(e) {
			let [t] = r([e]);
			return o(i(t ?? e));
		},
		addAll(e) {
			for (let n of r(e)) o(i(n)).catch(t.report);
		},
		async remove(e) {
			let r = n.get(e);
			if (!r) throw new an(`Plugin "${e}" is not registered.`);
			let i = [...n.values()].filter((t) => t.plugin.dependsOn?.includes(e)).map((e) => e.plugin.id);
			if (i.length) throw new sn(`Cannot unregister "${e}": required by ${i.join(", ")}.`);
			n.delete(e), await s(r), t.unregistered({ id: e });
		},
		list() {
			return [...n.values()].map(({ plugin: e }) => Object.freeze({
				id: e.id,
				version: e.version,
				dependsOn: Object.freeze([...e.dependsOn ?? []]),
				provides: Object.freeze([...e.provides ?? []])
			}));
		},
		disposeAll() {
			let e = [...n.values()].reverse();
			n.clear();
			for (let t of e) s(t);
		}
	};
}
var fn = 25;
function pn(e, t = (e) => e === "asc" ? "last" : "first") {
	let n = e.page?.size ?? fn;
	return {
		v: 1,
		sort: e.sort.map(({ columnId: e, direction: n, nulls: r }) => ({
			columnId: e,
			direction: n,
			nulls: r ?? t(n)
		})),
		filter: e.filter ? {
			columnId: e.filter.columnId,
			text: e.filter.text
		} : null,
		...e.groupBy !== void 0 && { group: e.groupBy },
		page: {
			mode: "offset",
			offset: (e.page?.index ?? 0) * n,
			limit: n
		}
	};
}
function mn(e) {
	if (typeof e == "object" && e && !Object.isFrozen(e)) {
		Object.freeze(e);
		for (let t of Object.values(e)) mn(t);
	}
	return e;
}
var hn = (e) => typeof e == "object" && !!e && !Array.isArray(e);
function gn(e, t) {
	if (!hn(e)) return t("ast", "expected an object");
	if (e.v !== 1) return t("ast.v", `unsupported version ${JSON.stringify(e.v) ?? "undefined"}, expected 1`);
	if (!Array.isArray(e.sort)) return t("ast.sort", "expected an array");
	let n = {
		version: 1,
		sort: e.sort
	};
	e.filter !== null && e.filter !== void 0 && (n.filter = e.filter), e.group !== null && e.group !== void 0 && (n.groupBy = e.group);
	let r = e.page;
	if (r != null) {
		if (!hn(r)) return t("ast.page", "expected an object");
		if (r.mode !== "offset") return t("ast.page.mode", "expected \"offset\"");
		let { offset: e, limit: i } = r;
		if (typeof i != "number" || !Number.isSafeInteger(i) || i <= 0) return t("ast.page.limit", "expected a positive safe integer");
		if (typeof e != "number" || !Number.isSafeInteger(e) || e < 0 || e % i !== 0) return t("ast.page.offset", "expected a non-negative multiple of limit");
		n.page = {
			index: e / i,
			size: i
		};
	}
	return n;
}
// ../gemini-lote3/packages/core/dist/grid/create-grid.js
var _n = class extends Error {
	name = "GridDisposedError";
	constructor() {
		super("This grid instance has been disposed.");
	}
}, $ = class extends Error {
	path;
	name = "GridConfigError";
	constructor(e, t) {
		super(`${e}: ${t}`), this.path = e;
	}
}, vn = Array.isArray;
function yn(e) {
	let t = e.environment ?? H(), n = t.claimInstanceId(e.instanceId);
	try {
		let r = bn(e.columnStore && !e.remoteSource ? {
			...e,
			rowModel: "remote",
			remoteSource: E(e.columnStore)
		} : e, {
			id: n,
			environment: t
		});
		r.onDispose(() => t.releaseInstanceId(n));
		let i = de(r, r);
		if (r.onDispose(() => i.dispose()), Object.assign(r, { registerFeature(e) {
			if (r.isDisposed()) throw new _n();
			return i.register([e]);
		} }), e.features !== void 0) {
			if (!Array.isArray(e.features)) throw new $("features", "expected an array");
			i.register(e.features);
		}
		return r;
	} catch (e) {
		throw t.releaseInstanceId(n), e;
	}
}
function bn(i, a) {
	if (!vn(i.rows)) throw new $("rows", "expected an array");
	if (!vn(i.columns)) throw new $("columns", "expected an array");
	let s = i.development ?? v(), c = (e) => s ? Object.freeze(e) : e, l = c([...i.rows]), h = /* @__PURE__ */ new WeakMap(), _ = /* @__PURE__ */ new Map(), b = i.onWarning ?? ((e) => console.warn(e));
	if (i.suppressFieldDotNotation !== void 0 && typeof i.suppressFieldDotNotation != "boolean") throw new $("suppressFieldDotNotation", "expected a boolean");
	let T = i.suppressFieldDotNotation === !0, E = [
		"asc",
		"desc",
		null
	], D = (e, t) => {
		let n = Array.isArray(e) && e.length > 0 && e.every((e) => e === "asc" || e === "desc" || e === null);
		return !n && s && b(`${t}: expected a non-empty array of "asc", "desc" or null; using the default cycle`), n;
	}, ne = i.sortingOrder !== void 0 && D(i.sortingOrder, "sortingOrder") ? i.sortingOrder : E, re = /* @__PURE__ */ new Map(), O = /* @__PURE__ */ new Map(), k = (e) => re.get(e) ?? ne, A = c(i.columns.map((e, t) => {
		let n = `columns[${t}]`;
		if (typeof e?.id != "string" || !e.id.trim()) throw new $(`${n}.id`, "expected a non-empty string");
		if (_.has(e.id)) throw new $(`${n}.id`, `duplicate column id "${e.id}"`);
		if (e.valueGetter !== void 0 && typeof e.valueGetter != "function") throw new $(`${n}.valueGetter`, "expected a function");
		if (e.expression !== void 0) {
			if (typeof e.expression != "string") throw new $(`${n}.expression`, "expected a string");
			if (e.valueGetter !== void 0 || e.field !== void 0) throw new $(`${n}.expression`, "cannot be combined with field or valueGetter");
		}
		let r = e.field;
		if (r !== void 0) {
			if (typeof r != "string" || !r.trim()) throw new $(`${n}.field`, "expected a non-empty string");
			let e = nt(r, T);
			if (e) throw new $(`${n}.field`, e);
			let t = T ? r : r.split(".")[0] ?? r;
			if (l.length && !l.some((e) => t in e)) {
				let e = new $(`${n}.field`, `unknown field "${r}"`);
				if (i.strict) throw e;
				s && b(e.message);
			}
		}
		if (e.sortable !== void 0 && typeof e.sortable != "boolean") throw new $(`${n}.sortable`, "expected a boolean");
		e.sortingOrder !== void 0 && re.set(e.id, D(e.sortingOrder, `${n}.sortingOrder`) ? e.sortingOrder : ne);
		let a = c({ ...e });
		return _.set(a.id, a), a;
	})), j = A.flatMap((e) => e.expression === void 0 ? [] : [{
		id: e.id,
		expression: e.expression
	}]), M = j.length ? Vt({
		columns: j,
		fields: A.filter((e) => e.utility === void 0).map((e) => e.id),
		...i.expressionEngine && { expressionEngine: i.expressionEngine },
		getFieldValue: (e, t) => Le(e, t),
		onExpressionError: i.onExpressionError ?? ((e) => {
			s && b(`columns.${e.columnId}.expression: ${e.error.message} (${e.error.line}:${e.error.column})`);
		})
	}) : void 0, P = Object.freeze([]), ie = (e) => {
		let t = /* @__PURE__ */ new Set();
		for (let n of e) {
			let e = _.get(n);
			!e || e.groupable === !1 ? b(`WarGrid: cannot group by column "${n}" because it is unknown or not groupable`) : t.has(n) ? b(`WarGrid: duplicate grouping column "${n}" ignored`) : t.add(n);
		}
		return t.size ? Object.freeze([...t]) : P;
	}, ae = ie(i.grouping?.groupBy ?? []), oe = Object.freeze({
		showChildCount: i.grouping?.showChildCount ?? !0,
		indentPerLevel: i.grouping?.indentPerLevel ?? 16,
		defaultExpanded: i.grouping?.defaultExpanded ?? !1,
		aggregateOnlyVisibleLevels: i.grouping?.aggregateOnlyVisibleLevels ?? !1,
		...i.grouping?.panel && { panel: Object.freeze({ ...i.grouping.panel }) }
	}), F = i.onSubscriptionError ?? ((e) => console.error(e)), I = ze(i.onEventError ?? F), L = qe((e) => I.emit(`lifecycle:${e}`, { phase: e }), () => new _n()), z = Jt(), B = ye({
		enabled: i.devMode === !0,
		onViolation: (e) => I.emit("diagnostics:invariantViolation", e)
	});
	L.onDispose(() => B.dispose());
	let V = Xt(i.commandLog ?? !1, F), de = (e) => {
		if (!Number.isSafeInteger(e) || e < 1) throw new $("commandLog.maxBatches", "expected a positive safe integer");
	};
	if (typeof i.commandLog == "object" && i.commandLog.maxBatches !== void 0 && de(i.commandLog.maxBatches), i.rowModel !== void 0 && i.rowModel !== "local" && i.rowModel !== "remote") throw new $("rowModel", "expected \"local\" or \"remote\"");
	if (i.rowModel === "remote" && typeof i.remoteSource?.fetchWindow != "function") throw new $("remoteSource", "expected an object with a fetchWindow function");
	if (i.maxVirtualHeightStrategy !== void 0 && i.maxVirtualHeightStrategy !== "scale" && i.maxVirtualHeightStrategy !== "clamp") throw new $("maxVirtualHeightStrategy", "expected \"scale\" or \"clamp\"");
	if (i.placeholderStyle !== void 0 && i.placeholderStyle !== "skeleton" && i.placeholderStyle !== "text" && i.placeholderStyle !== "none") throw new $("placeholderStyle", "expected \"skeleton\", \"text\" or \"none\"");
	if (i.placeholderRenderer !== void 0 && typeof i.placeholderRenderer != "function") throw new $("placeholderRenderer", "expected a function");
	if (i.blockSize !== void 0 && (!Number.isSafeInteger(i.blockSize) || i.blockSize < 1)) throw new $("blockSize", "expected a positive safe integer");
	if (i.infiniteGrowthRows !== void 0 && (!Number.isSafeInteger(i.infiniteGrowthRows) || i.infiniteGrowthRows < 0)) throw new $("infiniteGrowthRows", "expected a non-negative safe integer");
	if (i.maxCachedBlocks !== void 0) {
		if (!Number.isSafeInteger(i.maxCachedBlocks) || i.maxCachedBlocks < 1) throw new $("maxCachedBlocks", "expected a positive safe integer");
		if (i.blockSize === void 0) throw new $("maxCachedBlocks", "requires blockSize");
	}
	if (i.evictionPolicy !== void 0 && i.evictionPolicy !== "lru" && i.evictionPolicy !== "distance") throw new $("evictionPolicy", "expected \"lru\" or \"distance\"");
	if (i.cancelOutOfRangeRequests !== void 0 && typeof i.cancelOutOfRangeRequests != "boolean") throw new $("cancelOutOfRangeRequests", "expected a boolean");
	if (i.prefetchBlocks !== void 0) {
		if (!Number.isSafeInteger(i.prefetchBlocks) || i.prefetchBlocks < 0) throw new $("prefetchBlocks", "expected a non-negative safe integer");
		if (i.prefetchBlocks > 0 && i.blockSize === void 0) throw new $("prefetchBlocks", "requires blockSize");
	}
	if (i.prefetchDirectionAware !== void 0 && typeof i.prefetchDirectionAware != "boolean") throw new $("prefetchDirectionAware", "expected a boolean");
	if (i.onPrefetchIssued !== void 0 && typeof i.onPrefetchIssued != "function") throw new $("onPrefetchIssued", "expected a function");
	if (i.retry !== void 0) {
		let e = i.retry;
		if (e.maxAttempts !== void 0 && (!Number.isSafeInteger(e.maxAttempts) || e.maxAttempts < 0)) throw new $("retry.maxAttempts", "expected a non-negative safe integer");
		for (let [t, n] of [["retry.baseDelayMs", e.baseDelayMs], ["retry.maxDelayMs", e.maxDelayMs]]) if (n !== void 0 && (!Number.isFinite(n) || n < 0)) throw new $(t, "expected a non-negative number");
		if (e.jitter !== void 0 && typeof e.jitter != "boolean") throw new $("retry.jitter", "expected a boolean");
		if (e.isRetryable !== void 0 && typeof e.isRetryable != "function") throw new $("retry.isRetryable", "expected a function");
	}
	if (i.onRequestRetry !== void 0 && typeof i.onRequestRetry != "function") throw new $("onRequestRetry", "expected a function");
	if (i.protectBlock !== void 0 && typeof i.protectBlock != "function") throw new $("protectBlock", "expected a function");
	if (i.maxSortKeys !== void 0 && (!Number.isSafeInteger(i.maxSortKeys) || i.maxSortKeys < 1)) throw new $("maxSortKeys", "expected a positive safe integer");
	if (i.defaultNullsOrder !== void 0 && i.defaultNullsOrder !== "first" && i.defaultNullsOrder !== "last" && i.defaultNullsOrder !== "backend-default") throw new $("defaultNullsOrder", "expected \"first\", \"last\" or \"backend-default\"");
	let pe = (e) => {
		let t = e ?? i.refreshDisplay ?? "staleWhileRevalidate";
		if (t !== "staleWhileRevalidate" && t !== "placeholders") throw new $("refreshDisplay", "expected \"staleWhileRevalidate\" or \"placeholders\"");
		return t;
	};
	pe(void 0);
	let me = i.maxSortKeys ?? 3;
	for (let [e, t] of [["defaultColDef.sortable", i.defaultColDef?.sortable]]) if (t !== void 0 && typeof t != "boolean") throw new $(e, "expected a boolean");
	let ge = i.defaultNullsOrder === "first" || i.defaultNullsOrder === "last" ? i.defaultNullsOrder : void 0, _e = (e) => ge ?? (e === "asc" ? "last" : "first"), ve = i.rowModel === "remote" ? i.remoteSource : void 0, be = i.createExportWorker, xe = i.rowModel === "remote" && i.remoteSource ? st(i.remoteSource, {
		evicted: (e) => I.emit("blockEvicted", e),
		cancelled: (e) => I.emit("requestCancelled", e),
		cancelOutOfRange: i.cancelOutOfRangeRequests ?? !0,
		...i.retry !== void 0 && { retry: i.retry },
		...i.onBlockFailed !== void 0 && { blockFailed: (e) => {
			try {
				i.onBlockFailed?.(e);
			} catch (e) {
				F(e);
			}
		} },
		...i.onRequestRetry !== void 0 && { retried: (e) => {
			try {
				i.onRequestRetry?.(e);
			} catch (e) {
				F(e);
			}
		} },
		...i.prefetchBlocks !== void 0 && { prefetchBlocks: i.prefetchBlocks },
		...i.prefetchDirectionAware !== void 0 && { prefetchDirectionAware: i.prefetchDirectionAware },
		...i.onPrefetchIssued !== void 0 && { prefetchIssued: (e) => {
			try {
				i.onPrefetchIssued?.(e);
			} catch (e) {
				F(e);
			}
		} },
		...i.getRowId !== void 0 && { getId: (e, t) => {
			let n = i.getRowId?.(e, t);
			return typeof n == "string" || typeof n == "number" || typeof n == "bigint" || typeof n == "boolean" ? String(n) : void 0;
		} },
		...i.maxCachedBlocks !== void 0 && { maxCachedBlocks: i.maxCachedBlocks },
		...i.evictionPolicy !== void 0 && { evictionPolicy: i.evictionPolicy },
		...i.protectBlock !== void 0 && { protectBlock: i.protectBlock },
		loaded: (e) => {
			I.emit("remoteWindowLoaded", e), queueMicrotask(Te);
		},
		failed: (e) => {
			I.emit("remoteWindowFailed", e), queueMicrotask(Te);
		},
		countChanged: (e) => I.emit("totalCountChanged", e),
		ended: (e) => I.emit("endOfDataReached", e),
		...i.blockSize !== void 0 && { blockSize: i.blockSize },
		warn: (e) => {
			s && b(e);
		}
	}) : void 0, H = () => {
		if (!xe) throw new $("rowModel", "the remote row model is not enabled");
		return xe;
	}, Se = [
		"visible",
		"all",
		"purge"
	], Ce, we;
	function Te() {
		if (!we || !xe || xe.loading()) return;
		let e = we;
		we = void 0, I.emit("remoteRefreshed", { ...e });
	}
	function Ee() {
		let e = Ce;
		Ce = void 0;
		let t = L.phase();
		e && xe && t !== "disposing" && t !== "disposed" && (we = {
			...e,
			calls: e.calls + (we?.calls ?? 0)
		}, xe.refresh(e.mode, e.display), queueMicrotask(Te));
	}
	let De = i.getRowId, Oe = !1, Me = (e) => {
		h.set(e, He(e, De, {
			strictId: s,
			...i.onDuplicateRowId && { onDuplicate: (e) => {
				s && b(`Duplicate row id "${e.id}" at index ${e.index} was ignored. The first occurrence at index ${e.firstIndex} wins.`);
				try {
					i.onDuplicateRowId?.(e);
				} catch (e) {
					F(e);
				}
			} }
		})), s && !De && !Oe && e.length && (Oe = !0, b("WarGrid is using source indexes for row identity. Supply getRowId for stable IDs."));
	};
	Me(l);
	function Ne(e) {
		if (e.pageSize !== void 0 && (!Number.isSafeInteger(e.pageSize) || e.pageSize <= 0)) throw new $("pipeline.pageSize", "expected a positive safe integer");
		if (e.pageIndex !== void 0 && (!Number.isSafeInteger(e.pageIndex) || e.pageIndex < 0)) throw new $("pipeline.pageIndex", "expected a non-negative safe integer");
		if (V.enabled && (e.filter || e.groupBy)) throw new $("pipeline", "command logging requires declarative filterText and groupColumn");
		if (e.filterText && !_.has(e.filterText.columnId)) throw new $("pipeline.filterText", "expected an existing column");
		if (e.groupColumn !== void 0 && !_.has(e.groupColumn)) throw new $("pipeline.groupColumn", "expected an existing column");
		return c({
			...e,
			...e.filterText && { filterText: c({ ...e.filterText }) }
		});
	}
	let U = Re({
		version: 0,
		columns: A,
		rows: l,
		scroll: c({
			top: 0,
			left: 0
		}),
		query: c({
			sort: c([]),
			pipeline: Ne(i.pipeline ?? {}),
			...ae.length && { groupBy: ae }
		}),
		selection: c({ rowIds: c([]) })
	}, c, F, i.batching ?? "microtask", (e, t) => {
		V.commit(t), I.emit("batch:committed", e);
	}), W = () => {
		let e = U.read();
		if (!e || L.phase() === "disposing" || L.phase() === "disposed") throw new _n();
		return e;
	}, Pe = typeof i.valueCache == "object" && i.valueCache.expireOn || "rowChange";
	if (Pe === "manual" && !i.getRowId) throw new $("valueCache.expireOn", "'manual' requires getRowId");
	let Fe = w(Pe, i.getRowId && ((e) => i.getRowId(e, 0))), Le = (e, t) => {
		let n = W(), r = _.get(t);
		if (!r) throw new $("columnId", `unknown column "${t}"`);
		if (r.expression !== void 0 && M) return M.getValue(e, r.id);
		if (r.valueGetter) {
			let t = r.valueGetter, a = () => B.isEnabled() ? B.checkGetter(r.id, e, () => t(e)) : t(e);
			return r.cacheValue ?? !!i.valueCache ? Fe.read(e, r.id, n.rows, a) : a();
		}
		return r.field === void 0 ? void 0 : rt(e, r.field, T);
	}, Be = 0, Ve = Ke(Le, (e) => {
		Be++, U.afterBatch(() => I.emit("rowModel:recomputed", { stages: e }));
	}, c, ge, i.manualSorting === !0), Ue = !1, Ge = i.locale, G = () => {
		let { rows: e, query: t } = W();
		if (!B.isEnabled()) return Ve.read(e, t.sort, t.pipeline);
		let n = Be, r = B.start(), i = Ve.read(e, t.sort, t.pipeline);
		return Be !== n && B.record("rowModel", r), i;
	}, Je = t(Le), Ye = () => W().query.groupBy ?? P, Xe = () => {
		let e = Ye();
		return Je.read(e.length ? G().sort : [], e);
	};
	function Ze(e = "visible") {
		let t = W();
		if (e === "visible") return G().visible;
		if (e === "filtered") return G().sort;
		let n = t.rows;
		if (e === "all") return We(n, t.query.sort, Le, ge);
		let r = new Set(t.selection.rowIds);
		return We([...h.get(n)?.values() ?? []].filter(({ id: e }) => r.has(e)).map(({ data: e }) => e), t.query.sort, Le, ge);
	}
	function Qe(e, t, n) {
		let r = Ze(t.scope);
		return t.scope === "selected" && r.length === 0 && (I.emit("export:warning", { code: "empty-selection" }), n("empty-selection")), Ie(e, {
			grid: Q,
			rows: r,
			gridLocale: Ge,
			getRowId: (e, t) => De?.(e, t),
			onError: (e, t) => I.emit("exportError", {
				columnId: e,
				error: t
			}),
			onDuplicate: (e) => {
				I.emit("export:duplicate-columns", { columnIds: e }), n("duplicate-columns");
			}
		}, t, n);
	}
	function et(e, t = () => void 0) {
		W(), e.format === "json" || e.sanitizeFormulas !== !1 && e.formulaGuard !== "off" || Ue || (Ue = !0, console.warn("WarGrid spreadsheet formula sanitization is disabled."));
		let n = Ze(e.scope);
		if (e.format === "xlsx") return {
			kind: "xlsx",
			file: f(Q, e, (e, t) => I.emit("exportError", {
				columnId: e,
				error: t
			}), (e, n) => {
				I.emit("export:xlsx-warning", {
					code: e,
					...n !== void 0 && { columnId: n }
				}), t(e, n);
			}, n),
			rowCount: n.length
		};
		let r = (e, t) => I.emit("exportError", {
			columnId: e,
			error: t
		}), i = e.format === "json" ? ee(Q, e, r, (e) => {
			I.emit("export:non-finite", { columnId: e }), t("non-finite", e);
		}, n) : p(Q, n, e, r, (e) => {
			I.emit("export:duplicate-columns", { columnIds: e }), t("duplicate-columns");
		}, (e) => t(e), Ge);
		return e.format === "csv" && e.scope === "selected" && n.length === 0 && (I.emit("export:warning", { code: "empty-selection" }), t("empty-selection")), {
			kind: "text",
			file: i,
			format: e.format === "json" ? "json" : "csv",
			rowCount: n.length
		};
	}
	function tt(e, t) {
		let n = oe.defaultExpanded, i = n === !0 || typeof n == "number" && e.length <= n;
		return t.find((t) => r(t.path, e))?.expanded ?? i;
	}
	function it(e, t) {
		W();
		let n = Object.freeze([...e]), i = [];
		U.change((e) => {
			let a = e.query.groupBy ?? P, s = Ve.read(e.rows, e.query.sort, e.query.pipeline).sort, l = Je.read(s, a);
			if (!o(l, n)) return e;
			let u = [...e.query.groupExpansion ?? []], d = t ? n.map((e, t) => Object.freeze(n.slice(0, t + 1))) : [n];
			for (let e of d) {
				if (tt(e, u) === t) continue;
				let n = Object.freeze({
					path: e,
					expanded: t
				});
				i.push(n), u = [...u.filter((t) => !r(t.path, e)), n];
			}
			return i.length ? {
				...e,
				query: c({
					...e.query,
					groupExpansion: Object.freeze(u)
				})
			} : e;
		}, () => {
			for (let e of i) I.emit("groupExpandedChanged", e);
			i = [];
		});
	}
	function at() {
		let t = W(), n = G(), r = h.get(t.rows)?.values() ?? [], i = /* @__PURE__ */ new Map();
		for (let e of r) {
			let t = i.get(e.data);
			t ? t.push(e) : i.set(e.data, [e]);
		}
		let a = /* @__PURE__ */ new Map(), o = t.query.pipeline, s = (o.pageIndex ?? 0) * (o.pageSize ?? 0), l = n.flatten.slice(0, s + n.visible.length).map((e) => {
			let t = a.get(e) ?? 0;
			return a.set(e, t + 1), i.get(e)?.[t]?.id ?? "";
		}).slice(s), u = new Set(t.selection.rowIds), d = n.visible.map((n, r) => {
			let i = l[r] ?? "";
			return c({
				id: i,
				selected: u.has(i),
				cells: c(t.columns.map((t) => {
					let r = Le(n, t.id);
					return e(t.valueFormatter ? t.valueFormatter(r, n) : r);
				}))
			});
		});
		return c({
			version: t.version,
			columns: c(t.columns.map(({ id: e, width: t, renderMode: n }) => c({
				id: e,
				...t === void 0 ? {} : { width: t },
				...n && { renderMode: n }
			}))),
			rows: c(d),
			scroll: c({ ...t.scroll }),
			...t.focusedCell && { focusedCell: c({ ...t.focusedCell }) }
		});
	}
	function ut(e) {
		switch (e.type) {
			case "sort":
				Q.setSort(e.sort);
				break;
			case "select":
				Q.setSelection(e.rowIds);
				break;
			case "focus":
				Q.focusCell(e.rowId, e.columnId);
				break;
			case "filter": {
				let t = { ...W().query.pipeline };
				delete t.filter, delete t.filterText, Q.setPipeline({
					...t,
					...e.text && { filterText: {
						columnId: e.columnId,
						text: e.text
					} }
				});
				break;
			}
			case "scroll": {
				let { top: t, left: n } = e;
				if (!Number.isFinite(t) || !Number.isFinite(n)) throw new $("scroll", "expected finite offsets");
				U.change((e) => e.scroll.top === t && e.scroll.left === n ? e : {
					...e,
					scroll: c({
						top: t,
						left: n
					})
				}, void 0, V.enabled ? {
					type: "scroll",
					top: t,
					left: n
				} : void 0);
				break;
			}
		}
	}
	let dt = d(at, ut, i.onRendererError ?? F), mt, gt, _t = 0, vt = {
		loading: !1,
		error: void 0,
		hasMore: !1,
		totalCount: void 0
	};
	function yt(e) {
		let t = mt;
		if (!t) return;
		gt?.abort();
		let n = new AbortController();
		gt = n;
		let r = ++_t, i = W(), a = i.query.pipeline.filterText, o = {
			requestId: r,
			signal: n.signal,
			startRow: e ? i.rows.length : 0,
			sort: i.query.sort,
			...t.pageSize !== void 0 && { pageSize: t.pageSize },
			...a && { filterText: a }
		}, s = () => r !== _t || n.signal.aborted;
		vt = {
			...vt,
			loading: !0,
			error: void 0
		}, I.emit("data:loading", { requestId: r });
		let c = (e) => {
			s() || (gt = void 0, vt = {
				...vt,
				loading: !1,
				error: e
			}, I.emit("data:error", {
				requestId: r,
				error: e
			}));
		}, l = (n) => {
			if (!s()) try {
				if (!vn(n?.rows)) throw TypeError("A data source must return an object with a rows array.");
				let i = e ? [...W().rows, ...n.rows] : n.rows, a = n.totalCount, o = a === void 0 ? t.pageSize !== void 0 && n.rows.length >= t.pageSize : n.rows.length > 0 && i.length < a;
				Q.setRows(i), gt = void 0, vt = {
					loading: !1,
					error: void 0,
					hasMore: o,
					totalCount: a
				}, U.afterBatch(() => I.emit("data:loaded", {
					requestId: r,
					rowCount: i.length,
					totalCount: a,
					hasMore: o
				}));
			} catch (e) {
				c(e);
			}
		}, u;
		try {
			u = t.getRows(o);
		} catch (e) {
			c(e);
			return;
		}
		Qt(u) ? u.then(l, c) : l(u);
	}
	let bt = (e, t) => {
		throw new $(e, t);
	}, K = (e) => {
		let t = en(e, (e) => _.has(e), bt, me);
		JSON.stringify(Q.getQuery()) !== JSON.stringify(t) && U.batch(() => {
			Q.setSort(t.sort), Q.setPipeline(rn(t)), U.afterBatch(() => I.emit("query:changed", { query: t }));
		});
	}, xt = !1, q = !1, J = (e) => {
		let t = q;
		q = !0;
		try {
			return e();
		} finally {
			q = t;
		}
	}, St, Ct = [], Y = ct({ mode: i.selection?.mode }), wt = () => [...h.get(W().rows)?.values() ?? []].map((e) => e.id), Tt = (e) => {
		let t = xt;
		xt = !0;
		try {
			e();
		} finally {
			xt = t;
		}
	}, Et = () => {
		let e = Y.getSelection(), t = e.inclusive ? e.ids : wt().filter((t) => !e.except.includes(t));
		Tt(() => Ft(t, !0));
	};
	Y.on((e) => {
		I.emit("selection:changed", e), xt || Et();
	});
	let X = i.history ? lt(i.history) : void 0, Z = i.validation ? ft(i.validation) : void 0, Dt = (e, t) => {
		X && !q && X.record(e, t);
	}, Ot = ht({
		getRowIds: () => {
			let e = /* @__PURE__ */ new Map();
			for (let t of h.get(W().rows)?.values() ?? []) e.has(t.data) || e.set(t.data, t.id);
			return G().visible.map((t) => e.get(t) ?? "");
		},
		rowHeight: i.viewport?.rowHeight ?? 32,
		prefersReducedMotion: () => typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches
	});
	Ot.on((e) => I.emit("viewport:changed", e));
	let kt = pt({
		errorPolicy: i.errorPolicy,
		onError: (e) => I.emit("grid:error", e),
		checkInvariants: () => {
			let e = W();
			if (!vn(e.rows) || !vn(e.columns)) throw Error("Grid state invariant violated");
		},
		onQuarantine: () => void Q.focusGrid()
	}), At = (e) => {
		let t = (t) => (n) => {
			let r, i;
			if (kt.run(e.id, t, () => {
				try {
					i = B.attribute(e.id, () => e[t]?.(n));
				} catch (e) {
					throw r = { error: e }, e;
				}
				typeof i?.then == "function" && (i = Promise.resolve(i).catch((n) => {
					throw kt.run(e.id, t, () => {
						throw n;
					}), n;
				}));
			}), r) throw r.error;
			return i;
		};
		return {
			...e,
			...e.setup && { setup: t("setup") },
			...e.teardown && { teardown: t("teardown") }
		};
	}, jt = dn(() => Q, {
		registered: (e) => I.emit("plugin:registered", e),
		unregistered: (e) => I.emit("plugin:unregistered", e),
		report: F
	}), Mt = !1, Nt, Pt = (e) => {
		let t = k(e), n = W().query.sort, r = n.length === 1 ? n[0] : void 0, i = r?.columnId === e ? r.direction : null, a = O.get(e), o = ((a !== void 0 && t[a] === i ? a : t.indexOf(i)) + 1) % t.length;
		return {
			step: t[o] ?? null,
			position: o
		};
	};
	function Ft(e, t) {
		W();
		let n = c([...new Set(e)]), r = [];
		U.change((e) => {
			let t = e.selection.rowIds;
			return n.length === t.length && n.every((e, n) => e === t[n]) ? e : (r = t, {
				...e,
				selection: c({ rowIds: n })
			});
		}, () => {
			I.emit("selectionChanged", { rowIds: n }), Dt("selection", {
				previous: r,
				next: n
			}), !t && !xt && Tt(() => Y.batch(() => {
				Y.clear(), Y.selectRows(n);
			}));
		}, V.enabled ? {
			type: "selection",
			rowIds: n
		} : void 0);
	}
	let It = se({
		rows: () => [...h.get(W().rows)?.values() ?? []].map((e) => ({
			id: e.id,
			row: e.data
		})),
		selection: () => W().selection.rowIds,
		setRows: (e) => {
			Q.setRows(e), mt instanceof Zt && mt.replaceRows(e);
		},
		setSelection: (e) => {
			let t = h.get(W().rows);
			Ft(e.filter((e) => t?.has(e)), !1);
		},
		batch: (e) => Q.batch(e),
		record: (e) => X && !q ? X.record("import:commit", e) : !1,
		isRemote: () => xe !== void 0 || mt !== void 0 && !(mt instanceof Zt),
		onBatchChange: i.onBatchChange,
		emit: (e) => I.emit("importCommitted", e)
	});
	X?.register("import:commit", {
		undo: () => J(() => It.undo()),
		redo: () => J(() => It.redo())
	});
	let Q = {
		...te({
			getColumns: () => Q.getColumns(),
			getVisibleRows: () => Q.getVisibleRows(),
			getCellValue: (e, t) => Q.getCellValue(e, t)
		}, i),
		version: C,
		getInstanceId: () => a.id,
		registerFeature() {
			throw new $("features", "not available during creation");
		},
		subscribeSlice(e, t) {
			return W(), U.subscribe((t) => xn(t, e), t, { equalityFn: fe }, W());
		},
		setInputTarget(e) {
			W(), Lt.setInputTarget(e);
		},
		getInputTarget: () => Lt.getInputTarget(),
		setDevMode(e) {
			let t = W();
			B.setEnabled(e), e && B.snapshotRows(t.rows, Rt);
		},
		getDiagnostics() {
			return W(), B.getReport();
		},
		getStageTimings() {
			return W(), B.getStageTimings();
		},
		reportTabStops(e) {
			W(), B.checkTabStops(e);
		},
		reportRenderFrame(e) {
			W(), B.recordFrame(e);
		},
		getCapabilities() {
			return W(), z.list();
		},
		hasCapability(e) {
			return W(), z.has(e);
		},
		provideCapability(e) {
			return W(), z.provide(e);
		},
		undo() {
			W(), z.undo();
		},
		redo() {
			if (W(), !X) throw new qt("history");
			X.redo();
		},
		canUndo: () => (W(), X?.canUndo() ?? !1),
		canRedo: () => (W(), X?.canRedo() ?? !1),
		historyCheckpoint() {
			W(), X?.historyCheckpoint();
		},
		registerHistoryHandler(e, t) {
			if (W(), !X) throw new qt("history");
			X.register(e, {
				...t,
				undo: (e) => J(() => t.undo(e)),
				redo: (e) => J(() => t.redo(e))
			});
		},
		recordHistory(e, t) {
			return W(), X && !q ? X.record(e, t) : !1;
		},
		handleHistoryKeydown(e) {
			return W(), X?.handleKeydown(e) ?? !1;
		},
		selectRows(e) {
			W(), Y.selectRows(e);
		},
		deselectRows(e) {
			W(), Y.deselectRows(e);
		},
		selectAll() {
			W(), Y.selectAll();
		},
		clearSelection() {
			W(), Y.clear();
		},
		getSelection() {
			return W(), Y.getSelection();
		},
		getSelectedCount() {
			return W(), Y.getCount(wt().length);
		},
		previewImport: (e, t) => (W(), It.preview(e, t)),
		commitImport: (e, t) => (W(), It.commit(e, t)),
		importStream(e, t = {}) {
			W();
			let n = t.mode ?? "append", r = t.columns ?? W().columns.filter((e) => e.utility === void 0).map((e) => ({
				id: e.id,
				field: e.field ?? e.id,
				...e.header !== void 0 && { header: e.header }
			}));
			return import("./warui-streaming-import.mjs").then((i) => i.streamImport(e, {
				columns: r,
				createWorker: be,
				commit: (e, r) => {
					W(), It.commit(e, {
						mode: n === "replace" && !r.first ? "append" : n,
						...t.keyField !== void 0 && { keyField: t.keyField }
					});
				}
			}, {
				...t,
				onProgress: (e) => {
					t.onProgress?.(e), I.emit("importProgress", e);
				}
			}));
		},
		notifyFileDrop(e) {
			W();
			let t = !1;
			return I.emit("fileDrop", {
				file: e,
				get defaultPrevented() {
					return t;
				},
				preventDefault() {
					t = !0;
				}
			}), t;
		},
		undoImport: () => (W(), It.undo()),
		inferColumnTypes(e, t) {
			W();
			let n = y(e, t);
			return I.emit("typesInferred", {
				...n,
				source: "grid"
			}), n;
		},
		reportDroppedFeatures(e, t, n) {
			W();
			let r = ce(e, t, {
				...n,
				failOnDrop: !1
			});
			if (I.emit("featuresDropped", {
				...r,
				source: "grid"
			}), n?.failOnDrop && r.total) throw new R(r);
			return r;
		},
		getExportState(e) {
			return W(), le(Q, e);
		},
		exportOnServer(e) {
			return W(), ue(le(Q, e), e, {
				start: (e) => I.emit("serverExportStart", e),
				end: (e) => I.emit("serverExportEnd", e)
			});
		},
		getImportUndoState: () => (W(), It.undoState()),
		validate() {
			if (W(), !Z) return Promise.reject(new qt("validation"));
			let e = [...h.get(W().rows)?.values() ?? []].map((e) => ({
				id: e.id,
				row: e.data
			}));
			return Z.validate(e);
		},
		validateCell(e, t, n) {
			if (W(), !Z) return Promise.reject(new qt("validation"));
			let r = h.get(W().rows)?.get(e);
			if (!r) throw new $("validateCell", `unknown row "${e}"`);
			return Z.validateCell(e, t, n, r.data);
		},
		getValidationErrors() {
			return W(), Z?.getValidationErrors() ?? [];
		},
		getQuarantinedPlugins() {
			return W(), kt.getQuarantinedPlugins();
		},
		reenablePlugin(e) {
			return W(), kt.reenablePlugin(e);
		},
		getViewport() {
			W();
			let e = Ot.getViewport();
			return e.anchorRowId === void 0 && St ? St : e;
		},
		scrollToRow(e, t) {
			return W(), St = void 0, Ot.scrollToRow(e, t);
		},
		scrollToColumn(e) {
			if (W(), !_.has(e)) throw new $("scrollToColumn", `unknown column "${e}"`);
			Ot.scrollToColumn(e);
		},
		attachScrollContainer(e) {
			W(), Ot.attach(e);
		},
		notifyScroll() {
			W(), St = void 0, Ot.notifyScroll();
		},
		exportState(e) {
			let t = W(), n = Y.getSelection(), r = Q.getViewport();
			return Gt({
				columns: t.columns.map((e) => ({
					id: e.id,
					...e.width !== void 0 && { width: e.width },
					...e.hidden !== void 0 && { hidden: e.hidden }
				})),
				query: { sort: t.query.sort.map(({ columnId: e, direction: t }) => ({
					columnId: e,
					direction: t
				})) },
				selection: {
					inclusive: n.inclusive,
					ids: n.inclusive ? n.ids : n.except
				},
				viewport: {
					anchorRowId: r.anchorRowId,
					offset: r.offset
				},
				expandedGroups: (t.query.groupExpansion ?? []).filter((e) => e.expanded).map((e) => JSON.stringify(e.path))
			}, e);
		},
		importState(e, t) {
			let n = W(), r = new Set(wt()), a = Kt(e, {
				...t,
				stateMigrations: i.stateMigrations,
				knownColumnIds: new Set(n.columns.map((e) => e.id)),
				loadedRowIds: r
			}), o = a.state;
			return Q.batch(() => {
				let e = o.columns;
				e && U.change((t) => {
					let n = new Map(e.map((e, t) => [e.id, {
						column: e,
						position: t
					}])), r = t.columns.map((e) => {
						let t = n.get(e.id);
						if (!t) return e;
						let { width: r, hidden: i } = t.column;
						return c({
							...e,
							...r !== void 0 && { width: r },
							...i !== void 0 && { hidden: i }
						});
					}).sort((e, t) => (n.get(e.id)?.position ?? 1e400) - (n.get(t.id)?.position ?? 1e400));
					return {
						...t,
						columns: c(r)
					};
				}), o.query?.sort && Q.setSort(o.query.sort);
				let t = o.selection;
				if (t) {
					let e = t.ids.filter((e) => r.has(e));
					Ct = t.inclusive ? t.ids.filter((e) => !r.has(e)) : [], Y.batch(() => {
						Y.clear(), t.inclusive ? Y.selectRows(e) : (Y.selectAll(), Y.deselectRows(e));
					}), Et();
				}
				for (let e of o.expandedGroups ?? []) try {
					Q.expandGroup(JSON.parse(e));
				} catch {}
				o.viewport && (St = {
					anchorRowId: o.viewport.anchorRowId,
					offset: o.viewport.offset,
					columnAnchorId: void 0
				}, Ot.restore(St));
			}), I.emit("state:imported", {
				warnings: a.warnings,
				migratedFrom: a.migratedFrom,
				announcement: a.announcement
			}), a;
		},
		getVisibleRows: () => G().visible,
		print: (e) => N({
			grid: Q,
			getRows: Ze,
			...Ge !== void 0 && { gridLocale: Ge },
			emitBefore: (e) => I.emit("beforePrint", e),
			emitAfter: (e) => I.emit("afterPrint", e)
		}, e),
		getExportRowCount: (e) => Ze(e).length,
		exportData: ((e) => {
			let t = et(e);
			return t.kind === "xlsx" ? (e.download !== !1 && m(t.file), t.file) : (e.download !== !1 && u(t.file, t.format), t.file);
		}),
		runExport: (e) => (W(), e.stream === !0 ? import("./warui-streaming-export.mjs").then((t) => t.runStreamingExport({
			grid: Q,
			events: I,
			gridLocale: Ge,
			getRows: (e) => Ze(e),
			remoteSource: ve,
			createWorker: be,
			onError: (e, t) => I.emit("exportError", {
				columnId: e,
				error: t
			}),
			onDuplicate: (e) => I.emit("export:duplicate-columns", { columnIds: e })
		}, e)) : x({ events: I }, {
			format: e.format,
			options: { ...e },
			totalRows: (e) => Ze(e.scope).length,
			produce: (e, t) => {
				let n = Ae(e.format);
				if (!n) throw RangeError(`Unknown export format "${e.format}". Registered formats: ${ke().map(({ id: e }) => e).join(", ")}.`);
				if (!je(n)) return Qe(n, e, t);
				if (e.format === "jsonl") {
					let n = Ze(e.scope);
					return {
						...S(Q, n, e, (e, t) => I.emit("exportError", {
							columnId: e,
							error: t
						}), (e) => {
							I.emit("export:non-finite", { columnId: e }), t("non-finite", e);
						}),
						rowCount: n.length
					};
				}
				let r = et({
					...e,
					download: !1
				}, t);
				return r.kind === "xlsx" ? {
					bytes: r.file.bytes,
					fileName: r.file.fileName,
					rowCount: r.rowCount
				} : {
					text: r.file.text,
					fileName: r.file.fileName,
					rowCount: r.rowCount
				};
			}
		})),
		getRowCount: () => G().filter.length,
		getRowModel: G,
		getGroupBy: Ye,
		setGroupBy(e) {
			W();
			let t = ie(e);
			U.change((e) => {
				let n = e.query.groupBy ?? P;
				return n.length === t.length && n.every((e, n) => e === t[n]) ? e : {
					...e,
					query: c({
						...e.query,
						groupBy: t,
						groupExpansion: void 0
					})
				};
			});
		},
		getGroupedRows: Xe,
		getGroupAggregate(e, t) {
			let r = W(), i = _.get(t)?.aggregate;
			if (!i) return;
			let a = g(Xe(), e);
			if (a) {
				if (oe.aggregateOnlyVisibleLevels) {
					let t = r.query.groupExpansion ?? [];
					for (let n = 1; n < e.length; n++) if (!tt(e.slice(0, n), t)) return;
				}
				return n(a.rows, i, (e) => Le(e, t));
			}
		},
		expandGroup: (e) => it(e, !0),
		collapseGroup: (e) => it(e, !1),
		isGroupExpanded: (e) => o(Xe(), e) && tt(e, W().query.groupExpansion ?? []),
		getGroupingOptions: () => Object.freeze({
			...oe,
			groupBy: Ye()
		}),
		getStageRows: (e) => G()[e],
		getRowById: (e) => h.get(W().rows)?.get(e),
		getRowNode: (e) => h.get(W().rows)?.get(e),
		getRowIndex: (e) => h.get(W().rows)?.get(e)?.index ?? -1,
		setRows(e) {
			W();
			let t = c([...e]);
			Me(t);
			let n = V.enabled ? Sn(t) : void 0, r = h.get(t), a = [];
			U.change((e) => {
				let n = e.selection.rowIds, o = n.filter((e) => r?.has(e)), s = e.focusedCell, l = {
					...e,
					rows: t,
					selection: n.length === o.length ? e.selection : c({ rowIds: c(o) })
				};
				if (s && !r?.has(s.rowId)) {
					let t;
					if (i.focusRestoreOnRefresh) {
						let n = [...h.get(e.rows)?.values() ?? []], i = n.findIndex((e) => e.id === s.rowId), a = (e) => r?.has(e.id) === !0;
						t = (n.slice(i + 1).find(a) ?? n.slice(0, Math.max(i, 0)).reverse().find(a))?.id;
					}
					t === void 0 ? delete l.focusedCell : l.focusedCell = c({
						rowId: t,
						columnId: s.columnId
					}), a.push({
						previous: s,
						next: l.focusedCell
					});
				}
				return l;
			}, () => {
				for (let e of a) I.emit("focus:changed", e);
				let e = new Set(r?.keys());
				Tt(() => Y.pruneRows(e));
				for (let t of Z?.getValidationErrors() ?? []) e.has(t.rowId) || Z?.removeRow(t.rowId);
				if (Ct.length) {
					let t = Ct.filter((t) => e.has(t));
					t.length && (Ct = Ct.filter((t) => !e.has(t)), Y.selectRows(t));
				}
			}, n ? {
				type: "rows",
				rows: n
			} : void 0);
		},
		setPipeline(e) {
			W();
			let t = Ne(e), n = !1;
			U.change((e) => {
				let r = e.query.pipeline;
				return n = r.filter !== t.filter || r.filterText?.columnId !== t.filterText?.columnId || r.filterText?.text !== t.filterText?.text, !n && r.groupBy === t.groupBy && r.groupColumn === t.groupColumn && r.pageIndex === t.pageIndex && r.pageSize === t.pageSize ? e : {
					...e,
					query: c({
						...e.query,
						pipeline: t
					})
				};
			}, () => {
				if (n) {
					I.emit("filterChanged", { active: t.filter !== void 0 || t.filterText !== void 0 });
					let e = !Y.getSelection().inclusive;
					Y.notifyQueryChange("filter"), e && Et();
				}
			}, V.enabled ? {
				type: "pipeline",
				config: t
			} : void 0);
		},
		setColumnWidth(e, t) {
			if (W(), !_.has(e) || !Number.isFinite(t) || t <= 0) throw new $("columnWidth", "expected an existing column and positive width");
			let n;
			U.change((r) => {
				if (r.columns.some((n) => n.id === e && n.width === t)) return r;
				n = r.columns.find((t) => t.id === e)?.width;
				let i = r.columns.map((n) => n.id === e ? c({
					...n,
					width: t
				}) : n);
				return {
					...r,
					columns: c(i)
				};
			}, () => Dt("column-width", {
				id: e,
				previous: n,
				next: t
			}), V.enabled ? {
				type: "column-width",
				id: e,
				width: t
			} : void 0);
		},
		setColumnsHidden(e) {
			W(), U.change((t) => {
				let n = !1, r = t.columns.map((t) => {
					if (!Object.hasOwn(e, t.id)) return t;
					let r = e[t.id] === !0;
					return r === (t.hidden === !0) ? t : (n = !0, c({
						...t,
						hidden: r
					}));
				});
				return n ? {
					...t,
					columns: c(r)
				} : t;
			});
		},
		focusCell(e, t) {
			W();
			let n = c({
				rowId: e,
				columnId: t
			}), r;
			U.change((i) => {
				if (!h.get(i.rows)?.has(e) || !_.has(t)) throw new $("focusedCell", "expected an existing row and column");
				return i.focusedCell?.rowId === e && i.focusedCell.columnId === t ? i : (r = i.focusedCell, {
					...i,
					focusedCell: n
				});
			}, () => {
				I.emit("cellFocused", n), I.emit("focus:changed", {
					previous: r,
					next: n
				});
			}, V.enabled ? {
				type: "focus",
				...n
			} : void 0);
		},
		getFocusedCell: () => W().focusedCell,
		setFocusedCell(e) {
			if (W(), e === void 0) {
				let e;
				U.change((t) => {
					if (!t.focusedCell) return t;
					e = t.focusedCell;
					let n = { ...t };
					return delete n.focusedCell, n;
				}, () => I.emit("focus:changed", {
					previous: e,
					next: void 0
				}));
			} else Q.focusCell(e.rowId, e.columnId);
		},
		focusGrid() {
			let e = W().focusedCell;
			if (e) return e;
			let t = G().visible[0], n = [...h.get(W().rows)?.values() ?? []].find((e) => e.data === t), r = W().columns[0];
			if (n && r) return Q.focusCell(n.id, r.id), Q.getFocusedCell();
		},
		on(e, t, n = {}) {
			return W(), I.register(e, t, n, !1);
		},
		once(e, t, n = {}) {
			return W(), I.register(e, t, n, !0);
		},
		off(e, t) {
			W(), I.off(e, t);
		},
		getColumns: () => W().columns,
		getCellValue: Le,
		clearValueCache: (e) => {
			W(), Fe.clear(e?.flatMap((e) => h.get(W().rows)?.get(e)?.data ?? []));
		},
		getState: W,
		setSort(e) {
			if (W(), e.length > me) throw new $("sort", `expected at most ${me} sort keys, got ${e.length}`);
			let t = c(e.map(({ columnId: e, direction: t, nulls: n }) => {
				if (!_.has(e) || t !== "asc" && t !== "desc" || n !== void 0 && n !== "first" && n !== "last") throw new $("sort", `invalid sort column or direction for "${e}"`);
				return c({
					columnId: e,
					direction: t,
					...n && { nulls: n }
				});
			})), n = [];
			U.change((e) => {
				let r = e.query.sort;
				return n = r, t.length === r.length && t.every((e, t) => e.columnId === r[t]?.columnId && e.direction === r[t]?.direction && e.nulls === r[t]?.nulls) ? e : {
					...e,
					query: c({
						...e.query,
						sort: t
					})
				};
			}, () => {
				I.emit("sortChanged", { sort: t }), Dt("sort", {
					previous: n,
					next: t
				}), Y.notifyQueryChange("sort");
			}, V.enabled ? {
				type: "sort",
				sort: t
			} : void 0);
		},
		getSortModel: () => W().query.sort,
		isSortable(e) {
			W();
			let t = _.get(e);
			if (!t) throw new $("sort", `unknown column "${e}"`);
			return t.sortable ?? i.defaultColDef?.sortable ?? !1;
		},
		getNextSort(e) {
			return Q.isSortable(e), Pt(e).step;
		},
		toggleSort(e) {
			if (!Q.isSortable(e)) return !1;
			let { step: t, position: n } = Pt(e);
			return O.set(e, n), Q.setSort(t === null ? [] : [{
				columnId: e,
				direction: t
			}]), !0;
		},
		getAriaSort(e) {
			if (W(), !_.has(e)) throw new $("sort", `unknown column "${e}"`);
			let t = W().query.sort.find((t) => t.columnId === e);
			return t ? t.direction === "asc" ? "ascending" : "descending" : "none";
		},
		setSelection: (e) => Ft(e, !1),
		batch(e) {
			if (W(), Object.prototype.toString.call(e) === "[object AsyncFunction]") throw new $("batch", "expected a synchronous callback");
			let t, n = () => Y.batch(() => {
				t = U.batch(() => {
					let t = e();
					if (typeof t?.then == "function") throw Promise.resolve(t).catch(() => void 0), new $("batch", "expected a synchronous callback");
					return t;
				});
			});
			return X ? X.batch(n) : n(), t;
		},
		flush() {
			W(), U.flush();
		},
		getCommandLog() {
			return W(), V.read();
		},
		clearCommandLog() {
			W(), V.clear();
		},
		setCommandLogLimit(e) {
			W(), de(e), V.setLimit(e);
		},
		replay(e) {
			if (W(), U.batching()) throw new $("commandLog", "cannot replay within an existing batch");
			let t = [...e].sort((e, t) => e.sequence - t.sequence), n = 0;
			for (let e of t) {
				if (e.schemaVersion !== 1) throw new $("commandLog", "unsupported log schema version");
				if (!Number.isSafeInteger(e.sequence) || e.sequence <= n) throw new $("commandLog", "invalid or repeated batch sequence");
				n = e.sequence;
			}
			U.flush(), V.replay(() => {
				for (let e of t) U.batch(() => {
					for (let t of e.commands) switch (t.type) {
						case "sort":
							Q.setSort(t.sort);
							break;
						case "selection":
							Q.setSelection(t.rowIds);
							break;
						case "column-width":
							Q.setColumnWidth(t.id, t.width);
							break;
						case "focus":
							Q.focusCell(t.rowId, t.columnId);
							break;
						case "scroll":
							ut(t);
							break;
						case "pipeline":
							Q.setPipeline(t.config);
							break;
						case "rows":
							Q.setRows(t.rows);
							break;
						default: throw new $("commandLog", "unknown command type");
					}
				}), U.flush();
			});
		},
		setDataSource(e) {
			W(), gt?.abort(), gt = void 0, mt = e, X?.clear(), vt = {
				loading: !1,
				error: void 0,
				hasMore: !1,
				totalCount: void 0
			}, e && (U.batch(() => {
				Q.setSelection([]), U.change((e) => {
					if (!e.focusedCell) return e;
					let t = { ...e };
					return delete t.focusedCell, t;
				}), ut({
					type: "scroll",
					top: 0,
					left: 0
				});
			}), yt(!1));
		},
		refreshData() {
			if (W(), !mt) throw new $("dataSource", "no data source is set");
			yt(!1);
		},
		loadMoreData() {
			if (W(), !mt) throw new $("dataSource", "no data source is set");
			vt.hasMore && !vt.loading && yt(!0);
		},
		applyTransaction(e) {
			if (W(), !(mt instanceof Zt)) throw new $("dataSource", "transactions require a client data source");
			if (!De && (e.update || e.remove)) throw new $("getRowId", "update and remove transactions require getRowId");
			let t = mt, n = t.withTransaction(e, De ?? ((e, t) => t));
			Q.setRows(n), t.replaceRows(n);
		},
		getDataState: () => (W(), { ...vt }),
		async registerPlugin(e) {
			W(), await jt.add(At(e));
		},
		async unregisterPlugin(e) {
			W(), await jt.remove(e);
		},
		getPlugins() {
			return W(), jt.list();
		},
		requestWindow(e, t) {
			W();
			let n = H();
			if (!Number.isSafeInteger(e) || e < 0 || !Number.isSafeInteger(t) || t <= e) throw new $("remoteWindow", "expected integer startIndex >= 0 and endIndex > startIndex");
			n.request(e, t);
		},
		getRemoteRow(e) {
			return W(), H().getRow(e);
		},
		getRemoteRowCount() {
			return W(), H().total();
		},
		isRemoteLoading() {
			return W(), H().loading();
		},
		getTotalCount() {
			return W(), H().total();
		},
		getCountKind() {
			return W(), H().kind();
		},
		getVirtualHeight(e, t = 16e6) {
			return W(), ot(H().total() ?? 0, e, t, i.maxVirtualHeightStrategy);
		},
		resetRemote() {
			W(), H().reset();
		},
		cancelPendingRequests() {
			W(), H().cancelAll("manual");
		},
		getScrollableRowCount() {
			W();
			let e = H(), t = e.total();
			return t !== void 0 && e.kind() !== "estimate" ? t : Math.max(e.loadedEnd(), t ?? 0) + (i.infiniteGrowthRows ?? i.blockSize ?? 100);
		},
		getCacheState() {
			return W(), H().cacheState();
		},
		getErrorBands() {
			W();
			let e = H(), t = e.total();
			return e.failedBlockList().map((e) => $e(e, t, i.errorRowRenderer));
		},
		retryFailedBlocks() {
			return W(), H().retryFailed();
		},
		retryBlock(e) {
			return W(), H().retryFailed(e) > 0;
		},
		getRowNodeById(e) {
			return W(), H().nodeById(String(e));
		},
		setRemoteFocus(e, t) {
			W();
			let n = H();
			if (!Number.isSafeInteger(e) || e < 0) throw new $("remoteFocus", "expected a non-negative integer index");
			if (!_.has(t)) throw new $("remoteFocus", "expected an existing column");
			Nt = {
				index: e,
				columnId: t,
				id: n.idAt(e)
			};
		},
		resolveRemoteFocus() {
			W();
			let e = H(), t = Nt;
			if (t) {
				if (t.id !== void 0) {
					let n = e.nodeById(t.id);
					if (n) return {
						index: n.index,
						columnId: t.columnId,
						id: t.id,
						by: "id"
					};
				}
				return {
					index: t.index,
					columnId: t.columnId,
					id: t.id,
					by: "index"
				};
			}
		},
		refreshRemote(e = {}) {
			W(), H();
			let t = e.mode ?? "visible";
			if (!Se.includes(t)) throw new $("refreshRemote.mode", "expected \"visible\", \"all\" or \"purge\"");
			let n = pe(e.display), r = Ce;
			Ce = {
				mode: r && Se.indexOf(r.mode) > Se.indexOf(t) ? r.mode : t,
				display: n,
				calls: (r?.calls ?? 0) + 1
			}, r || queueMicrotask(Ee);
		},
		invalidateRange(e, t, n = {}) {
			W();
			let r = H();
			if (!Number.isSafeInteger(e) || e < 0 || !Number.isSafeInteger(t) || t <= e) throw new $("invalidateRange", "expected integer startIndex >= 0 and endIndex > startIndex");
			r.invalidate(e, t, pe(n.display));
		},
		invalidateGroup(e, t = {}) {
			W();
			let n = H();
			if (!vn(e) || !e.length || e.some((e) => typeof e != "string")) throw new $("groupPath", "expected a non-empty array of strings");
			let r = pe(t.display), a = (() => {
				try {
					return i.remoteSource?.groupRange?.(e);
				} catch {
					return;
				}
			})(), o = a && Number.isSafeInteger(a.startIndex) && a.startIndex >= 0 && Number.isSafeInteger(a.endIndex) && a.endIndex > a.startIndex ? a : void 0;
			n.invalidate(o?.startIndex ?? 0, o?.endIndex ?? 1e400, r);
		},
		isRemoteRefreshing() {
			return W(), H(), Ce !== void 0 || we !== void 0;
		},
		getQuery() {
			let { query: e } = W();
			return nn(e.sort, e.pipeline);
		},
		setQuery(e) {
			W(), K(e);
		},
		patchQuery(e) {
			W(), K(tn(Q.getQuery(), e, bt));
		},
		getRemoteRowNode(e) {
			W();
			let t = H(), n = t.getRow(e), r = t.loadState(e);
			return n === void 0 ? {
				index: e,
				loadState: r
			} : {
				index: e,
				loadState: r,
				data: n
			};
		},
		getPlaceholder(e) {
			W();
			let t = H().loadState(e);
			if (t !== "loaded") return Yt(e, t, i.placeholderStyle ?? "skeleton", i.placeholderRenderer);
		},
		getQueryAst() {
			return mn(pn(Q.getQuery(), _e));
		},
		setQueryAst(e) {
			W(), K(gn(e, bt));
		},
		select: (e) => e(W()),
		subscribe: (e, t, n = {}) => U.subscribe(e, t, n, W()),
		async attachRenderer(e) {
			W();
			let t = dt.add(e), n = L.phase();
			try {
				n === "created" || n === "detached" ? (Mt = !0, await L.attach({
					render: t.first,
					measure: t.measure,
					detach: () => {
						Mt = !1, dt.clear();
					}
				})) : (await t.first(), await t.measure());
			} catch (e) {
				throw t.release(), e;
			}
		},
		detachRenderer(e) {
			W(), dt.remove(e) && !dt.size && Mt && L.detach();
		},
		getLifecyclePhase: L.phase,
		attach: L.attach,
		detach: L.detach,
		whenReady: L.whenReady,
		isDisposed: () => L.phase() === "disposed",
		onDispose: L.onDispose,
		dispose() {
			L.dispose(() => {
				gt?.abort(), mt = void 0, xe?.reset("destroyed"), U.clear(), z.clear(), V.clear(), _.clear(), Fe.clear(), xe?.reset(), Ve.clear(), I.clear(), dt.clear();
			});
		}
	};
	if (L.onDispose(() => Je.clear()), i.accessibleName !== void 0) {
		let e = a.environment.registerAccessibleName(a.id, i.accessibleName, s ? b : () => void 0);
		L.onDispose(e);
	}
	if (X && (z.provide({
		capability: "history",
		undo: () => void X.undo()
	}), X.on((e) => I.emit("history:changed", e)), X.register("selection", {
		undo: (e) => J(() => Q.setSelection(e.previous)),
		redo: (e) => J(() => Q.setSelection(e.next))
	}), X.register("sort", {
		category: "query",
		undo: (e) => J(() => Q.setSort(e.previous)),
		redo: (e) => J(() => Q.setSort(e.next))
	}), X.register("column-width", {
		undo: (e) => e.previous !== void 0 && J(() => Q.setColumnWidth(e.id, e.previous)),
		redo: (e) => J(() => Q.setColumnWidth(e.id, e.next))
	})), Z && (z.provide({ capability: "validation" }), Z.on((e) => I.emit("validation:changed", { errors: e }))), L.onDispose(() => jt.disposeAll()), i.stateAtoms) {
		let e = i.stateAtoms, t = !1, n = (e, t) => {
			let n = W();
			if (e === "sort") Q.setSort(t);
			else if (e === "selection") Q.setSelection(t);
			else {
				let { filterText: e, ...r } = n.query.pipeline;
				Q.setPipeline({
					...r,
					...t !== void 0 && { filterText: t }
				});
			}
		};
		for (let r of [
			"sort",
			"filter",
			"selection"
		]) {
			let i = e[r];
			if (!i) continue;
			let a = i.get();
			fe(a, xn(W(), r)) || n(r, a);
			let o = i.subscribe((e) => {
				if (!(t || L.phase() === "disposed")) {
					t = !0;
					try {
						n(r, e);
					} catch (e) {
						F(e);
					} finally {
						t = !1;
					}
				}
			});
			L.onDispose(o);
			let s = U.subscribe((e) => xn(e, r), (e) => {
				if (!t) {
					t = !0;
					try {
						i.set(e) || n(r, i.get());
					} catch (e) {
						F(e);
					} finally {
						t = !1;
					}
				}
			}, { equalityFn: fe }, W());
			L.onDispose(s);
		}
	}
	let Lt = he(Q, a.environment, {
		inputTarget: i.inputTarget,
		...i.onInputTargetChange && { onInputTargetChange: i.onInputTargetChange },
		...i.getRowId && { getRowId: i.getRowId }
	});
	L.onDispose(() => Lt.dispose());
	let Rt = (e) => String(W().rows.indexOf(e));
	if (B.isEnabled() && B.snapshotRows(l, Rt), U.subscribe((e) => e.version, () => {
		if (!B.isEnabled()) return;
		let e = W();
		B.checkVersion(e.version), B.verifyRows(e.rows, Rt), B.checkRowIds(e.rows.map((e, t) => String(De ? De(e, t) : t)));
	}, {}, W()), i.plugins !== void 0) {
		if (!vn(i.plugins)) throw new $("plugins", "expected an array");
		jt.addAll(i.plugins.map(At));
	}
	if (i.initialState !== void 0 && Q.importState(i.initialState), U.subscribe((e) => e.version, () => dt.update(), {}, W()), U.subscribe((e) => e.query.groupBy ?? P, (e, t) => I.emit("groupingChanged", {
		groupBy: e,
		previous: t
	}), {}, W()), U.subscribe((e) => JSON.stringify(pn(nn(e.query.sort, e.query.pipeline), _e)), () => I.emit("queryChange", { ast: Q.getQueryAst() }), {}, W()), U.subscribe((e) => JSON.stringify(pn(nn(e.query.sort, {}), _e).sort), () => I.emit("sortChange", { sort: Q.getQueryAst().sort }), {}, W()), xe) {
		let e = xe;
		U.subscribe((e) => JSON.stringify([e.query.sort, e.query.pipeline.filterText ?? null]), () => e.cancelAll("modelChanged"), {}, W());
	}
	return Q;
}
function xn(e, t) {
	return t === "sort" ? e.query.sort : t === "selection" ? e.selection.rowIds : e.query.pipeline.filterText;
}
function Sn(e) {
	try {
		let t = JSON.stringify(e, function(e, t) {
			let n = this[e];
			if (typeof n == "object" && n && !Array.isArray(n) && Object.getPrototypeOf(n) !== Object.prototype) throw Error("non-plain object");
			if (t === null || typeof t == "string" || typeof t == "boolean" || typeof t == "number" && Number.isFinite(t) || typeof t == "object" && (Array.isArray(t) || Object.getPrototypeOf(t) === Object.prototype)) return t;
			throw Error("non-JSON value");
		});
		return JSON.parse(t);
	} catch {
		throw new $("rows", "command logging requires JSON row data");
	}
}
export { yn as n, ft as r, $ as t };
