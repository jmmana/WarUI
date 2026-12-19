import { c as e, d as t, h as n, i as r, n as i, o as a, r as o } from "./warui-tree-csv.mjs";
// packages/components/dist/components/tree-grid/tree-import-parse.js
function s(e, t) {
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
function c(e, t = ["YYYY-MM-DD"]) {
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
// packages/components/dist/components/tree-grid/features/importing/importing-apply.js
function l(e, t, n) {
	let r = e, i = t.report, a = n.idField ?? "id", o = r.model.opt.childrenField ?? "children";
	if (r.model.opt.dataMode === "flat") {
		let e = r.model.opt.parentIdField ?? "parentId";
		r.data = t.rows.map((t) => ({
			...t.data,
			[a]: t.id,
			[e]: t.parentId
		}));
	} else {
		let e = /* @__PURE__ */ new Map(), n = [];
		for (let r of t.rows) {
			let t = {
				...r.data,
				[a]: r.id
			};
			e.set(r.id, t);
			let i = r.parentId ? e.get(r.parentId) : void 0;
			i ? (i[o] ??= []).push(t) : n.push(t);
		}
		r.data = n;
	}
	i.inserted = t.rows.length;
}
function u(e, t, n, r) {
	let i = t.report, a = n.idField ?? "id", o = new Set(t.rows.map((e) => e.id));
	for (let n of t.rows) {
		let t = e.getNodeById(n.id);
		t && r === "merge" ? (e.applyTransaction({ update: [{
			...t.row,
			...n.data,
			[a]: n.id
		}] }), i.updated++) : t ? (i.skipped++, i.issues.push({
			line: n.line,
			field: a,
			value: n.id,
			code: "duplicate-id",
			message: `"${n.id}" already exists`
		})) : (e.applyTransaction({
			add: [{
				...n.data,
				[a]: n.id
			}],
			...n.parentId ? { parentId: n.parentId } : {}
		}), i.inserted++);
	}
	if (r === "merge" && n.deleteMissing) {
		let t = e.findNodes(() => !0).map((e) => e.id).filter((e) => !o.has(e));
		t.length && e.applyTransaction({ remove: t });
	}
}
async function d(e, t, n) {
	let r = n.mode ?? "replace";
	r === "replace" ? l(e, t, n) : u(e, t, n, r), await e.updateComplete, t.report.applied = !0;
}
// packages/components/dist/components/tree-grid/features/importing/importing-context.js
function f(n, r) {
	return {
		...n.importOptions,
		...t(n, e),
		...r
	};
}
function p(e, t, n, r = !1) {
	return e.emit(t, n, { cancelable: r });
}
function m(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.colsUi.cols.leaves(!0)) t.set(n.field, n.def);
	return t;
}
// packages/components/dist/components/tree-grid/features/importing/importing-csv-layout.js
function h(e, t) {
	let n = t.idField ?? "id", r = /* @__PURE__ */ new Set([
		n,
		"ID",
		"Id",
		"id"
	]), i = /* @__PURE__ */ new Set([
		t.parentIdField ?? "parentId",
		"Parent ID",
		"parentId",
		"Parent Id"
	]), a = /* @__PURE__ */ new Set([t.levelColumnHeader ?? "Level", "level"]), o = /* @__PURE__ */ new Set(["Path", "path"]);
	return e.map((e) => r.has(e) ? "id" : i.has(e) ? "parent" : a.has(e) ? "level" : o.has(e) ? "path" : "data");
}
function g(e, t, n) {
	return e.map((e) => t.columnMap?.[e] || (n.find((t) => t.field === e || t.field.toLowerCase() === e.toLowerCase() || t.def.header === e || t.def.exportHeader === e)?.field ?? e));
}
function _(e, t) {
	return e.hierarchyMode ?? (t.includes("parent") ? "parentId" : t.includes("level") ? "level" : t.includes("path") ? "path" : "indent");
}
function v(e, t, n, r, i) {
	let a = i.indentString?.length ?? 0;
	if (r === "indent" && !a) {
		for (let r of e) {
			let e = t.indexOf(n), i = /^ +/.exec(r[e >= 0 ? e : 0] ?? "")?.[0].length ?? 0;
			i && (!a || i < a) && (a = i);
		}
		a ||= 2;
	}
	return a;
}
function y(e, t, n) {
	let a = !n.delimiter || n.delimiter === "auto" ? r(t) : n.delimiter, o = i(t, a), s = n.hasHeader !== !1, c = e.colsUi.cols.leaves(!0), l = c.find((t) => t.id === e.treeField) ?? c[0], u = s ? o.shift() ?? [] : c.map((e) => e.field), d = h(u, n), f = g(u, n, c), p = _(n, d), m = n.pathSeparator ?? "/", y = l?.field ?? f[0] ?? "name";
	return {
		delimiter: a,
		table: o,
		layout: {
			header: u,
			kind: d,
			fields: f,
			mode: p,
			sep: m,
			treeField: y,
			unit: v(o, f, y, p, n),
			hasHeader: s
		}
	};
}
// packages/components/dist/components/tree-grid/features/importing/importing-paths.js
var b = (e, t) => e.split("\\" + t).join(t).split("\\\\").join("\\");
function x(e, t) {
	let n = [], r = "";
	for (let i = 0; i < e.length; i++) e[i] === "\\" && (e.startsWith(t, i + 1) || e[i + 1] === "\\") ? (r += e.charAt(i) + e.charAt(i + 1), i++) : e.startsWith(t, i) ? (n.push(r), r = "", i += t.length - 1) : r += e.charAt(i);
	return n.push(r), n.map((e) => b(e, t).trim()).filter((e) => e !== "");
}
// packages/components/dist/components/tree-grid/features/importing/importing-csv-rows.js
function S(e, t, n) {
	let { header: r, kind: i, fields: a, sep: o } = t, s = {
		line: n,
		data: {},
		rawRow: {}
	};
	return r.forEach((t, n) => {
		let r = e[n] ?? "";
		s.rawRow[t] = r, i[n] === "id" ? s.id = r === "" ? void 0 : r : i[n] === "parent" ? s.parent = r === "" ? null : r : i[n] === "level" ? s.level = Number.parseInt(r, 10) : i[n] === "path" ? s.path = x(r, o) : s.data[a[n]] = r;
	}), s;
}
function C(e, t) {
	let { data: n } = e, { treeField: r, unit: i } = t, o = a(n[r]), s = /^[ \t]*/.exec(o)[0];
	e.level = (s.match(/\t/g) ?? []).length + Math.floor(s.replace(/\t/g, "").length / i), n[r] = o.trim();
}
function w(e, t, n) {
	let { line: r, data: i, rawRow: a, id: o, level: s } = e, { records: c, raws: l, issues: u, stack: d } = t, f = s ?? 0;
	if (Number.isNaN(f) || f < 0 || f > t.prevLevel + 1) {
		u.push({
			line: r,
			field: n.levelColumnHeader ?? "Level",
			value: s,
			code: "level-jump",
			message: `level ${f} jumps from ${t.prevLevel}`
		});
		return;
	}
	for (; d.length && d[d.length - 1].level >= f;) d.pop();
	let p = o ?? `row-${r}`;
	c.push({
		line: r,
		id: p,
		parentId: d[d.length - 1]?.id ?? null,
		data: i
	}), l.push(a), d.push({
		id: p,
		level: f
	}), t.prevLevel = f;
}
function T(e, t, n, r, i, a) {
	let { line: o, data: s, rawRow: c, id: l } = e, { treeField: u } = t, { records: d, raws: f, created: p } = n;
	p.add(r);
	let m = d.find((e) => e.id === r);
	m ? Object.assign(m.data, {
		...s,
		[u]: a
	}) : (d.push({
		line: o,
		id: l ?? r,
		parentId: i,
		data: {
			...s,
			[u]: a
		}
	}), f.push(c));
}
function E(e, t, n) {
	let { line: r, path: i } = e, { treeField: a } = t, { records: o, raws: s, issues: c, created: l } = n, u = i ?? [];
	if (!u.length) {
		c.push({
			line: r,
			field: "Path",
			value: "",
			code: "empty-path",
			message: "path is empty"
		});
		return;
	}
	let d = null;
	u.forEach((i, c) => {
		let f = u.slice(0, c + 1).join("\0");
		c < u.length - 1 ? l.has(f) || (l.add(f), o.push({
			line: r,
			id: f,
			parentId: d,
			data: { [a]: i }
		}), s.push({})) : T(e, t, n, f, d, i), d = f;
	});
}
// packages/components/dist/components/tree-grid/features/importing/importing-csv.js
function D(e, t, n) {
	let { delimiter: r, table: i, layout: a } = y(e, t, n), { header: o, hasHeader: s, mode: c } = a, l = {
		records: [],
		raws: [],
		issues: [],
		stack: [],
		created: /* @__PURE__ */ new Set(),
		prevLevel: -1
	};
	i.forEach((e, t) => {
		let r = t + 1 + +!!s;
		if (e.length === 1 && e[0] === "") return;
		e.length !== o.length && l.issues.push({
			line: r,
			field: "",
			value: e.length,
			code: "field-count",
			message: `expected ${o.length} fields, found ${e.length}`
		});
		let i = S(e, a, r);
		c === "indent" && C(i, a), c === "level" || c === "indent" ? w(i, l, n) : c === "path" ? E(i, a, l) : (l.records.push({
			line: r,
			...i.id ? { id: i.id } : {},
			parentId: i.parent ?? null,
			data: i.data
		}), l.raws.push(i.rawRow));
	});
	let { records: u, raws: d, issues: f } = l;
	return {
		records: u,
		raws: d,
		delimiter: r,
		mode: c,
		issues: f
	};
}
// packages/components/dist/components/tree-grid/features/importing/importing-types.js
var O = class extends Error {
	code;
	line;
	column;
	constructor(e, t, n = 0, r = 0) {
		super(t), this.code = e, this.line = n, this.column = r, this.name = "TreeImportError";
	}
};
// packages/components/dist/components/tree-grid/features/importing/importing-json.js
function k(e) {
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
		throw new O("parse-error", n, r, i);
	}
}
function A(e, t) {
	let r = t.childrenKey ?? "children", i = t.parentIdField ?? "parentId";
	return t.shape && t.shape !== "auto" ? t.shape : e.some((e) => Array.isArray(n(e, r))) ? "nested" : e.some((e) => e && typeof e == "object" && i in e) ? "flat" : "nested";
}
function j(e, t, n) {
	let r = {};
	for (let [i, a] of Object.entries(e)) i !== t && i !== "_meta" && (r[n.fieldMap?.[i] ?? i] = a);
	return r;
}
function M(e, t) {
	let n = t.childrenKey ?? "children", r = t.idField ?? "id", i = t.parentIdField ?? "parentId", o = [], s = 0;
	for (let c of e) {
		s++;
		let e = j(c, n, t), l = e[r], u = e[i];
		delete e[i], delete e[r], o.push({
			line: s,
			...l == null ? {} : { id: a(l) },
			parentId: u == null || u === "" ? null : a(u),
			data: e
		});
	}
	return o;
}
function N(e, t) {
	let n = t.childrenKey ?? "children", r = t.idField ?? "id", i = [], o = 0, s = (e, c) => {
		for (let l of e) {
			o++;
			let e = j(l, n, t), u = e[r], d = u == null ? `import-${o}` : a(u);
			delete e[r], i.push({
				line: o,
				id: d,
				parentId: c,
				data: e
			});
			let f = l[n];
			Array.isArray(f) && s(f, d);
		}
	};
	return s(e, null), i;
}
function P(e, t) {
	let n = Array.isArray(e) ? e : [e], r = A(n, t);
	return {
		records: r === "flat" ? M(n, t) : N(n, t),
		shape: r
	};
}
// packages/components/dist/components/tree-grid/features/importing/importing-coerce.js
function F(e, t, n, r, i, a, o) {
	let l = n.type ?? "string";
	if (n.importParser) try {
		e.data[t] = n.importParser(r, a);
	} catch (e) {
		o(t, r, "parser-error", String(e.message ?? e));
	}
	else if (l === "number") {
		let n = s(r, i.locale);
		r.trim() === "" ? e.data[t] = null : n === void 0 ? o(t, r, "invalid-number", "not a number") : e.data[t] = n;
	} else if (l === "date") {
		if (r.trim() === "") e.data[t] = null;
		else {
			let n = c(r, i.dateFormats ?? ["YYYY-MM-DD"]);
			n ? e.data[t] = n : o(t, r, "invalid-date", "date does not match a configured format");
		}
	} else if (l === "boolean") {
		let n = r.trim().toLowerCase();
		[
			"true",
			"1",
			"yes"
		].includes(n) ? e.data[t] = !0 : [
			"false",
			"0",
			"no",
			""
		].includes(n) ? e.data[t] = !1 : o(t, r, "invalid-boolean", "not a boolean");
	}
}
function I(e, t, n, r) {
	if (n.validator) try {
		let i = n.validator(e.data[t], e.data);
		typeof i == "string" && r(t, e.data[t], "validator", i);
	} catch (n) {
		r(t, e.data[t], "validator-error", String(n.message ?? n));
	}
}
function L(e, t, n, r, i, a) {
	let o = !0, s = (e, n, i, a) => {
		r.push({
			line: t.line,
			field: e,
			value: n,
			code: i,
			message: a
		}), o = !1;
	};
	for (let [e, r] of i) {
		if (!(e in t.data)) continue;
		let i = t.data[e];
		typeof i == "string" && F(t, e, r, i, n, a, s), I(t, e, r, s);
	}
	return p(e, "import-validate", {
		line: t.line,
		data: t.data,
		valid: o
	}, !1) || (o = !1), o;
}
// packages/components/dist/components/tree-grid/features/importing/importing-plan.js
function R(e, t, n, r, i, a) {
	let o = m(e), s = n.validation ?? "skipInvalid", c = /* @__PURE__ */ new Set();
	return t.forEach((t, l) => {
		a.aborted || L(e, t, n, r, o, i[l] ?? {}) || (s === "strict" ? a.aborted = !0 : s === "skipInvalid" && c.add(t));
	}), c;
}
function z(e, t, n, r, i) {
	let a = t.parentId ?? null;
	if (a === null || i.has(a) || e.getNodeById(a)) return a;
	if (n.orphanPolicy !== "reject") return null;
	r.push({
		line: t.line,
		field: n.parentIdField ?? "parentId",
		value: a,
		code: "orphan",
		message: `parent "${a}" does not exist`
	});
}
function B(e, t, n, r, i) {
	let a = n.validation ?? "skipInvalid", o = [], s = /* @__PURE__ */ new Map(), c = new Set(t.map((e) => e.id).filter((e) => !!e)), l = /* @__PURE__ */ new Map(), u = 0;
	for (let d of t) {
		let t = d.id ?? `import-${d.line}-${u++}`;
		if (s.has(t)) {
			r.push({
				line: d.line,
				field: n.idField ?? "id",
				value: t,
				code: "duplicate-id",
				message: `duplicate id "${t}"`
			}), a === "strict" && (i.aborted = !0);
			continue;
		}
		let f = z(e, d, n, r, c);
		if (f === void 0) {
			a === "strict" && (i.aborted = !0);
			continue;
		}
		l.set(t, f);
		let p = {
			id: t,
			parentId: f,
			level: 0,
			data: d.data,
			line: d.line
		};
		s.set(t, p), o.push(p);
	}
	return {
		rows: o,
		parentOf: l
	};
}
function V(e, t, n, r, i) {
	let a = n.validation ?? "skipInvalid", o = /* @__PURE__ */ new Set();
	for (let n of e) {
		let e = /* @__PURE__ */ new Set([n.id]), r = t.get(n.id) ?? null;
		for (; r && t.has(r);) {
			if (e.has(r)) {
				o.add(n.id);
				break;
			}
			e.add(r), r = t.get(r) ?? null;
		}
	}
	let s = e;
	if (o.size) {
		for (let t of e) o.has(t.id) && r.push({
			line: t.line,
			field: n.parentIdField ?? "parentId",
			value: t.parentId,
			code: "cycle",
			message: "parent links form a cycle"
		});
		s = e.filter((e) => !o.has(e.id)), a === "strict" && (i.aborted = !0);
	}
	return s;
}
function H(e) {
	let t = new Map(e.map((e) => [e.id, e])), n = [], r = /* @__PURE__ */ new Set(), i = (e) => {
		if (r.has(e.id)) return;
		r.add(e.id);
		let a = e.parentId ? t.get(e.parentId) : void 0;
		a && (i(a), e.level = a.level + 1), n.push(e);
	};
	for (let t of e) i(t);
	let a = /* @__PURE__ */ new Map();
	for (let e of n) {
		let n = e.parentId && t.has(e.parentId) ? e.parentId : null;
		(a.get(n) ?? a.set(n, []).get(n)).push(e);
	}
	let o = [], s = (e) => {
		for (let t of a.get(e) ?? []) o.push(t), s(t.id);
	};
	return s(null), o;
}
function U(e, t, n, r, i = []) {
	let a = [], o = { aborted: !1 }, s = R(e, t, n, a, i, o), { rows: c, parentOf: l } = B(e, t.filter((e) => !s.has(e)), n, a, o), u = H(V(c, l, n, a, o)), d = new Set(a.map((e) => e.line)), f = {
		inserted: 0,
		updated: 0,
		skipped: t.length - u.length,
		errors: d.size,
		issues: a,
		applied: !1,
		aborted: o.aborted,
		...r
	};
	return {
		rows: o.aborted ? [] : u,
		report: f
	};
}
// packages/components/dist/components/tree-grid/features/importing.js
var W = class {
	grid;
	lastReport;
	constructor(e) {
		this.grid = e;
	}
	async run(e, t, n, r, i) {
		let a = U(this.grid, e, t, n, r);
		if (i && !a.report.aborted && await d(this.grid, a, t), i) {
			this.lastReport = a.report;
			let { inserted: e, updated: t, skipped: n, errors: r } = a.report;
			p(this.grid, "import-complete", {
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
	async importJson(e, t) {
		let n = f(this.grid, t), { records: r, shape: i } = P(k(e), n), { plan: a, ...o } = await this.run(r, n, { shape: i }, [], !0);
		return o;
	}
	async importCsv(e, t) {
		let n = f(this.grid, t), r = D(this.grid, e, n), { plan: i, ...a } = await this.run(r.records, n, {
			delimiter: r.delimiter,
			hierarchyMode: r.mode
		}, r.raws, !0);
		return a.issues.unshift(...r.issues), a.errors += r.issues.length, a;
	}
	async importPreview(e, t) {
		let n = f(this.grid, t), r = t?.format === "json" || t?.format !== "csv" && /^\s*[[{]/.test(e), i, a = [];
		if (r) {
			let { records: t, shape: r } = P(k(e), n);
			i = await this.run(t, n, { shape: r }, [], !1);
		} else {
			let t = D(this.grid, e, n);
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
		let e = [[
			"line",
			"field",
			"value",
			"code",
			"message"
		]];
		for (let t of this.lastReport?.issues ?? []) e.push([
			t.line,
			t.field,
			typeof t.value == "string" ? t.value : JSON.stringify(t.value) ?? "",
			t.code,
			t.message
		]);
		return o(e, { lineEnding: "lf" });
	}
}, G = /* @__PURE__ */ new WeakMap();
function K(e) {
	let t = G.get(e);
	return t || (t = new W(e), G.set(e, t)), t;
}
export { W as TreeImport, O as TreeImportError, K as get, x as treeSplitPath };
