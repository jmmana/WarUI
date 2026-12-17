import { _ as e } from "./warui-xlsx-export.mjs";
// ../gemini-lote3/packages/core/dist/grid/json-export.js
function t(e, n, r, i = /* @__PURE__ */ new Set()) {
	if (typeof e == "string" || typeof e == "boolean") return e;
	if (typeof e == "number") return Number.isFinite(e) ? e : (r(), null);
	if (typeof e == "bigint") return String(e);
	if (e instanceof Date) return Number.isFinite(e.getTime()) ? n.dateFormat === "epoch" ? e.getTime() : e.toISOString() : null;
	if (typeof e != "object" || !e) return null;
	if (i.has(e)) return "[Circular]";
	i.add(e);
	try {
		return Array.isArray(e) ? Array.from(e, (e) => t(e, n, r, i)) : Object.fromEntries(Object.entries(e).map(([e, a]) => [e, t(a, n, r, i)]));
	} finally {
		i.delete(e);
	}
}
function n(e, t) {
	let n = Object.create(null), r = /* @__PURE__ */ new WeakSet();
	r.add(n);
	let i = (e, t, n) => {
		let r = t;
		for (let n = 2; Object.hasOwn(e, r); n++) r = `${t}_${n}`;
		e[r] = n;
	};
	for (let [a, o] of e) {
		let e = t ? a.split(".") : [a], s = e.pop() ?? a, c = n, l = !1;
		for (let t of e) {
			let e = c[t];
			if (e !== void 0 && (typeof e != "object" || !e || !r.has(e))) {
				l = !0;
				break;
			}
			if (e === void 0) {
				let e = Object.create(null);
				r.add(e), c[t] = e;
			}
			c = c[t];
		}
		l ? i(n, a, o) : i(c, s, o);
	}
	return n;
}
function r(r, i, a, o) {
	let s = i.json ?? {}, c = r.getColumns().filter(({ exportable: e }) => e !== !1), l = /* @__PURE__ */ new Set(), u = c.map((e) => {
		let t = s.keyField === "header" ? e.exportHeader ?? e.header ?? e.id : e.field ?? e.id, n = t;
		for (let e = 2; l.has(n); e++) n = `${t}_${e}`;
		return l.add(n), n;
	}), d = c.map(() => /* @__PURE__ */ new Set());
	return {
		columns: c,
		keys: u,
		types: d,
		map: (l) => {
			let f = c.map((n, c) => {
				let f = null;
				try {
					let a = r.getCellValue(l, n.id), u = e({
						row: l,
						column: n,
						value: a,
						format: "json"
					}, i.valueMode ?? "raw");
					if (f = t(u, s, () => o(n.id)), f !== null) {
						let e = u instanceof Date ? "date" : Array.isArray(f) ? "array" : typeof f;
						d[c]?.add(e);
					}
				} catch (e) {
					a(n.id, e);
				}
				return [u[c] ?? n.id, f];
			});
			return s.shape === "arrays" ? f.map(([, e]) => e) : n(f, s.nested === !0 && s.keyField !== "header");
		}
	};
}
function i(e, t, n, i, a) {
	let o = t.json ?? {}, { columns: s, keys: c, types: l, map: u } = r(e, t, n, i), d = a ?? e.getVisibleRows(), f = d.map((e, n) => (t.signal?.throwIfAborted(), t.progress?.(n + 1, d.length), u(e))), p = s.map((e, t) => {
		let n = l[t];
		return {
			id: e.id,
			header: e.exportHeader ?? e.header ?? e.id,
			key: c[t],
			type: n?.size === 1 ? [...n][0] : n?.size ? "mixed" : "null"
		};
	}), m = t.fileName?.trim() || "export";
	return {
		fileName: /\.json$/iu.test(m) ? m : `${m}.json`,
		text: JSON.stringify(o.includeSchema ? {
			schema: p,
			rows: f
		} : f, null, o.indent ?? 2)
	};
}
function a(e) {
	return `${JSON.stringify(e)}\n`;
}
function o(e, t, n, i, o) {
	let { map: s } = r(e, n, i, o), c = "";
	t.forEach((e, r) => {
		n.signal?.throwIfAborted(), n.progress?.(r + 1, t.length), c += a(s(e));
	});
	let l = n.fileName?.trim() || "export";
	return {
		fileName: /\.(?:jsonl|ndjson)$/iu.test(l) ? l : `${l}.jsonl`,
		text: c
	};
}
// ../gemini-lote3/packages/core/dist/grid/export-output.js
var s = class extends Error {
	name = "ExportCancelledError";
	constructor(e = "The export was cancelled by an exportStart listener.") {
		super(e);
	}
}, c = {
	csv: "text/csv;charset=utf-8",
	json: "application/json",
	xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
	pdf: "application/pdf",
	print: "text/html;charset=utf-8",
	html: "text/html;charset=utf-8"
}, l = /* @__PURE__ */ new Set([
	"pdf",
	"html",
	"print",
	"json"
]);
function u(e) {
	if (typeof window > "u" || typeof URL > "u") return !1;
	let t = URL.createObjectURL(e), n = window.open(t, "_blank"), r = () => URL.revokeObjectURL(t);
	return n ? (n.opener = null, n.addEventListener("load", r, { once: !0 }), setTimeout(r, 6e4), !0) : (r(), !1);
}
var d = 65536;
function f() {
	return new DOMException("The export was aborted.", "AbortError");
}
function p(e, t) {
	if (typeof document > "u" || typeof URL > "u") return !1;
	let n = URL.createObjectURL(e), r = document.createElement("a");
	r.href = n, r.download = t, r.rel = "noopener";
	try {
		r.click();
	} finally {
		setTimeout(() => URL.revokeObjectURL(n), 0);
	}
	return !0;
}
function* m(e) {
	for (let t = 0; t < e.length;) {
		let n = Math.min(e.length, t + d), r = e.charCodeAt(n - 1);
		n < e.length && r >= 55296 && r <= 56319 && n--, yield e.slice(t, n), t = n;
	}
}
async function h(e, t) {
	let n = performance.now(), r = { ...t.options }, { format: i } = t, a = [], o = !1, h = r.scope, g = (t) => {
		let n = r.signal?.aborted || t instanceof DOMException && t.name === "AbortError" ? "aborted" : t instanceof s ? "cancelled" : "failed", a = n === "aborted" ? f() : t;
		throw e.events.emit("exportError", {
			error: a,
			reason: n,
			format: i
		}), a;
	};
	try {
		if (r.signal?.aborted) throw f();
		let g = [], _ = {
			format: i,
			scope: h,
			options: r,
			get defaultPrevented() {
				return o;
			},
			preventDefault() {
				o = !0;
			},
			waitUntil(e) {
				g.push(e);
			}
		}, v = e.events.emitCollect("exportStart", _);
		if (v.errors.length) throw v.errors[0];
		if (await Promise.all([...g, ...v.pending]), o) throw new s();
		if (r.signal?.aborted) throw f();
		h = r.scope;
		let y = t.totalRows(r), b = -1, x = (t, n) => {
			let r = n ? Math.floor(t / n * 100) : 100;
			t !== n && r < b + 5 || (b = r, e.events.emit("exportProgress", {
				format: i,
				processedRows: t,
				totalRows: n,
				percent: r
			}));
		}, S = r.progress;
		r.progress = (e, t) => {
			S?.(e, t), x(e, t);
		};
		let C = await t.produce(r, (e, t) => {
			a.push({
				code: e,
				...t !== void 0 && { columnId: t }
			});
		});
		if (r.signal?.aborted) throw f();
		y === 0 && x(0, 0);
		let w = r.mimeType ?? C.mimeType ?? c[i] ?? "application/octet-stream", T = r.output ?? "download", E = C.bytes ?? (C.text === void 0 ? "" : C.text), D = () => new Blob([E], { type: w }), O = {
			fileName: C.fileName,
			mimeType: w,
			rowCount: C.rowCount
		}, k;
		if (T === "string") {
			if (C.text === void 0) throw TypeError(`The "string" output is not available for the binary "${i}" format. Use "blob", "download" or "callback".`);
			k = {
				...O,
				text: C.text,
				warnings: a
			};
		} else if (T === "callback") {
			let e = r.onChunk;
			if (!e) throw TypeError("The \"callback\" output requires an onChunk function.");
			let t = C.bytes ? Array.from({ length: Math.max(1, Math.ceil(C.bytes.length / d)) }, (e, t) => C.bytes.subarray(t * d, (t + 1) * d)) : [...m(C.text ?? "")];
			t.length || t.push("");
			for (let [n, i] of t.entries()) {
				if (r.signal?.aborted) throw f();
				await e(i, {
					index: n,
					last: n === t.length - 1
				});
			}
			k = {
				...O,
				warnings: a
			};
		} else if (T === "blob") k = {
			...O,
			blob: D(),
			warnings: a
		};
		else if (T === "tab") {
			let t = D(), n = !1;
			l.has(i) ? (n = (e.openTab ?? u)(t, C.fileName), n || a.push({ code: "popup-blocked" })) : a.push({ code: "preview-unsupported" }), n || (e.download ?? p)(t, C.fileName) || a.push({ code: "download-unavailable" }), k = {
				...O,
				blob: t,
				warnings: a
			};
		} else {
			let t = D();
			(e.download ?? p)(t, C.fileName) || a.push({ code: "download-unavailable" }), k = {
				...O,
				blob: t,
				warnings: a
			};
		}
		return e.events.emit("exportComplete", {
			format: i,
			scope: h,
			fileName: C.fileName,
			output: T,
			rowCount: C.rowCount,
			durationMs: Math.max(0, performance.now() - n),
			warnings: a
		}), k;
	} catch (e) {
		return g(e);
	}
}
export { i as a, h as i, p as n, o, c as r, r as s, s as t };
