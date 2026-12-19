import { d as e, h as t, l as n, o as r } from "./warui-tree-csv.mjs";
// packages/components/dist/components/tree-grid/tree-print.js
var i = {
	A3: [842, 1191],
	A4: [595, 842],
	A5: [420, 595],
	Letter: [612, 792],
	Legal: [612, 1008]
}, a = 8, o = 10, s = 1e4, c = (e) => r(e).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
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
	opts(t) {
		return {
			...this.grid.printOptions,
			...e(this.grid, n),
			...t
		};
	}
	buildHtml(e) {
		let t = this.opts(e), n = { scope: t.scope ?? (t.expandAll === !1 ? "visible" : "all") }, r = this.io.getExportRows(n.scope, n), a = new Set(t.hideColumns ?? []), o = this.grid.colsUi.cols.leaves().filter((e) => !a.has(e.id) && !a.has(e.field) && e.def.exportable !== !1), s = this.grid.getColumnLayout().widths, c = (e) => (s[e] ?? 120) * .75, [l, u] = i[t.paperSize ?? "A4"] ?? i.A4, d = (t.orientation === "landscape" ? u : l) - 72, f = o.reduce((e, t) => e + c(t.id), 0) || 1, { font: p, groups: m } = this.fitColumns(o, t, c, d, f), h = this.grid.treeField, g = /* @__PURE__ */ new Set(), _ = t.title ?? "", v = new Date(this.grid.platform.currentTime).toISOString().slice(0, 10), y = m.map((e, n) => this.renderTable(e, n, r, t, {
			title: _,
			treeId: h,
			levels: g
		}));
		return {
			html: this.renderDocument(t, {
				title: _,
				date: v,
				tables: y,
				font: p,
				levels: g
			}),
			rowCount: r.length,
			fontPt: p,
			chunks: m.length
		};
	}
	fitColumns(e, t, n, r, i) {
		let s = o * (t.fontScale ?? 1), c = [e];
		if (t.fitToWidth && i > r) {
			let l = r / i;
			if (s = Math.max(a, s * l), o * (t.fontScale ?? 1) * l < a) {
				let i = r / (a / (o * (t.fontScale ?? 1))), s = e[0];
				c = [];
				let l = [s], u = n(s.id);
				for (let t of e.slice(1)) l.length > 1 && u + n(t.id) > i && (c.push(l), l = [s], u = n(s.id)), l.push(t), u += n(t.id);
				c.push(l);
			}
		}
		return {
			font: s,
			groups: c
		};
	}
	renderTable(e, n, r, i, a) {
		let { title: o, treeId: s, levels: l } = a, u = e.map((e) => `<th scope="col">${c(e.def.exportHeader ?? e.def.header ?? e.field)}</th>`).join(""), d = o && (n === 0 || i.repeatTitle) ? `<tr class="print-title"><th colspan="${e.length}">${c(o)}</th></tr>` : "", f = r.map((n) => {
			l.add(n.level);
			let r = e.map((e) => {
				let r = e.def.valueGetter ? e.def.valueGetter(n.node.row) : t(n.node.row, e.field), i = e.def.format ? e.def.format(r, n.node.row) : r ?? "";
				return `<td${e.id === s ? ` class="tree lv${n.level}"` : ""}>${c(i instanceof Date ? i.toISOString() : i)}</td>`;
			}).join("");
			return `<tr data-id="${c(n.id)}">${r}</tr>`;
		}).join("");
		return `<table${n ? " class=\"continuation\"" : ""}><thead>${d}<tr>${u}</tr></thead><tbody>${f}</tbody></table>`;
	}
	renderDocument(e, t) {
		let { title: n, date: r, tables: i, font: a, levels: o } = t, s = e.orientation === "landscape", u = [...o].map((e) => `td.tree.lv${e}{padding-inline-start:${(e * 1.2).toFixed(1)}em}`).join(""), d = (e) => e ? l(e, {
			title: n,
			date: r
		}) : void 0, f = [d(e.headerTemplate) ? `@top-center{content:${d(e.headerTemplate)}}` : "", d(e.footerTemplate) ? `@bottom-center{content:${d(e.footerTemplate)}}` : ""].join(""), p = this.grid.layoutDirection;
		return `<!DOCTYPE html><html${p ? ` dir="${c(p)}"` : ""}><head><meta charset="utf-8"><title>${c(n || "Tree grid")}</title><style>
:root{color-scheme:light}
@page{size:${c(e.paperSize ?? "A4")} ${s ? "landscape" : "portrait"};margin:0.5in;${f}}
body{margin:0;font:${a}pt system-ui,sans-serif;color:CanvasText;background:Canvas}
table{width:100%;border-collapse:collapse;margin-block-end:1em}
thead{display:table-header-group}
tr{break-inside:avoid;page-break-inside:avoid}
th,td{border:1px solid CanvasText;padding:2pt 4pt;text-align:start;vertical-align:top;overflow-wrap:anywhere}
th{font-weight:700}
.print-title th{border:0;text-align:start;font-size:1.3em}
table.continuation{break-before:page}
${u}
</style></head><body class="${c(["war-tree-grid-print", e.className ?? ""].join(" ").trim())}">${i.join("")}</body></html>`;
	}
	async print(e) {
		let { print: t } = await import("./warui-print2.mjs");
		return t(this, e);
	}
};
export { u as n, s as t };
