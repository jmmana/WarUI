import { a as e, c as t, d as n, g as r, i, l as a, o, p as s } from "./warui-tree-io-core.mjs";
import { i as c } from "./warui-tree-model.mjs";
// packages/components/dist/components/tree-grid/features/importing.js
var l = class extends Error {
	code;
	line;
	column;
	constructor(e, t, n = 0, r = 0) {
		super(t), this.code = e, this.line = n, this.column = r, this.name = "TreeImportError";
	}
}, u = (e, t) => e.split("\\" + t).join(t).split("\\\\").join("\\");
function d(e, t) {
	let n = [], r = "";
	for (let i = 0; i < e.length; i++) e[i] === "\\" && (e.startsWith(t, i + 1) || e[i + 1] === "\\") ? (r += e.charAt(i) + e.charAt(i + 1), i++) : e.startsWith(t, i) ? (n.push(r), r = "", i += t.length - 1) : r += e.charAt(i);
	return n.push(r), n.map((e) => u(e, t).trim()).filter((e) => e !== "");
}
var f = class {
	grid;
	lastReport;
	constructor(e) {
		this.grid = e;
	}
	get opt() {
		return {
			...this.grid.importOptions,
			...r(this.grid, s)
		};
	}
	fire(e, t, n = !1) {
		return this.grid.emit(e, t, { cancelable: n });
	}
	o(e) {
		return {
			...this.opt,
			...e
		};
	}
	defs() {
		let e = /* @__PURE__ */ new Map();
		for (let t of this.grid.colsUi.cols.leaves(!0)) e.set(t.field, t.def);
		return e;
	}
	coerce(e, n, r, i, o) {
		let s = !0, c = (t, n, i, a) => {
			r.push({
				line: e.line,
				field: t,
				value: n,
				code: i,
				message: a
			}), s = !1;
		};
		for (let [r, s] of i) {
			if (!(r in e.data)) continue;
			let i = e.data[r];
			if (typeof i == "string") {
				let l = s.type ?? "string";
				if (s.importParser) try {
					e.data[r] = s.importParser(i, o);
				} catch (e) {
					c(r, i, "parser-error", String(e.message ?? e));
				}
				else if (l === "number") {
					let t = a(i, n.locale);
					i.trim() === "" ? e.data[r] = null : t === void 0 ? c(r, i, "invalid-number", "not a number") : e.data[r] = t;
				} else if (l === "date") {
					if (i.trim() === "") e.data[r] = null;
					else {
						let a = t(i, n.dateFormats ?? ["YYYY-MM-DD"]);
						a ? e.data[r] = a : c(r, i, "invalid-date", "date does not match a configured format");
					}
				} else if (l === "boolean") {
					let t = i.trim().toLowerCase();
					[
						"true",
						"1",
						"yes"
					].includes(t) ? e.data[r] = !0 : [
						"false",
						"0",
						"no",
						""
					].includes(t) ? e.data[r] = !1 : c(r, i, "invalid-boolean", "not a boolean");
				}
			}
			if (s.validator) try {
				let t = s.validator(e.data[r], e.data);
				typeof t == "string" && c(r, e.data[r], "validator", t);
			} catch (t) {
				c(r, e.data[r], "validator-error", String(t.message ?? t));
			}
		}
		return this.fire("import-validate", {
			line: e.line,
			data: e.data,
			valid: s
		}, !1) || (s = !1), s;
	}
	plan(e, t, n, r = []) {
		let i = [], a = this.defs(), o = t.validation ?? "skipInvalid", s = /* @__PURE__ */ new Set(), c = !1;
		e.forEach((e, n) => {
			c || (i.length, this.coerce(e, t, i, a, r[n] ?? {}) || (o === "strict" ? c = !0 : o === "skipInvalid" && s.add(e)));
		});
		let l = [], u = /* @__PURE__ */ new Map(), d = e.filter((e) => !s.has(e)), f = new Set(d.map((e) => e.id).filter((e) => !!e)), p = /* @__PURE__ */ new Map(), m = 0;
		for (let e of d) {
			let n = e.id ?? `import-${e.line}-${m++}`;
			if (u.has(n)) {
				i.push({
					line: e.line,
					field: t.idField ?? "id",
					value: n,
					code: "duplicate-id",
					message: `duplicate id "${n}"`
				}), o === "strict" && (c = !0);
				continue;
			}
			let r = e.parentId ?? null;
			if (r !== null && !f.has(r) && !this.grid.getNodeById(r)) {
				if (t.orphanPolicy === "reject") {
					i.push({
						line: e.line,
						field: t.parentIdField ?? "parentId",
						value: r,
						code: "orphan",
						message: `parent "${r}" does not exist`
					}), o === "strict" && (c = !0);
					continue;
				}
				r = null;
			}
			p.set(n, r);
			let a = {
				id: n,
				parentId: r,
				level: 0,
				data: e.data,
				line: e.line
			};
			u.set(n, a), l.push(a);
		}
		let h = /* @__PURE__ */ new Set();
		for (let e of l) {
			let t = /* @__PURE__ */ new Set([e.id]), n = p.get(e.id) ?? null;
			for (; n && p.has(n);) {
				if (t.has(n)) {
					h.add(e.id);
					break;
				}
				t.add(n), n = p.get(n) ?? null;
			}
		}
		let g = l;
		if (h.size) {
			for (let e of l) h.has(e.id) && i.push({
				line: e.line,
				field: t.parentIdField ?? "parentId",
				value: e.parentId,
				code: "cycle",
				message: "parent links form a cycle"
			});
			g = l.filter((e) => !h.has(e.id)), o === "strict" && (c = !0);
		}
		let _ = new Map(g.map((e) => [e.id, e])), v = [], y = /* @__PURE__ */ new Set(), b = (e) => {
			if (y.has(e.id)) return;
			y.add(e.id);
			let t = e.parentId ? _.get(e.parentId) : void 0;
			t && (b(t), e.level = t.level + 1), v.push(e);
		};
		for (let e of g) b(e);
		let x = /* @__PURE__ */ new Map();
		for (let e of v) {
			let t = e.parentId && _.has(e.parentId) ? e.parentId : null;
			(x.get(t) ?? x.set(t, []).get(t)).push(e);
		}
		let S = [], C = (e) => {
			for (let t of x.get(e) ?? []) S.push(t), C(t.id);
		};
		C(null);
		let w = new Set(i.map((e) => e.line)), T = {
			inserted: 0,
			updated: 0,
			skipped: e.length - S.length,
			errors: w.size,
			issues: i,
			applied: !1,
			aborted: c,
			...n
		};
		return {
			rows: c ? [] : S,
			report: T
		};
	}
	async apply(e, t) {
		let n = this.grid, r = e.report, i = t.idField ?? "id", a = n.model.opt.childrenField ?? "children", o = t.mode ?? "replace";
		if (o === "replace") {
			if (n.model.opt.dataMode === "flat") {
				let t = n.model.opt.parentIdField ?? "parentId";
				n.data = e.rows.map((e) => ({
					...e.data,
					[i]: e.id,
					[t]: e.parentId
				}));
			} else {
				let t = /* @__PURE__ */ new Map(), r = [];
				for (let n of e.rows) {
					let e = {
						...n.data,
						[i]: n.id
					};
					t.set(n.id, e);
					let o = n.parentId ? t.get(n.parentId) : void 0;
					o ? (o[a] ??= []).push(e) : r.push(e);
				}
				n.data = r;
			}
			r.inserted = e.rows.length, await this.grid.updateComplete;
		} else {
			let n = new Set(e.rows.map((e) => e.id));
			for (let t of e.rows) {
				let e = this.grid.getNodeById(t.id);
				e && o === "merge" ? (this.grid.applyTransaction({ update: [{
					...e.row,
					...t.data,
					[i]: t.id
				}] }), r.updated++) : e ? (r.skipped++, r.issues.push({
					line: t.line,
					field: i,
					value: t.id,
					code: "duplicate-id",
					message: `"${t.id}" already exists`
				})) : (this.grid.applyTransaction({
					add: [{
						...t.data,
						[i]: t.id
					}],
					...t.parentId ? { parentId: t.parentId } : {}
				}), r.inserted++);
			}
			if (o === "merge" && t.deleteMissing) {
				let e = this.grid.findNodes(() => !0).map((e) => e.id).filter((e) => !n.has(e));
				e.length && this.grid.applyTransaction({ remove: e });
			}
			await this.grid.updateComplete;
		}
		r.applied = !0;
	}
	async run(e, t, n, r, i) {
		let a = this.plan(e, t, n, r);
		if (i && !a.report.aborted && await this.apply(a, t), i) {
			this.lastReport = a.report;
			let { inserted: e, updated: t, skipped: n, errors: r } = a.report;
			this.fire("import-complete", {
				inserted: e,
				updated: t,
				skipped: n,
				errors: r
			});
		}
		return {
			...a.report,
			plan: a
		};
	}
	parseJson(e) {
		if (typeof e != "string") return e;
		try {
			return JSON.parse(e);
		} catch (t) {
			let n = String(t.message ?? t), r = 1, i = 1, a = /position (\d+)/.exec(n), o = /line (\d+) column (\d+)/.exec(n);
			if (o) r = Number(o[1]), i = Number(o[2]);
			else if (a) {
				let t = e.slice(0, Number(a[1]));
				r = t.split("\n").length, i = Number(a[1]) - t.lastIndexOf("\n");
			}
			throw new l("parse-error", n, r, i);
		}
	}
	jsonRecords(e, t) {
		let r = Array.isArray(e) ? e : [e], i = t.childrenKey ?? "children", a = t.idField ?? "id", o = t.parentIdField ?? "parentId", s = t.shape && t.shape !== "auto" ? t.shape : r.some((e) => Array.isArray(c(e, i))) ? "nested" : r.some((e) => e && typeof e == "object" && o in e) ? "flat" : "nested", l = (e) => {
			let n = {};
			for (let [r, a] of Object.entries(e)) r !== i && r !== "_meta" && (n[t.fieldMap?.[r] ?? r] = a);
			return n;
		}, u = [], d = 0;
		if (s === "flat") for (let e of r) {
			d++;
			let t = l(e), r = t[a], i = t[o];
			delete t[o], delete t[a], u.push({
				line: d,
				...r == null ? {} : { id: n(r) },
				parentId: i == null || i === "" ? null : n(i),
				data: t
			});
		}
		else {
			let e = (t, r) => {
				for (let o of t) {
					d++;
					let t = l(o), s = t[a], c = s == null ? `import-${d}` : n(s);
					delete t[a], u.push({
						line: d,
						id: c,
						parentId: r,
						data: t
					});
					let f = o[i];
					Array.isArray(f) && e(f, c);
				}
			};
			e(r, null);
		}
		return {
			records: u,
			shape: s
		};
	}
	async importJson(e, t) {
		let n = this.o(t), { records: r, shape: i } = this.jsonRecords(this.parseJson(e), n), { plan: a, ...o } = await this.run(r, n, { shape: i }, [], !0);
		return o;
	}
	csvRecords(e, t) {
		let r = !t.delimiter || t.delimiter === "auto" ? o(e) : t.delimiter, a = i(e, r), s = t.hasHeader !== !1, c = this.grid.colsUi.cols.leaves(!0), l = c.find((e) => e.id === this.grid.treeField) ?? c[0], u = s ? a.shift() ?? [] : c.map((e) => e.field), f = t.idField ?? "id", p = /* @__PURE__ */ new Set([
			f,
			"ID",
			"Id",
			"id"
		]), m = /* @__PURE__ */ new Set([
			t.parentIdField ?? "parentId",
			"Parent ID",
			"parentId",
			"Parent Id"
		]), h = /* @__PURE__ */ new Set([t.levelColumnHeader ?? "Level", "level"]), g = /* @__PURE__ */ new Set(["Path", "path"]), _ = u.map((e) => p.has(e) ? "id" : m.has(e) ? "parent" : h.has(e) ? "level" : g.has(e) ? "path" : "data"), v = u.map((e) => t.columnMap?.[e] || (c.find((t) => t.field === e || t.field.toLowerCase() === e.toLowerCase() || t.def.header === e || t.def.exportHeader === e)?.field ?? e)), y = t.hierarchyMode ?? (_.includes("parent") ? "parentId" : _.includes("level") ? "level" : _.includes("path") ? "path" : "indent"), b = t.pathSeparator ?? "/", x = [], S = [], C = [], w = l?.field ?? v[0] ?? "name", T = t.indentString?.length ?? 0;
		if (y === "indent" && !T) {
			for (let e of a) {
				let t = v.indexOf(w), n = /^ +/.exec(e[t >= 0 ? t : 0] ?? "")?.[0].length ?? 0;
				n && (!T || n < T) && (T = n);
			}
			T ||= 2;
		}
		let E = [], D = /* @__PURE__ */ new Set(), O = -1;
		return a.forEach((e, r) => {
			let i = r + 1 + +!!s;
			if (e.length === 1 && e[0] === "") return;
			e.length !== u.length && C.push({
				line: i,
				field: "",
				value: e.length,
				code: "field-count",
				message: `expected ${u.length} fields, found ${e.length}`
			});
			let a = {}, o = {}, c, l, f, p;
			if (u.forEach((t, n) => {
				let r = e[n] ?? "";
				o[t] = r, _[n] === "id" ? c = r === "" ? void 0 : r : _[n] === "parent" ? l = r === "" ? null : r : _[n] === "level" ? f = Number.parseInt(r, 10) : _[n] === "path" ? p = d(r, b) : a[v[n]] = r;
			}), y === "indent") {
				let e = n(a[w]), t = /^[ \t]*/.exec(e)[0];
				f = (t.match(/\t/g) ?? []).length + Math.floor(t.replace(/\t/g, "").length / T), a[w] = e.trim();
			}
			if (y === "level" || y === "indent") {
				let e = f ?? 0;
				if (Number.isNaN(e) || e < 0 || e > O + 1) {
					C.push({
						line: i,
						field: t.levelColumnHeader ?? "Level",
						value: f,
						code: "level-jump",
						message: `level ${e} jumps from ${O}`
					});
					return;
				}
				for (; E.length && E[E.length - 1].level >= e;) E.pop();
				let n = c ?? `row-${i}`;
				x.push({
					line: i,
					id: n,
					parentId: E[E.length - 1]?.id ?? null,
					data: a
				}), S.push(o), E.push({
					id: n,
					level: e
				}), O = e;
			} else if (y === "path") {
				let e = p ?? [];
				if (!e.length) {
					C.push({
						line: i,
						field: "Path",
						value: "",
						code: "empty-path",
						message: "path is empty"
					});
					return;
				}
				let t = null;
				e.forEach((n, r) => {
					let s = e.slice(0, r + 1).join("\0");
					if (r < e.length - 1) D.has(s) || (D.add(s), x.push({
						line: i,
						id: s,
						parentId: t,
						data: { [w]: n }
					}), S.push({}));
					else {
						D.add(s);
						let e = x.find((e) => e.id === s);
						e ? Object.assign(e.data, {
							...a,
							[w]: n
						}) : (x.push({
							line: i,
							id: c ?? s,
							parentId: t,
							data: {
								...a,
								[w]: n
							}
						}), S.push(o));
					}
					t = s;
				});
			} else x.push({
				line: i,
				...c ? { id: c } : {},
				parentId: l ?? null,
				data: a
			}), S.push(o);
		}), {
			records: x,
			raws: S,
			delimiter: r,
			mode: y,
			issues: C
		};
	}
	async importCsv(e, t) {
		let n = this.o(t), r = this.csvRecords(e, n), { plan: i, ...a } = await this.run(r.records, n, {
			delimiter: r.delimiter,
			hierarchyMode: r.mode
		}, r.raws, !0);
		return a.issues.unshift(...r.issues), a.errors += r.issues.length, a;
	}
	async importPreview(e, t) {
		let n = this.o(t), r = t?.format === "json" || t?.format !== "csv" && /^\s*[[{]/.test(e), i, a = [];
		if (r) {
			let { records: t, shape: r } = this.jsonRecords(this.parseJson(e), n);
			i = await this.run(t, n, { shape: r }, [], !1);
		} else {
			let t = this.csvRecords(e, n);
			i = await this.run(t.records, n, {
				delimiter: t.delimiter,
				hierarchyMode: t.mode
			}, t.raws, !1), a = t.issues;
		}
		let { plan: o, ...s } = i;
		return s.issues.unshift(...a), s.errors += a.length, {
			...s,
			rows: o.rows.map((e) => ({
				id: e.id,
				parentId: e.parentId,
				level: e.level,
				data: e.data
			}))
		};
	}
	getImportReport(e) {
		let t = this.lastReport, n = t?.issues ?? [], r = e?.pageSize ?? 100, i = e?.page ?? 0;
		return {
			inserted: t?.inserted ?? 0,
			updated: t?.updated ?? 0,
			skipped: t?.skipped ?? 0,
			errors: t?.errors ?? 0,
			total: n.length,
			pages: Math.max(1, Math.ceil(n.length / r)),
			page: i,
			issues: n.slice(i * r, (i + 1) * r)
		};
	}
	exportImportReportCsv() {
		let t = [[
			"line",
			"field",
			"value",
			"code",
			"message"
		]];
		for (let e of this.lastReport?.issues ?? []) t.push([
			e.line,
			e.field,
			typeof e.value == "string" ? e.value : JSON.stringify(e.value) ?? "",
			e.code,
			e.message
		]);
		return e(t, { lineEnding: "lf" });
	}
}, p = /* @__PURE__ */ new WeakMap();
function m(e) {
	let t = p.get(e);
	return t || (t = new f(e), p.set(e, t)), t;
}
export { f as TreeImport, l as TreeImportError, m as get, d as treeSplitPath };
