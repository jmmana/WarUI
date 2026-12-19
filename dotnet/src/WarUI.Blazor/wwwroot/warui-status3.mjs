import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { n as r } from "./warui-dev-warn.mjs";
import { n as i } from "./warui-tree-number-format.mjs";
// packages/components/dist/components/tree-grid/features/status/status-types.js
var a = [
	"total",
	"visible",
	"filtered",
	"selected",
	"sum",
	"avg",
	"loading"
], o = e`
    .status-bar {
      display: flex;
      justify-content: space-between;
      gap: 1rem;
      padding: 0.25rem 0.5rem;
      border-block-start: 1px solid var(--_border);
    }
    .sb-group {
      display: flex;
      gap: 1rem;
    }
    .sb-label {
      opacity: 0.7;
      margin-inline-end: 0.25rem;
    }
`, s = class {
	grid;
	snap;
	sig = "";
	timer;
	subs = [];
	subscribed;
	announce = "";
	announceAt = 0;
	dirty = 0;
	constructor(e) {
		this.grid = e;
		for (let t of [
			"war-edit-commit",
			"war-transaction-applied",
			"war-data-bound",
			"war-children-loaded"
		]) e.addEventListener(t, () => this.dirty++);
	}
	get config() {
		let e = this.grid.statusBar;
		if (e) return typeof e == "object" ? e : {};
	}
	get enabled() {
		return !!this.config;
	}
	panels() {
		let e = this.config;
		if (!e) return [];
		let t = [...e.panels ?? [
			"total",
			"visible",
			"selected"
		], ...this.grid.pluginHost.statusPanels], n = [];
		for (let e of t) {
			let t = typeof e == "string" ? this.builtIn(e) : e;
			t ? n.push(t) : r("war-tree-grid", `unknown status panel "${typeof e == "string" ? e : e.id}"`, !0);
		}
		return n;
	}
	builtIn(e) {
		let t = {
			total: "Total",
			visible: "Visible",
			filtered: "Filtered",
			selected: "Selected",
			sum: "Sum",
			avg: "Average",
			loading: "Status"
		};
		if (e in t) return {
			id: e,
			label: t[e],
			align: e === "sum" || e === "avg" || e === "loading" ? "end" : "start"
		};
	}
	compute() {
		let e = this.grid, t = 0;
		e.forEachNode(() => void t++);
		let n = e.query.getMatchCount(), r = e.getSelectedKeys(), i = this.config?.aggregateColumn, a, o = 0;
		if (i) {
			let t = e.colsUi.cols.leaves(!0).find((e) => e.id === i);
			if (t) for (let n of r) {
				let r = e.getNodeById(n);
				if (!r || r.children.length) continue;
				let i = e.colsUi.cols.valueOf(t.def, r.row), s = typeof i == "number" ? i : Number(i);
				i != null && i !== "" && Number.isFinite(s) && (a = (a ?? 0) + s, o++);
			}
		}
		return {
			total: t,
			visible: n.visibleRows,
			filtered: n.matches,
			selected: r.length,
			sum: a,
			avg: a === void 0 ? void 0 : a / o,
			loading: e.server.loading
		};
	}
	signature() {
		let e = this.grid, t = e.query.getMatchCount();
		return [
			e.getSelectedKeys().length,
			t.visibleRows,
			t.matches,
			e.server.loading,
			this.config?.aggregateColumn ?? "",
			this.dirty
		].join("|");
	}
	sync() {}
	afterUpdate() {
		if (!this.enabled) {
			this.teardown();
			return;
		}
		let e = this.config?.panels;
		if (this.subscribed !== e) {
			this.teardown(), this.subscribed = e;
			for (let e of this.panels()) {
				let t = e.onInit?.(this.grid.api, () => this.grid.requestUpdate());
				t && this.subs.push(t);
			}
		}
		let t = this.signature();
		t === this.sig && this.snap || (this.sig = t, this.snap ? (clearTimeout(this.timer), this.timer = setTimeout(() => {
			this.snap = this.compute(), this.grid.requestUpdate();
		}, this.config?.debounceMs ?? 50)) : (this.snap = this.compute(), this.grid.requestUpdate()));
	}
	teardown() {
		clearTimeout(this.timer);
		for (let e of this.subs) e();
		this.subs = [], this.subscribed = void 0, this.snap = void 0, this.sig = "";
	}
	dispose() {
		this.teardown();
	}
	format(e) {
		if (e === void 0) return "–";
		let t = this.config?.aggregateColumn, n = t ? this.grid.colsUi.cols.leaves(!0).find((e) => e.id === t) : void 0, r = n ? this.grid.colsUi.cols.resolved(n.def) : void 0;
		return r?.format ? r.format(e, {}) : r?.valueFormatter ? String(r.valueFormatter(e, {})) : i(e, this.grid.intl.locale, r?.numberFormat);
	}
	values() {
		let e = this.snap ?? this.compute();
		return {
			total: String(e.total),
			visible: String(e.visible),
			filtered: String(e.filtered),
			selected: String(e.selected),
			sum: this.format(e.sum),
			avg: this.format(e.avg),
			loading: e.loading ? "Loading…" : "Ready"
		};
	}
	getPanel(e) {
		let t = this.panels().find((t) => t.id === e);
		if (!t) return;
		let n = this.values(), r = t.render?.({
			api: this.grid.api,
			values: n
		});
		return {
			id: e,
			label: t.label ?? e,
			value: typeof r == "string" ? r : n[e] ?? ""
		};
	}
	render() {
		if (!this.enabled) return n;
		let e = this.panels();
		if (!e.length) return n;
		let r = this.values(), i = e.filter((e) => e.id in r).map((e) => `${e.label ?? e.id} ${r[e.id]}`).join(", "), a = Date.now();
		i !== this.announce && a - this.announceAt > 1e3 && (this.announce = i, this.announceAt = a);
		let o = (n) => e.filter((e) => (e.align ?? "start") === n).map((e) => {
			let n = e.render?.({
				api: this.grid.api,
				values: r
			}), i = (e.id === "sum" || e.id === "avg") && this.snap?.sum === void 0;
			return t`<span class="sb-panel" data-panel=${e.id}>
            <span class="sb-label">${e.label ?? e.id}</span>
            <span class="sb-value"
              >${n ?? (i ? "–" : r[e.id] ?? "")}</span
            >
          </span>`;
		});
		return t`<div
      class="status-bar"
      role="status"
      aria-live="polite"
      aria-label=${this.config?.ariaLabel ?? "Status bar"}
    >
      <span class="sb-group">${o("start")}</span>
      <span class="sb-group">${o("center")}</span>
      <span class="sb-group sb-end">${o("end")}</span>
    </div>`;
	}
}, c = /* @__PURE__ */ new WeakMap();
function l(e) {
	let t = c.get(e);
	return t || (t = new s(e), c.set(e, t)), t;
}
function u(e) {
	return l(e).render();
}
export { a as TREE_STATUS_BUILTINS, s as TreeStatus, l as get, u as render, o as styles };
