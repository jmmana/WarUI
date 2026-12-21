import { r as e, t } from "./warui-pivot-export-csv.mjs";
// packages/components/dist/components/pivot-grid/pivot-export-json.js
function n(e, t) {
	let n = (e.headers.length ? (e.headers[e.headers.length - 1] ?? []).slice(e.labelCols) : []).map((t, n) => e.headers.map((t) => t[e.labelCols + n] ?? "").filter(Boolean)), r = [];
	for (let i of t) i.values.forEach((t, a) => r.push({
		rowPath: i.path,
		columnPath: n[a] ?? [],
		field: e.fieldIds[i.valueIdx[a] ?? 0] ?? "",
		value: t,
		kind: i.kind
	}));
	return { cells: r };
}
function r(e) {
	let t = [], n = /* @__PURE__ */ new Map(), r = (e) => {
		let i = e.join("\0"), a = n.get(i);
		if (a) return a;
		let o = {
			label: e[e.length - 1] ?? "",
			kind: "subtotal",
			values: [],
			children: []
		};
		n.set(i, o);
		let s = e.length > 1 ? r(e.slice(0, -1)) : void 0;
		return (s ? s.children : t).push(o), o;
	};
	for (let n of e) {
		if (!n.path.length) {
			t.push({
				label: n.labels.find(Boolean) ?? "",
				kind: n.kind,
				values: n.values,
				children: []
			});
			continue;
		}
		let e = r(n.path);
		e.kind = n.kind, e.values = n.values;
	}
	return { rows: t };
}
function i(e, t, i, a = e.rows) {
	let o = t.shape ?? "flat";
	if (o === "state") return i;
	let s = o === "flat" ? n(e, a) : o === "tree" ? r(a) : {};
	return t.includeConfig ? {
		config: i,
		...s
	} : s;
}
// packages/components/dist/components/pivot-grid/pivot-export-chunks.js
async function a(e, t, n, r, i) {
	let a = Math.max(1, t);
	r(0);
	for (let t = 0; t < e; t += a) {
		if (n?.aborted) throw new DOMException("Export aborted", "AbortError");
		i(t, Math.min(e, t + a)), r(Math.min(1, (t + a) / Math.max(1, e))), await new Promise((e) => setTimeout(e, 0));
	}
	if (n?.aborted) throw new DOMException("Export aborted", "AbortError");
	r(1);
}
// packages/components/dist/components/pivot-grid/features/exporting.js
function o(e, t) {
	t.headers.forEach((n, r) => {
		let i = {
			row: r,
			cells: n
		};
		e.emit("export-header", i), t.headers[r] = i.cells;
	});
}
function s(e, t, n, r) {
	let i = {
		index: n,
		labels: t.labels,
		kind: t.kind,
		path: t.path,
		skip: !1
	};
	return e.emit("export-row", i), !i.skip && (t.values.forEach((i, a) => {
		let o = r === "formatted" ? t.formatted[a] : t.values[a], s = {
			value: o,
			row: n,
			column: a,
			kind: t.kind,
			path: t.path,
			formatted: t.formatted[a]
		};
		e.emit("export-cell", s), s.value !== o && (t.values[a] = s.value, t.formatted[a] = String(s.value ?? ""));
	}), !0);
}
async function c(e, t, n, r, i) {
	let o = [];
	return await a(t.rows.length, r.chunkSize ?? 500, r.signal, (t) => e.emit("export-progress", {
		format: n,
		fraction: t
	}), (n, r) => {
		for (let a = n; a < r; a++) {
			let n = t.rows[a];
			s(e, n, a, i) && o.push(n);
		}
	}), o;
}
async function l(e, t, n, r, i) {
	let a = e.xlsxOptions ?? {}, { createXlsx: o } = await import("./warui-pivot-export-binary.mjs"), s = o({
		...r,
		formats: r.formats
	}, {
		...a,
		formatMapping: {
			...n.formatMapping,
			...a.formatMapping
		},
		exportConditionalFormats: a.exportConditionalFormats ?? n.includeConditionalFormatting
	}, {
		rules: e.conditionalRules.filter((e) => e.enabled !== !1).map((e, t) => ({
			id: e.id ?? `rule-${t}`,
			type: e.type,
			...e.type === "threshold" ? {
				operator: e.operator,
				...e.value === void 0 ? {} : { value: e.value },
				...e.value2 === void 0 ? {} : { value2: e.value2 }
			} : {}
		})),
		config: t.configRows(),
		source: a.includeSourceData ? t.sourceRows() : []
	}, i);
	return e.lastXlsx = s, s.bytes;
}
async function u(e, n, r, a, o, s) {
	if (r === "csv") {
		let n = e.csvOptions ?? {};
		return t(o, {
			...n,
			valueMode: n.valueMode ?? a.valueMode ?? "formatted"
		}, s);
	}
	if (r === "xlsx") return l(e, n, a, o, s);
	if (r === "json") {
		let t = e.jsonOptions ?? {}, n = t.shape ?? "flat";
		return i(o, {
			...t,
			shape: n
		}, n === "state" || t.includeConfig ? e.getPivotState() : void 0, s);
	}
	let c = e.pdfOptions ?? {}, { createPdf: u } = await import("./warui-pivot-export-binary.mjs"), d = u(o, {
		...c,
		title: o.title
	}, /* @__PURE__ */ new Date(), s);
	return e.lastPdf = d, d.bytes;
}
function d(e, t) {
	return typeof t == "string" || t instanceof Uint8Array ? t : e.jsonOptions?.pretty ? JSON.stringify(t, null, 2) : JSON.stringify(t);
}
function f(e, t) {
	let n = typeof e == "string" ? new TextEncoder().encode(e) : e, r = "";
	for (let e of n) r += String.fromCharCode(e);
	return `data:${t};base64,${btoa(r)}`;
}
function p(e, t) {
	let n = {
		data: t.data,
		fileName: t.fileName,
		mimeType: t.mimeType,
		format: t.format,
		durationMs: performance.now() - t.started,
		rows: t.keep.length,
		warnings: t.warnings,
		...t.blob ? { blob: t.blob } : {}
	};
	return e.emit("after-export", {
		blob: t.blob,
		fileName: t.fileName,
		format: t.format,
		durationMs: n.durationMs,
		result: n
	}), n;
}
async function m(t, n, r, i, a, s, l, m) {
	try {
		let h = t.xlsxOptions ?? {}, g = await n.exportTable(i, m, r === "xlsx" && !!h.exportConditionalFormats);
		o(n, g);
		let _ = await c(n, g, r, i, r === "csv" ? t.csvOptions?.valueMode ?? i.valueMode ?? "formatted" : "raw");
		i.useWorker && !t.worker?.url && m.push("No workerUrl; the export ran on the main thread in chunks.");
		let v = await u(t, n, r, i, g, _), y = e[r], b = d(t, v), x = typeof Blob > "u" ? void 0 : new Blob([b], { type: y }), S = a.download === !1 ? "return" : i.delivery ?? "download";
		return S === "download" && x && n.download(x, l), p(n, {
			data: S === "dataUrl" ? f(b, y) : v,
			fileName: l,
			mimeType: y,
			format: r,
			started: s,
			keep: _,
			warnings: m,
			blob: x
		});
	} catch (e) {
		throw n.emit("export-error", {
			format: r,
			error: e,
			aborted: e?.name === "AbortError"
		}), e;
	}
}
export { m as createExportResult, m as finishExport };
