import { d as e, g as t, m as n } from "./warui-tree-io-core.mjs";
import { i as r } from "./warui-tree-model.mjs";
// packages/components/dist/components/tree-grid/tree-print.js
var i = {
	A3: [842, 1191],
	A4: [595, 842],
	A5: [420, 595],
	Letter: [612, 792],
	Legal: [612, 1008]
}, a = 8, o = 10, s = 1e4, c = (t) => e(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
function l(e, t) {
	let n = [];
	for (let r of e.split(/(\{page\}|\{pages\}|\{title\}|\{date\})/)) if (r) {
		if (r === "{page}") n.push("counter(page)");
		else if (r === "{pages}") n.push("counter(pages)");
		else {
			let e = r === "{title}" ? t.title : r === "{date}" ? t.date : r;
			n.push("\"" + e.replace(/\\/g, "\\\\").replace(/"/g, "\\\"").replace(/\n/g, " ") + "\"");
		}
	}
	return n.join(" ") || "\"\"";
}
var u = class {
	grid;
	io;
	static properties = { printOptions: { attribute: !1 } };
	printing = !1;
	constructor(e, t) {
		this.grid = e, this.io = t;
	}
	fire(e, t, n = !1) {
		return this.grid.emit(e, t, { cancelable: n });
	}
	opts(e) {
		return {
			...this.grid.printOptions,
			...t(this.grid, n),
			...e
		};
	}
	buildHtml(e) {
		let t = this.opts(e), n = { scope: t.scope ?? (t.expandAll === !1 ? "visible" : "all") }, s = this.io.getExportRows(n.scope, n), u = new Set(t.hideColumns ?? []), d = this.grid.colsUi.cols.leaves().filter((e) => !u.has(e.id) && !u.has(e.field) && e.def.exportable !== !1), f = this.grid.getColumnLayout().widths, p = (e) => (f[e] ?? 120) * .75, [m, h] = i[t.paperSize ?? "A4"] ?? i.A4, g = t.orientation === "landscape", _ = (g ? h : m) - 72, v = d.reduce((e, t) => e + p(t.id), 0) || 1, y = o * (t.fontScale ?? 1), b = [d];
		if (t.fitToWidth && v > _) {
			let e = _ / v;
			if (y = Math.max(a, y * e), o * (t.fontScale ?? 1) * e < a) {
				let e = _ / (a / (o * (t.fontScale ?? 1))), n = d[0];
				b = [];
				let r = [n], i = p(n.id);
				for (let t of d.slice(1)) r.length > 1 && i + p(t.id) > e && (b.push(r), r = [n], i = p(n.id)), r.push(t), i += p(t.id);
				b.push(r);
			}
		}
		let x = this.grid.treeField, S = /* @__PURE__ */ new Set(), C = t.title ?? "", w = new Date(this.grid.platform.currentTime).toISOString().slice(0, 10), T = b.map((e, n) => {
			let i = e.map((e) => `<th scope="col">${c(e.def.exportHeader ?? e.def.header ?? e.field)}</th>`).join(""), a = C && (n === 0 || t.repeatTitle) ? `<tr class="print-title"><th colspan="${e.length}">${c(C)}</th></tr>` : "", o = s.map((t) => {
				S.add(t.level);
				let n = e.map((e) => {
					let n = e.def.valueGetter ? e.def.valueGetter(t.node.row) : r(t.node.row, e.field), i = e.def.format ? e.def.format(n, t.node.row) : n ?? "";
					return `<td${e.id === x ? ` class="tree lv${t.level}"` : ""}>${c(i instanceof Date ? i.toISOString() : i)}</td>`;
				}).join("");
				return `<tr data-id="${c(t.id)}">${n}</tr>`;
			}).join("");
			return `<table${n ? " class=\"continuation\"" : ""}><thead>${a}<tr>${i}</tr></thead><tbody>${o}</tbody></table>`;
		}), E = [...S].map((e) => `td.tree.lv${e}{padding-inline-start:${(e * 1.2).toFixed(1)}em}`).join(""), D = (e) => e ? l(e, {
			title: C,
			date: w
		}) : void 0, O = [D(t.headerTemplate) ? `@top-center{content:${D(t.headerTemplate)}}` : "", D(t.footerTemplate) ? `@bottom-center{content:${D(t.footerTemplate)}}` : ""].join(""), k = this.grid.layoutDirection;
		return {
			html: `<!DOCTYPE html><html${k ? ` dir="${c(k)}"` : ""}><head><meta charset="utf-8"><title>${c(C || "Tree grid")}</title><style>
:root{color-scheme:light}
@page{size:${c(t.paperSize ?? "A4")} ${g ? "landscape" : "portrait"};margin:0.5in;${O}}
body{margin:0;font:${y}pt system-ui,sans-serif;color:CanvasText;background:Canvas}
table{width:100%;border-collapse:collapse;margin-block-end:1em}
thead{display:table-header-group}
tr{break-inside:avoid;page-break-inside:avoid}
th,td{border:1px solid CanvasText;padding:2pt 4pt;text-align:start;vertical-align:top;overflow-wrap:anywhere}
th{font-weight:700}
.print-title th{border:0;text-align:start;font-size:1.3em}
table.continuation{break-before:page}
${E}
</style></head><body class="${c(["war-tree-grid-print", t.className ?? ""].join(" ").trim())}">${T.join("")}</body></html>`,
			rowCount: s.length,
			fontPt: y,
			chunks: b.length
		};
	}
	async print(e) {
		let { print: t } = await import("./warui-print2.mjs");
		return t(this, e);
	}
};
export { u as n, s as t };
