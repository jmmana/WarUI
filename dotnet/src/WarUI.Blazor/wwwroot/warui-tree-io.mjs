import "./warui-lit.mjs";
import { a as e } from "./warui-lit-html.mjs";
import { d as t, s as n } from "./warui-tree-csv.mjs";
// packages/components/dist/components/tree-grid/tree-io-types.js
var r = class extends Error {
	code;
	detail;
	constructor(e, t, n = {}) {
		super(t), this.code = e, this.detail = n, this.name = "TreeExportError";
	}
}, i = class {
	grid;
	running;
	state;
	lastResult;
	lastWarnings = [];
	announcement = "";
	constructor(e, t) {
		this.grid = e, this.state = t?.state ?? {
			epoch: 0,
			adapters: /* @__PURE__ */ new Map()
		};
	}
	get g() {
		return this.grid;
	}
	fire(e, t, n = !1) {
		return this.grid.emit(e, t, { cancelable: n });
	}
	dispose() {
		this.state.epoch++;
	}
	renderLive() {
		return e`<div class="sr-only" role="status" aria-live="polite">
      ${this.announcement}
    </div>`;
	}
	get generation() {
		return this.state.epoch;
	}
	export(e, t) {
		return this.grid.export(e, t);
	}
	exportCsv(e) {
		return this.grid.exportCsv(e);
	}
	exportJson(e) {
		return this.grid.exportJson(e);
	}
	exportExcel(e) {
		return this.grid.exportExcel(e);
	}
	exportPdf(e) {
		return this.grid.exportPdf(e);
	}
	registerExportAdapter(e, t) {
		this.state.adapters.set(e, t);
	}
	opts(e) {
		return {
			...this.g.exportOptions,
			...t(this.grid, n),
			...e
		};
	}
	columns(e, t) {
		let n = this.grid.colsUi.cols, r = n.leaves(!0), i = new Set(n.leaves().map((e) => e.id)), a = r;
		if (e.columns?.length) {
			a = [];
			for (let n of e.columns) {
				let e = r.find((e) => e.id === n || e.field === n);
				e ? a.push(e) : t(`exportColumns references unknown field "${n}"`);
			}
		} else e.includeHiddenColumns || (a = r.filter((e) => i.has(e.id)));
		return a.filter((e) => e.def.exportable !== !1).map((e) => ({
			id: e.id,
			field: e.field,
			def: e.def,
			header: e.def.exportHeader ?? e.def.header ?? e.field
		}));
	}
	depthFirst(e, t = this.grid.getRootNodes()) {
		let n = [], r = (t) => {
			if (!t.filler) {
				(!e || e(t)) && n.push(t);
				for (let e of t.children) r(e);
			}
		};
		for (let e of t) r(e);
		return n;
	}
	collect(e) {
		let t = e.scope ?? "all";
		if (t === "visible") return this.grid.getRows().filter((e) => e.kind === "node" && !e.node.filler).map((e) => e.node);
		if (t === "filtered") {
			let e = this.grid.query.view()?.visible;
			return e ? this.depthFirst((t) => e.has(t.id)) : this.depthFirst();
		}
		if (t === "selected") {
			let t = new Set(this.grid.getSelectedKeys({ includeHidden: !0 })), n = new Set(t);
			for (let r of t) if (e.includeDescendantsOfSelected && this.grid.walkSubtree(r, (e) => {
				n.add(e.id);
			}), e.includeAncestorsOfSelected) for (let e of this.grid.getAncestors(r)) n.add(e.id);
			return this.depthFirst((e) => n.has(e.id));
		}
		return this.depthFirst();
	}
	getExportRows(e, t) {
		let n = {
			...this.opts(t),
			...e ? { scope: e } : {}
		}, r = this.collect(n), i = new Set(r.map((e) => e.id));
		return r.map((e) => {
			let t = e.parent;
			for (; t && !i.has(t.id);) t = t.parent;
			return {
				id: e.id,
				node: e,
				level: e.level,
				parentId: t?.id ?? null
			};
		});
	}
};
export { r as n, i as t };
