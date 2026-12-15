import { a as e, i as t, r as n, t as r } from "./warui-pivot-export.mjs";
// packages/components/dist/components/pivot-grid/features/exporting.js
async function i(i, a, o, s, c, l, u, d) {
	try {
		let f = i.xlsxOptions ?? {}, p = await a.exportTable(s, d, o === "xlsx" && !!f.exportConditionalFormats);
		p.headers.forEach((e, t) => {
			let n = {
				row: t,
				cells: e
			};
			a.emit("export-header", n), p.headers[t] = n.cells;
		});
		let m = [], h = o === "csv" ? i.csvOptions?.valueMode ?? s.valueMode ?? "formatted" : "raw";
		await e(p.rows.length, s.chunkSize ?? 500, s.signal, (e) => a.emit("export-progress", {
			format: o,
			fraction: e
		}), (e, t) => {
			for (let n = e; n < t; n++) {
				let e = p.rows[n], t = {
					index: n,
					labels: e.labels,
					kind: e.kind,
					path: e.path,
					skip: !1
				};
				a.emit("export-row", t), t.skip || (e.values.forEach((t, r) => {
					let i = h === "formatted" ? e.formatted[r] : e.values[r], o = {
						value: i,
						row: n,
						column: r,
						kind: e.kind,
						path: e.path,
						formatted: e.formatted[r]
					};
					a.emit("export-cell", o), o.value !== i && (e.values[r] = o.value, e.formatted[r] = String(o.value ?? ""));
				}), m.push(e));
			}
		}), s.useWorker && !i.worker?.url && d.push("No workerUrl; the export ran on the main thread in chunks.");
		let g;
		if (o === "csv") {
			let e = i.csvOptions ?? {};
			g = n(p, {
				...e,
				valueMode: e.valueMode ?? s.valueMode ?? "formatted"
			}, m);
		} else if (o === "xlsx") {
			let { buildXlsx: e } = await import("./warui-pivot-export-binary.mjs"), t = e({
				...p,
				formats: p.formats
			}, {
				...f,
				formatMapping: {
					...s.formatMapping,
					...f.formatMapping
				},
				exportConditionalFormats: f.exportConditionalFormats ?? s.includeConditionalFormatting
			}, {
				rules: i.conditionalRules.filter((e) => e.enabled !== !1).map((e, t) => ({
					id: e.id ?? `rule-${t}`,
					type: e.type,
					...e.type === "threshold" ? {
						operator: e.operator,
						...e.value === void 0 ? {} : { value: e.value },
						...e.value2 === void 0 ? {} : { value2: e.value2 }
					} : {}
				})),
				config: a.configRows(),
				source: f.includeSourceData ? a.sourceRows() : []
			}, m);
			g = t.bytes, i.lastXlsx = t;
		} else if (o === "json") {
			let e = i.jsonOptions ?? {}, n = e.shape ?? "flat";
			g = t(p, {
				...e,
				shape: n
			}, n === "state" || e.includeConfig ? i.getPivotState() : void 0, m);
		} else {
			let e = i.pdfOptions ?? {}, { buildPdf: t } = await import("./warui-pivot-export-binary.mjs"), n = t(p, {
				...e,
				title: p.title
			}, /* @__PURE__ */ new Date(), m);
			g = n.bytes, i.lastPdf = n;
		}
		let _ = r[o], v = typeof g == "string" || g instanceof Uint8Array ? g : i.jsonOptions?.pretty ? JSON.stringify(g, null, 2) : JSON.stringify(g), y = typeof Blob > "u" ? void 0 : new Blob([v], { type: _ }), b = c.download === !1 ? "return" : s.delivery ?? "download";
		b === "download" && y && a.download(y, u);
		let x = g;
		if (b === "dataUrl") {
			let e = typeof v == "string" ? new TextEncoder().encode(v) : v, t = "";
			for (let n of e) t += String.fromCharCode(n);
			x = `data:${_};base64,${btoa(t)}`;
		}
		let S = {
			data: x,
			fileName: u,
			mimeType: _,
			format: o,
			durationMs: performance.now() - l,
			rows: m.length,
			warnings: d,
			...y ? { blob: y } : {}
		};
		return a.emit("after-export", {
			blob: y,
			fileName: u,
			format: o,
			durationMs: S.durationMs,
			result: S
		}), S;
	} catch (e) {
		throw a.emit("export-error", {
			format: o,
			error: e,
			aborted: e?.name === "AbortError"
		}), e;
	}
}
export { i as finishExport };
