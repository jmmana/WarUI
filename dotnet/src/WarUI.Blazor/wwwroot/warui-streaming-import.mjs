import { i as e, n as t, r as n, t as r, yieldToMain as i } from "./warui-streaming-export.mjs";
import { a, i as o, n as s, r as c } from "./warui-type-inference.mjs";
// ../gemini-lote3/packages/core/dist/grid/import-validation.js
function l(e, t, n) {
	if (!t) return e;
	if (t === "string") return e instanceof Date ? Number.isFinite(e.getTime()) ? e.toISOString() : void 0 : String(e);
	if (t === "number") return typeof e == "number" && Number.isFinite(e) ? e : void 0;
	if (t === "boolean") return typeof e == "boolean" ? e : !n && e === 1 ? !0 : !n && e === 0 ? !1 : void 0;
	if (e instanceof Date) return Number.isFinite(e.getTime()) ? e : void 0;
	if (typeof e == "number") {
		let t = new Date(e);
		return Number.isFinite(t.getTime()) ? t : void 0;
	}
}
function u(e, t, n) {
	return e === null ? null : typeof e == "string" ? d(e, t, n) : l(e, t.importType, n);
}
function d(e, t, n) {
	let r = t.importType;
	if (!r || r === "string") return e;
	let i = n ? e : e.trim();
	if (r === "number" && (t.decimalSeparator || t.locale)) {
		let e = s(t.locale ?? "en-US");
		return a(i, t.decimalSeparator ?? e.decimal, t.groupingSeparator ?? e.group);
	}
	if (r === "date" && t.dateFormat) return o(i, t.dateFormat);
	if (r === "number" && /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/iu.test(i)) {
		let e = Number(i);
		if (Number.isFinite(e)) return e;
	}
	if (r === "boolean") {
		let e = n ? i : i.toLowerCase();
		if (e === "true" || !n && e === "1") return !0;
		if (e === "false" || !n && e === "0") return !1;
		if (!n) {
			let n = c(e);
			if (n !== void 0 && t.booleanFormat) return n;
		}
	}
	if (r === "date" && /^\d{4}-\d{2}-\d{2}(?:T.*)?$/u.test(i)) {
		let e = new Date(i), t = new Date(i.slice(0, 10));
		if (Number.isFinite(e.getTime()) && Number.isFinite(t.getTime()) && t.toISOString().slice(0, 10) === i.slice(0, 10)) return e;
	}
}
function f(e) {
	if (e !== null) return e instanceof Date ? e.getTime() : e;
}
function p(e, t) {
	return new Map(e.filter(({ unique: e }) => e).map((e) => {
		let n = e.field ?? e.id;
		return [e.id, new Set(t?.map((e) => f(e[n])))];
	}));
}
async function m(e, t, n, r = p(e, n.existingRows)) {
	let i = new Map(t.mapping.flatMap((e, t) => e === null ? [] : [[e, t]])), a = [], o = t.rows.map(() => []), s = (e, n, r) => {
		o[e]?.push({
			line: t.sourceLines[e] ?? e + 1,
			column: n,
			message: r
		});
	};
	t.rows.forEach((t, o) => {
		let c = e.flatMap((e) => {
			let a = i.get(e.id), c = a === void 0 ? void 0 : t[a];
			if (e.required && (c == null || typeof c == "string" && c.trim() === "") && s(o, e.id, "Value is required."), c === void 0) return [];
			let l = u(c, e, n.strict === !0);
			l === void 0 ? s(o, e.id, `Expected ${e.importType ?? "a valid value"}.`) : typeof l == "number" && (e.min !== void 0 && l < e.min || e.max !== void 0 && l > e.max) && s(o, e.id, "Value is outside the allowed range.");
			let d = r.get(e.id), p = f(l);
			return d && p !== void 0 && (d.has(p) && s(o, e.id, "Value must be unique."), d.add(p)), [[e.field ?? e.id, l ?? c]];
		});
		a.push(Object.fromEntries(c));
	});
	let c = 0, l = n.concurrency ?? 4, d = Number.isFinite(l) ? Math.max(1, Math.min(16, Math.floor(l))) : 4;
	return await Promise.all(Array.from({ length: Math.min(a.length, d) }, async () => {
		for (; c < a.length;) {
			let t = c++, n = a[t];
			if (n) {
				for (let r of e) if (r.validate) try {
					let e = await r.validate(n[r.field ?? r.id] ?? void 0, n);
					e && s(t, r.id, e);
				} catch (e) {
					s(t, r.id, e instanceof Error ? e.message : "Validation failed.");
				}
			}
		}
	})), {
		rows: a,
		issues: o
	};
}
// ../gemini-lote3/packages/core/dist/grid/streaming-import.js
async function* h(e, t) {
	if (typeof e == "string") {
		let n = new TextEncoder();
		for (let r = 0; r < e.length;) {
			let i = Math.min(e.length, r + t), a = e.charCodeAt(i - 1);
			i < e.length && a >= 55296 && a <= 56319 && i--, yield n.encode(e.slice(r, i)), r = i;
		}
		return;
	}
	if (e instanceof ArrayBuffer || e instanceof Uint8Array) {
		let n = e instanceof Uint8Array ? e : new Uint8Array(e);
		for (let e = 0; e < n.length; e += t) yield n.slice(e, e + t);
		return;
	}
	let n = (typeof e.stream == "function" ? e.stream() : e).getReader();
	try {
		for (;;) {
			let { done: e, value: t } = await n.read();
			if (e) return;
			t?.length && (yield t);
		}
	} finally {
		await n.cancel().catch(() => void 0), n.releaseLock();
	}
}
function g(e) {
	if (typeof e != "string") return e instanceof ArrayBuffer ? e.byteLength : e instanceof Uint8Array ? e.length : typeof e.size == "number" ? e.size : void 0;
}
function _(e) {
	let t = e, n = typeof t.name == "string" ? t.name.toLowerCase() : "", r = typeof t.type == "string" ? t.type.toLowerCase() : "";
	return /\.(jsonl|ndjson)$/u.test(n) || /ndjson|jsonl|json-seq/u.test(r) ? "jsonl" : "csv";
}
function v() {
	return new DOMException("The import was aborted.", "AbortError");
}
var y = 0;
async function b(a, o, s = {}) {
	let c = o.now ?? (() => performance.now()), l = c(), u = s.onInvalid ?? "skip";
	if (u === "reject" && !(typeof a == "string" || a instanceof ArrayBuffer || a instanceof Uint8Array) && typeof a.stream != "function") throw TypeError("onInvalid \"reject\" reads the input twice (validate, then commit); pass a Blob, string or buffer instead of a ReadableStream.");
	let d = s.format ?? _(a), f = Math.max(1, Math.floor(s.batchSize ?? 5e3)), b = Math.max(1024, Math.floor(s.readChunkBytes ?? 1048576)), x = Math.max(0, Math.floor(s.maxReportedErrors ?? 1e3)), S = s.totalBytes ?? g(a), C = s.createWorker ?? o.createWorker, w = s.columns ?? o.columns, T = !1, E = async (g) => {
		let _ = [], E = Object.create(null), D = Object.create(null), O = 0, k = 0, A = 0, j = 0, M = 0, N = 0, P = 0, F = 0, I = 0, L = (e) => {
			O++, E[e.column] = (E[e.column] ?? 0) + 1, D[e.message] = (D[e.message] ?? 0) + 1, _.length < x && _.push(e);
		}, R = p(w, s.existingRows), z, B = [], V = async () => {
			if (!B.length) return;
			let t = B;
			B = [], I = Math.max(I, t.length);
			let n, r;
			if (d === "jsonl") {
				let e = /* @__PURE__ */ new Map();
				for (let n of t) if ("object" in n) for (let t of Object.keys(n.object)) e.has(t) || e.set(t, e.size);
				n = [...e.keys()], r = t.map((e) => "object" in e ? n.map((t) => Object.hasOwn(e.object, t) ? e.object[t] ?? null : null) : []);
			} else {
				let e = Math.max(z?.length ?? 0, ...t.map((e) => "values" in e ? e.values.length : 0));
				n = z ?? Array.from({ length: e }, (e, t) => `Column ${t + 1}`), r = t.map((e) => "values" in e ? [...e.values] : []);
			}
			let a = t.map(({ line: e }) => e), { mapping: f } = e(w, {
				headers: n,
				rows: r,
				sourceLines: a
			}, s, d === "jsonl" ? "JSON Lines" : "CSV"), p = await m(w, {
				rows: r,
				mapping: f,
				sourceLines: a
			}, s, R), h = [];
			p.rows.forEach((e, t) => {
				let n = p.issues[t] ?? [];
				n.forEach(L), n.length ? (A++, u === "skip" ? j++ : h.push(e)) : (k++, h.push(e));
			}), N += t.length, P++, g && h.length && (await o.commit(h, {
				batch: P,
				firstLine: a[0] ?? 0,
				first: M === 0
			}), M += h.length);
			let _ = c() - l, y = S === void 0 ? void 0 : S === 0 ? 100 : Math.min(100, Math.floor(F / S * 100));
			if (s.onProgress?.({
				phase: g ? "commit" : "validate",
				processedRows: N,
				committedRows: M,
				bytesRead: F,
				batch: P,
				...S !== void 0 && { totalBytes: S },
				...y !== void 0 && { percent: y },
				...S !== void 0 && F > 0 && { etaMs: Math.max(0, Math.round(_ / F * (S - F))) }
			}), await i(), s.signal?.aborted) throw v();
		}, H = async (e) => {
			for (let t of e) "error" in t ? (A++, j++, L({
				line: t.line,
				column: "",
				message: t.error
			})) : d === "csv" && z === void 0 && s.hasHeader !== !1 && "values" in t ? z = t.values.map((e) => String(e ?? "")) : (B.push(t), B.length >= f && await V());
		}, U = ++y, W;
		if (s.useWorker && C) try {
			W = t(C());
		} catch {
			W = void 0;
		}
		W ??= r(), T = W.inWorker;
		try {
			if (s.signal?.aborted) throw v();
			await W.request({
				type: "decode-begin",
				job: U,
				spec: {
					format: d,
					...s.delimiter !== void 0 && { delimiter: s.delimiter },
					...s.encoding !== void 0 && { encoding: s.encoding }
				}
			});
			let e = 0;
			for await (let t of h(a, b)) {
				if (s.signal?.aborted) throw v();
				F += t.length;
				let r = await W.request({
					type: "decode-bytes",
					job: U,
					seq: ++e,
					bytes: t
				}, W.inWorker ? n(t) : []);
				r.type === "records" && await H(r.records);
			}
			let t = await W.request({
				type: "decode-end",
				job: U,
				seq: ++e
			});
			t.type === "records" && await H(t.records), await V();
		} finally {
			W.close(U);
		}
		if (s.signal?.aborted) throw v();
		return {
			report: {
				validCount: k,
				invalidCount: A,
				skippedCount: j,
				errorCount: O,
				errors: _,
				truncatedErrors: O > _.length,
				byColumn: { ...E },
				byMessage: { ...D }
			},
			committed: M,
			batches: P,
			bytesRead: F,
			peak: I
		};
	}, D = await E(u !== "reject");
	return u === "reject" && (D = D.report.invalidCount === 0 ? await E(!0) : {
		...D,
		report: {
			...D.report,
			skippedCount: D.report.validCount + D.report.invalidCount
		}
	}), {
		report: D.report,
		committedRows: D.committed,
		batches: D.batches,
		bytesRead: D.bytesRead,
		durationMs: Math.max(0, c() - l),
		worker: T,
		peakBatchRows: D.peak
	};
}
export { b as streamImport };
