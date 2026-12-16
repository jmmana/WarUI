import { a as e, d as t, n, r, s as i, t as a, u as o } from "./warui-tree-io-core.mjs";
import { n as s } from "./warui-dev-warn.mjs";
import { i as c } from "./warui-tree-model.mjs";
import { n as l, t as u } from "./warui-tree-io.mjs";
// packages/components/dist/components/tree-grid/tree-io-worker.js
function d(t) {
	try {
		switch (t.kind) {
			case "csv": return {
				id: t.id,
				ok: !0,
				kind: "csv",
				text: e(t.matrix, t.format)
			};
			case "json": return {
				id: t.id,
				ok: !0,
				kind: "json",
				text: JSON.stringify(t.data, null, t.indent)
			};
			case "xlsx": {
				let e = n(t.sheet);
				return {
					id: t.id,
					ok: !0,
					kind: "xlsx",
					bytes: e.bytes,
					warnings: e.warnings
				};
			}
		}
	} catch (e) {
		return {
			id: t.id,
			ok: !1,
			error: String(e.message ?? e)
		};
	}
}
var f = globalThis;
f.WorkerGlobalScope !== void 0 && (f.onmessage = (e) => {
	let t = d(e.data);
	f.postMessage(t, t.ok && t.kind === "xlsx" ? [t.bytes.buffer] : []);
});
// packages/components/dist/components/tree-grid/features/exporting.js
var p = {
	csv: "text/csv;charset=utf-8",
	json: "application/json",
	txt: "text/plain;charset=utf-8",
	xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
	pdf: "application/pdf"
}, m = () => new Promise((e) => setTimeout(e, 0)), h = (e, t) => {
	if (e === "count") return t.length;
	if (t.length) {
		if (e === "sum") return t.reduce((e, t) => e + t, 0);
		if (e === "avg") return t.reduce((e, t) => e + t, 0) / t.length;
		if (e === "min") return Math.min(...t);
		if (e === "max") return Math.max(...t);
	}
}, g = {
	avg: 1,
	count: 2,
	max: 4,
	min: 5,
	sum: 9
}, _ = class extends l {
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
		return t(e);
	}
	async build(e, t, n, i, o) {
		let l = (e) => {
			o.push(e), s("war-tree-grid", e, !0);
		}, d = (e, t, n = {}) => {
			throw new u(e, t, n);
		}, f = r(t.csv ?? {});
		e === "csv" && f && d("invalid-option", f);
		let p = this.grid.io.getExportRows(t.scope, t);
		(t.scope ?? "all") === "selected" && !p.length && d("empty-selection", "nothing is selected"), e === "xlsx" && p.length + 1 > 1048576 && d("row-limit", `Excel supports at most ${a} rows`);
		let _ = this.columns(t, l), v = this.modes(t), y = e !== "json", b = t.pathSeparator ?? "/", x = this.grid.treeColumn, S = _.findIndex((e) => x ? e.id === x || e.field === x : !!e.def.isTreeColumn);
		S < 0 && (S = 0);
		let C = (t.valueMode ?? "raw") === "raw", w = t.sanitizeFormulas !== !1 && (e === "csv" || e === "txt"), T = t.sanitizePrefix ?? "'", ee = new Set(t.sanitizeExemptColumns ?? []), E = this.state.epoch, D = Math.max(1, t.chunkSize ?? 5e3), O = new Set(e === "json" && t.includeRowMeta ? this.grid.getSelectedKeys({ includeHidden: !0 }) : []), k = [], A = /* @__PURE__ */ new Map();
		for (let r = 0; r < p.length; r++) {
			n() && d("cancelled", "export cancelled"), this.state.epoch !== E && d("destroyed", "the grid was removed");
			let a = p[r], o = a.node.row, s = [];
			for (let n of _) {
				let r = n.def.valueGetter ? n.def.valueGetter(o) : c(o, n.field);
				try {
					n.def.exportFormatter ? r = n.def.exportFormatter(r, o, n.def) : C || (r = n.def.format ? n.def.format(r, o) : r ?? "");
				} catch (e) {
					this.fire("export-error", {
						code: "formatter-error",
						message: String(e.message ?? e),
						rowId: a.id,
						columnId: n.id
					}), r = "";
				}
				if (t.processCellCallback) {
					let i = t.processCellCallback({
						value: r,
						row: o,
						column: n.def,
						format: e,
						rowId: a.id
					});
					i && typeof i.then == "function" && d("async-callback", "processCellCallback must be synchronous"), i !== void 0 && (r = i);
				}
				s.push(r);
			}
			A.set(a.id, this.cellText(s[S])), k.push(s), (r + 1) % D === 0 && (i(r + 1, p.length), await m());
		}
		i(p.length, p.length);
		let j = (e) => A.get(e) ?? e, M = (e) => e.split("\\").join("\\\\").split(b).join("\\" + b), N = t.includeHeader === !1 ? 1 : 2, P = (e) => [...e.node.path, e.id].map((e) => M(A.get(e) ?? e)).join(b), F = [], I = [];
		if (y) for (let e of v) e === "level" ? (F.push(t.levelColumnHeader ?? "Level"), I.push((e) => e.level)) : e === "parentId" ? (F.push(t.idField ?? "ID", t.parentIdField ?? "Parent ID"), I.push((e) => e.id, (e) => e.parentId ?? "")) : e === "path" && (F.push("Path"), I.push(P));
		let L = y && v.includes("indent"), R = t.indentString ?? "  ", z = [...F, ..._.map((e) => e.header)], B = t.exportAggregates ?? "none", V = _.map((e, t) => ({
			c: e,
			i: t
		})).filter(({ c: e }) => e.def.aggregate && B !== "none"), H = new Map(p.map((e, t) => [e.id, t])), U = (e) => {
			let t = p[e].node, n = e;
			return this.grid.walkSubtree(t.id, (e) => {
				let t = H.get(e.id);
				t !== void 0 && t > n && (n = t);
			}), n;
		}, W = B === "formulas";
		W && e !== "xlsx" && (W = !1, l("formulas are only supported in Excel exports; values used instead"));
		let G = (e) => typeof e.def.aggregate == "string" ? e.def.aggregate : void 0, K = (e, t) => {
			let n = e.def.aggregate, r = t.map((e) => this.grid.getNodeById(e).row), i = r.map((t) => e.def.valueGetter ? e.def.valueGetter(t) : c(t, e.field)).filter((e) => typeof e == "number" && Number.isFinite(e));
			if (typeof n == "function") return n(r);
			if (typeof n == "string") return h(n, i);
			if (Array.isArray(n)) return h(String(n[0]), i);
		}, q = (e) => {
			let t = [];
			return this.grid.walkSubtree(p[e].id, (e) => {
				H.has(e.id) && !e.children.some((e) => H.has(e.id)) && t.push(e.id);
			}), t;
		}, J = /* @__PURE__ */ new Map();
		V.length && p.forEach((e, t) => {
			if (U(t) > t) for (let { c: n, i: r } of V) {
				let i = this.grid.getAggregateValue(e.id, n.field) ?? K(n, q(t)), a = G(n), o = { value: i };
				if (W && a && g[a]) {
					let e = String.fromCharCode(65 + F.length + r);
					o.formula = `SUBTOTAL(${g[a]},${e}${t + N + 1}:${e}${U(t) + N})`;
				} else W && !a && l(`aggregate of "${n.field}" has no formula form; value used`);
				J.set(`${t}:${r}`, o);
			}
		});
		let Y = t.aggregateRowPosition === "below" && (e !== "json" || (t.jsonShape ?? "nested") === "flat") ? p.filter((e, t) => U(t) > t).length : 0;
		t.aggregateRowPosition === "below" && !Y && e === "json" && (t.jsonShape ?? "nested") !== "flat" && l("aggregateRowPosition \"below\" needs a flat format; aggregates stay in the group rows");
		let te = t.exportGrandTotal && V.length ? {
			caption: typeof t.exportGrandTotal == "string" ? t.exportGrandTotal : "Total",
			cells: _.map((e) => {
				let t = V.find((t) => t.c === e);
				if (!t) return;
				let n = p.map((e, t) => t).filter((e) => U(e) === e).map((e) => p[e].id), r = G(e), i = String.fromCharCode(65 + F.length + t.i);
				return W && r && g[r] ? {
					value: K(e, n),
					formula: `SUBTOTAL(${g[r]},${i}${N}:${i}${p.length + Y + N - 1})`
				} : { value: K(e, n) };
			})
		} : void 0, X = p, Z = k, Q = J, $ = U;
		if (Y) {
			let e = /* @__PURE__ */ new Map();
			p.forEach((t, n) => {
				let r = U(n);
				r > n && e.set(r, [n, ...e.get(r) ?? []]);
			});
			let n = [], r = /* @__PURE__ */ new Map(), i = [], a = [], o = /* @__PURE__ */ new Map();
			p.forEach((s, c) => {
				n[c] = i.length, r.set(i.length, c), i.push(s), a.push(k[c]);
				for (let n of e.get(c) ?? []) {
					let e = p[n], r = `${e.id}::summary`;
					A.set(r, `${t.aggregateRowLabel ?? "Total"} ${A.get(e.id) ?? e.id}`), o.set(i.length, n), i.push({
						...e,
						id: r,
						parentId: e.parentId
					}), a.push(_.map((e, t) => t === S ? A.get(r) : ""));
				}
			});
			let s = /* @__PURE__ */ new Map();
			for (let [e, t] of o) {
				let r = n[t], i = n[U(t)];
				for (let { c: n, i: a } of V) {
					let o = J.get(`${t}:${a}`);
					if (!o) continue;
					let c = G(n), l = String.fromCharCode(65 + F.length + a);
					s.set(`${e}:${a}`, W && c && g[c] ? {
						value: o.value,
						formula: `SUBTOTAL(${g[c]},${l}${r + N + 1}:${l}${i + N})`
					} : { value: o.value });
				}
			}
			let c = new Set(o.keys());
			X = i, Z = a, Q = s, $ = (e) => {
				if (c.has(e)) return e;
				let t = r.get(e);
				return t === void 0 ? e : n[U(t)];
			};
		}
		return {
			rows: X,
			cols: _,
			values: Z,
			headers: z,
			lead: F,
			leadVals: I,
			indent: L,
			indentStr: R,
			treeIdx: S,
			parentAgg: Q,
			total: te,
			formulas: W,
			sanitize: w,
			prefix: T,
			exempt: ee,
			selected: O,
			labelOf: j,
			pathOf: P,
			raw: C,
			lastDesc: $
		};
	}
	export(e, t) {
		let n = !1, r = { cancel: () => n = !0 }, i = this.opts(t), a = (async () => {
			let t = [], r = (e) => {
				let t = e instanceof u ? e : new u("adapter-error", String(e?.message ?? e));
				throw this.fire("export-error", {
					code: t.code,
					message: t.message,
					...t.detail
				}), t;
			};
			for (; this.running;) await this.running;
			let a;
			this.running = new Promise((e) => a = e);
			try {
				e in p || this.state.adapters.has(e) || r(new u("unknown-format", `unknown format "${e}"`)), this.fire("before-export", {
					format: e,
					options: i
				}, !0) || r(new u("cancelled", "cancelled by before-export"));
				let a = () => n || !!i.signal?.aborted, o = await this.build(e, i, a, (e, t) => this.fire("export-progress", {
					processed: e,
					total: t
				}), t).catch(r);
				a() && r(new u("cancelled", "export cancelled"));
				let s = await this.render(e, i, o, t).catch(r);
				a() && r(new u("cancelled", "export cancelled"));
				let c = e === "txt" ? "txt" : e, l = i.fileName ?? "export";
				l.toLowerCase().endsWith("." + c) || (l += "." + c);
				let d = new Blob([s.data], { type: p[e] ?? "application/octet-stream" }), f = {
					format: e,
					fileName: l,
					rowCount: o.rows.length,
					byteSize: d.size,
					warnings: t,
					workerUsed: s.worker,
					blob: d,
					...s.text === void 0 ? {} : { text: s.text }
				};
				return this.grid.io.lastResult = f, this.grid.io.lastWarnings = t, i.download !== !1 && this.download(d, l), this.grid.io.announcement = `Exported ${f.rowCount} rows to ${e.toUpperCase()}`, this.grid.requestUpdate(), this.fire("export-complete", {
					format: e,
					fileName: l,
					rowCount: f.rowCount,
					byteSize: f.byteSize
				}), f;
			} finally {
				this.running = void 0, a();
			}
		})();
		return a.cancel = r.cancel, a;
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
	isFormulaTarget(e) {
		return typeof e == "string" && i(e);
	}
	async render(n, r, i, a) {
		let o = r.exportGrandTotal ? i.total : void 0, s = () => {
			let e = [];
			if (r.includeHeader !== !1 && e.push(i.headers), i.rows.forEach((n, a) => {
				let o = i.leadVals.map((e) => e(n)), s = i.values[a].map((e, r) => {
					let o = i.parentAgg.get(`${a}:${r}`), s = o ? o.value : e;
					s = this.cellText(s), r === i.treeIdx && i.indent && (s = i.indentStr.repeat(n.level) + t(s));
					let c = i.cols[r];
					if (i.sanitize && !i.exempt.has(c.id) && !i.exempt.has(c.field)) {
						let e = i.values[a][r];
						typeof e == "string" && this.isFormulaTarget(e) && (s = i.prefix + t(s), this.fire("value-sanitized", {
							rowId: n.id,
							field: c.field,
							value: e
						}));
					}
					return s;
				}), c = [...o, ...s];
				if (r.processRowCallback) {
					let e = r.processRowCallback({
						row: n.node.row,
						rowId: n.id,
						cells: c
					});
					e && (c = e);
				}
				e.push(c);
			}), o) {
				let t = [...Array(i.lead.length).fill(""), ...i.cols.map((e, t) => this.cellText(o.cells[t]?.value))];
				t[i.lead.length + i.treeIdx] = o.caption, e.push(t);
			}
			return e;
		};
		if (n === "csv" || n === "txt") {
			let t = n === "txt" ? {
				...r.csv,
				delimiter: "	"
			} : { ...r.csv }, o = s(), c = r.exportInWorker === !0 || r.exportInWorker === "auto" && i.rows.length >= (r.workerThreshold ?? 5e4), l, u = !1;
			if (c) {
				let e = await this.csvInWorker(o, t);
				l = e.text, u = e.worker, u || a.push("worker unavailable; exported on the main thread");
			} else l = e(o, t);
			let d = t.lineEnding === "crlf" ? "\r\n" : "\n", f = t.includeBom ? l.slice(1) : l;
			return l = (t.includeBom ? "﻿" : "") + (r.prependContent ? r.prependContent + d : "") + f + (r.appendContent ? d + r.appendContent : ""), {
				data: l,
				text: l,
				worker: u
			};
		}
		if (n === "json") return this.renderJson(r, i, a);
		if (n === "xlsx") return this.renderXlsx(r, i, a);
		let c = this.state.adapters.get(n);
		if (!c) throw new u("adapter-missing", `no export adapter registered for "${n}"`);
		if (c.modelVersion !== void 0 && c.modelVersion !== 1) throw new u("adapter-version", `adapter expects model version ${c.modelVersion}`);
		let l = s(), d = r.includeHeader !== !1, f = {
			version: 1,
			title: r.title ?? "",
			columns: [...i.lead.map((e, t) => ({
				id: `lead${t}`,
				field: "",
				header: e,
				type: "string",
				align: "start"
			})), ...i.cols.map((e) => ({
				id: e.id,
				field: e.field,
				header: e.header,
				type: e.def.type ?? "string",
				align: e.def.align ?? "start"
			}))],
			rows: i.rows.map((e, t) => ({
				id: e.id,
				parentId: e.parentId,
				level: e.level,
				cells: (l[t + +!!d] ?? []).map((e) => this.cellText(e))
			})),
			options: {
				orientation: r.pdfOrientation ?? "portrait",
				pageSize: r.pdfPageSize ?? "A4",
				indentPerLevel: r.pdfIndentPerLevel ?? 12
			}
		};
		try {
			return {
				data: await c.render(f, f.options),
				worker: !1
			};
		} catch (e) {
			throw new u("adapter-error", String(e?.message ?? e));
		}
	}
	wantsWorker(e, t) {
		return e.exportInWorker === !0 || e.exportInWorker === "auto" && t >= (e.workerThreshold ?? 5e4);
	}
	workerSeq = 0;
	runInWorker(e, t, n) {
		let r = ++this.workerSeq, i = {
			...e,
			id: r
		}, a = (e) => {
			e && n.push(e);
			let t = d(i);
			if (!t.ok) throw new u("worker-error", t.error);
			return {
				res: t,
				worker: !1
			};
		}, o = globalThis.Worker;
		return !t.exportWorkerFactory && !o ? Promise.resolve(a("worker unavailable; exported on the main thread")) : new Promise((e, n) => {
			let r, s = (e) => {
				r?.terminate(), n(e instanceof Error ? e : Error(String(e)));
			};
			try {
				r = t.exportWorkerFactory?.() ?? new o(new URL("./tree-io-worker.js", "" + import.meta.url), { type: "module" });
			} catch {
				e(a("worker blocked (CSP?); exported on the main thread"));
				return;
			}
			let c = () => s(new u("cancelled", "export cancelled"));
			t.signal?.addEventListener("abort", c, { once: !0 });
			let l = () => {
				t.signal?.removeEventListener("abort", c), r?.terminate();
			};
			r.onmessage = (t) => {
				l(), t.data.ok ? e({
					res: t.data,
					worker: !0
				}) : n(new u("worker-error", t.data.error));
			}, r.onerror = () => {
				l();
				try {
					e(a("worker crashed; exported on the main thread"));
				} catch (e) {
					n(e instanceof Error ? e : Error(String(e)));
				}
			}, t.signal?.aborted ? c() : r.postMessage(i);
		});
	}
	csvInWorker(t, n) {
		let r = () => ({
			text: e(t, n),
			worker: !1
		}), i = globalThis.Worker;
		return !i || typeof URL.createObjectURL != "function" ? Promise.resolve(r()) : new Promise((a) => {
			let o;
			try {
				let s = `const ser=${e.toString()};self.onmessage=(e)=>{self.postMessage(ser(e.data.m,e.data.f))};`, c = URL.createObjectURL(new Blob([s], { type: "text/javascript" }));
				o = new i(c);
				let l = (e) => {
					o?.terminate(), URL.revokeObjectURL(c), a(e);
				};
				o.onmessage = (e) => l({
					text: e.data,
					worker: !0
				}), o.onerror = () => l(r()), o.postMessage({
					m: t,
					f: n
				});
			} catch {
				o?.terminate(), a(r());
			}
		});
	}
	async renderJson(e, t, n) {
		let r = e.childrenKey ?? "children", i = t.cols.map((e) => e.field);
		i.includes(r) && n.push(`column "${r}" collides with the children key; the children win`);
		let a = (e) => typeof e == "bigint" ? (n.push("BigInt value converted to a string"), e.toString()) : e, o = t.rows.map((n, o) => {
			let s = {}, c = e.idField ?? "id";
			return i.includes(c) || (s[c] = n.id), t.cols.forEach((e, n) => {
				e.field !== r && (s[e.field] = a(t.values[o][n]));
			}), e.jsonShape === "flat" && (s[e.parentIdField ?? "parentId"] = n.parentId), e.includeRowMeta && (s._meta = {
				level: n.level,
				expanded: this.grid.isExpanded(n.id),
				selected: t.selected.has(n.id)
			}), s;
		}), s;
		if (e.jsonShape === "flat") s = o;
		else {
			let n = new Map(t.rows.map((e, t) => [e.id, o[t]])), i = [];
			if (t.rows.forEach((e, t) => {
				let a = o[t], s = e.parentId ? n.get(e.parentId) : void 0;
				s ? (s[r] ??= []).push(a) : i.push(a);
			}), e.keepEmptyChildren) for (let e of o) e[r] ??= [];
			s = i;
		}
		let c, l = !1;
		try {
			if (this.wantsWorker(e, t.rows.length)) {
				let t = await this.runInWorker({
					kind: "json",
					data: s,
					indent: e.jsonIndent ?? 2
				}, e, n);
				c = t.res.text, l = t.worker;
			} else c = JSON.stringify(s, null, e.jsonIndent ?? 2);
		} catch (e) {
			throw e instanceof u && e.code !== "worker-error" ? e : new u("circular-reference", String(e.message ?? e));
		}
		return {
			data: c,
			text: c,
			worker: l
		};
	}
	async renderXlsx(e, r, i) {
		let a = o(e.sheetName ?? "Sheet1");
		a.changed && i.push(`sheet name sanitized to "${a.name}"`);
		let s = !!e.excelOutline;
		s && (e.scope ?? "all") === "selected" && !e.includeAncestorsOfSelected && (s = !1, i.push("outline needs ancestors of the selection; flat output used"));
		let c = Math.min(7, e.excelMaxOutlineLevel ?? 7), l = [], u = e.includeHeader !== !1;
		u && l.push({ cells: r.headers.map((t) => ({
			v: t,
			t: "s",
			style: e.excelHeaderStyle ?? { bold: !0 }
		})) });
		let d = r.headers.map((e) => e.length), f = /* @__PURE__ */ new Map();
		for (let e of r.rows) f.set(e.id, this.grid.isExpanded(e.id));
		if (r.rows.forEach((n, i) => {
			let a = r.leadVals.map((e, t) => {
				let r = e(n);
				return d[t] = Math.max(d[t] ?? 0, String(r).length), {
					v: r,
					t: typeof r == "number" ? "n" : "s"
				};
			});
			r.values[i].forEach((o, s) => {
				let c = r.cols[s], l = {};
				c.def.excelNumberFormat && (l.numFmt = c.def.excelNumberFormat);
				let u, f = c.def.excelType;
				o instanceof Date ? (u = "d", l.numFmt ??= e.excelDateFormat ?? "yyyy-mm-dd") : u = typeof o == "number" ? Number.isFinite(o) ? "n" : "s" : typeof o == "boolean" ? "b" : "s", f === "string" && (u = "s"), f === "number" && typeof o == "string" && o.trim() !== "" && !Number.isNaN(Number(o)) && (u = "n", o = Number(o)), typeof o == "number" && !Number.isFinite(o) && (o = null);
				let p = r.parentAgg.get(`${i}:${s}`), m;
				m = p?.formula ? {
					v: p.formula,
					t: "f",
					cached: p.value,
					style: l
				} : p ? {
					v: p.value,
					t: typeof p.value == "number" ? "n" : "s",
					style: l
				} : {
					v: u === "s" && o !== null && typeof o != "string" ? this.cellText(o) : o,
					t: u,
					style: l
				}, s === r.treeIdx && e.excelIndentTreeColumn ? l.indent = n.level : s === r.treeIdx && r.indent && !e.excelIndentTreeColumn && (m.v = typeof m.v == "string" ? r.indentStr.repeat(n.level) + m.v : m.v), Object.keys(l).length || delete m.style;
				let h = t(m.v).length;
				d[r.lead.length + s] = Math.max(d[r.lead.length + s] ?? 0, h), a.push(m);
			});
			let o = e.excelRowStyle?.(n.node.row, n.level), u = {
				cells: a,
				...o ? { style: o } : {}
			};
			if (s && (u.outline = Math.min(n.level, c), e.excelOutlineMirrorCollapse)) {
				let e = !1;
				for (let t = n.node.parent; t; t = t.parent) r.rows.some((e) => e.id === t.id) && !f.get(t.id) && (e = !0);
				u.hidden = e, r.lastDesc(i) > i && !f.get(n.id) && (u.collapsed = !0);
			}
			l.push(u);
		}), r.total) {
			let e = r.total, t = [...Array(r.lead.length).fill({
				v: "",
				t: "s"
			}), ...r.cols.map((t, n) => {
				let r = e.cells[n];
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
			t[r.lead.length + r.treeIdx] = {
				v: e.caption,
				t: "s",
				style: { bold: !0 }
			}, l.push({ cells: t });
		}
		let p = {
			name: a.name,
			rows: l,
			outline: s,
			summaryBelow: (e.excelSummaryPosition ?? "below") === "below",
			freezeHeader: e.excelFreezeHeader && u,
			...e.excelAutoWidth ? { widths: d.map((e) => Math.min(60, Math.max(8, Math.round(e * 1.1 + 2)))) } : {}
		};
		if (this.wantsWorker(e, r.rows.length)) {
			let t = await this.runInWorker({
				kind: "xlsx",
				sheet: p
			}, e, i), n = t.res;
			return i.push(...n.warnings), {
				data: n.bytes,
				worker: t.worker
			};
		}
		let m = n(p);
		return i.push(...m.warnings), {
			data: m.bytes,
			worker: !1
		};
	}
}, v = /* @__PURE__ */ new WeakMap();
function y(e, t) {
	let n = v.get(e);
	return n || (n = new _(e, t), v.set(e, n)), n;
}
export { _ as TreeExport, y as get };
