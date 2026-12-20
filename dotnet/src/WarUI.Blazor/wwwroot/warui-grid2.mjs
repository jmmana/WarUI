import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { r as n } from "./warui-features.mjs";
import { t as r } from "./warui-repeat.mjs";
// packages/components/dist/components/grid-group-panel/grid-group-panel-controller.js
var i = "application/x-war-grid-group-column", a = 350, o = 8, s = class {
	element;
	announcement = "";
	#e;
	#t;
	#n;
	#r = !1;
	constructor(e) {
		this.element = e;
	}
	get grid() {
		return this.element.grid;
	}
	get direction() {
		return this.element.direction;
	}
	hostDisconnected() {
		this.#e?.(), this.#e = void 0, this.#t = void 0, this.#n = void 0;
	}
	willUpdate(e) {
		e.has("grid") && (this.#e?.(), this.#e = void 0), !this.element.isConnected || this.#e || !this.grid || (this.#e = this.grid.on("groupingChanged", ({ groupBy: e }) => {
			this.announcement = e.length ? `Grouped by ${e.join(", ")}` : "Grouping cleared", this.element.requestUpdate();
		}));
	}
	#i(e) {
		let t = this.grid?.getGroupBy();
		t && !t.includes(e.id) && e.groupable !== !1 && this.grid?.setGroupBy([...t, e.id]);
	}
	handleColumnRemove(e, t) {
		let n = this.grid?.getGroupBy().filter((t) => t !== e);
		if (!n) return;
		this.grid?.setGroupBy(n);
		let r = n[Math.min(t, n.length - 1)];
		r ? this.#a("data-chip", r) : this.#a("data-column", e);
	}
	#a(e, t) {
		this.element.updateComplete.then(() => {
			Array.from(this.element.renderRoot.querySelectorAll("button")).find((n) => n.getAttribute(e) === t)?.focus();
		});
	}
	applyColumnMove(e, t) {
		let n = [...this.grid?.getGroupBy() ?? []], r = n.indexOf(e);
		r < 0 || t < 0 || t >= n.length || r === t || (n.splice(r, 1), n.splice(t, 0, e), this.grid?.setGroupBy(n), this.#a("data-chip", e));
	}
	handleDragStart(e, t, n) {
		e.dataTransfer && (this.#t = {
			id: t.id,
			chip: n
		}, e.dataTransfer.setData(i, t.id), e.dataTransfer.effectAllowed = t.groupable === !1 ? "none" : "move");
	}
	handleTouchStart(e, t, n) {
		e.pointerType === "touch" && e.isPrimary && t.groupable !== !1 && (this.#r = !1, this.#n = {
			id: e.pointerId,
			column: t,
			chip: n,
			since: e.timeStamp,
			x: e.clientX,
			y: e.clientY
		});
	}
	handleTouchCancel = () => {
		this.#n = void 0;
	};
	handleTouchEnd = (e) => {
		let t = this.#n;
		if (!t || e.pointerId !== t.id || (this.handleTouchCancel(), e.timeStamp - t.since < a || Math.hypot(e.clientX - t.x, e.clientY - t.y) < o)) return;
		let n = this.element.renderRoot;
		if (!(n instanceof ShadowRoot)) return;
		let r = n.elementFromPoint(e.clientX, e.clientY);
		if (!r?.closest("[role=\"toolbar\"]")) return;
		if (this.#r = !0, !t.chip) {
			this.#i(t.column);
			return;
		}
		let i = this.grid?.getGroupBy() ?? [], s = r.closest("li")?.querySelector("[data-chip]")?.getAttribute("data-chip");
		this.applyColumnMove(t.column.id, s ? i.indexOf(s) : i.length - 1);
	};
	handleColumnActivate(e) {
		this.#r || this.#i(e), this.#r = !1;
	}
	handleDragEnd = () => {
		this.#t = void 0;
	};
	handleDragOver = (e) => {
		if (!e.dataTransfer || !this.#t) return;
		e.preventDefault();
		let t = this.grid?.getColumns().some((e) => e.id === this.#t?.id && e.groupable !== !1);
		e.dataTransfer.dropEffect = t ? "move" : "none";
	};
	handleDrop(e, t) {
		e.preventDefault(), e.stopPropagation();
		let n = this.#t;
		if (this.handleDragEnd(), !n || e.dataTransfer?.getData(i) !== n.id) return;
		let r = this.grid?.getColumns().find((e) => e.id === n.id);
		r && r.groupable !== !1 && (n.chip ? this.applyColumnMove(n.id, t ?? (this.grid?.getGroupBy().length ?? 0) - 1) : this.#i(r));
	}
};
// packages/components/dist/components/grid-group-panel/grid-group-panel-template.js
function c(e, t, n, r) {
	if (t.key === "Delete") t.preventDefault(), e.handleColumnRemove(n, r);
	else if (t.ctrlKey && (t.key === "ArrowLeft" || t.key === "ArrowRight")) {
		t.preventDefault();
		let i = e.direction === "rtl" ? "ArrowLeft" : "ArrowRight";
		e.applyColumnMove(n, r + (t.key === i ? 1 : -1));
	}
}
function l(t, n, r) {
	return e` <li
    @dragover=${t.handleDragOver}
    @drop=${(e) => t.handleDrop(e, r)}
  >
    <button
      type="button"
      data-chip=${n}
      draggable="true"
      aria-label=${`Grouped by ${n}, level ${r + 1}`}
      @dragstart=${(e) => t.handleDragStart(e, { id: n }, !0)}
      @dragend=${t.handleDragEnd}
      @pointerdown=${(e) => t.handleTouchStart(e, { id: n }, !0)}
      @pointerup=${t.handleTouchEnd}
      @pointercancel=${t.handleTouchCancel}
      @keydown=${(e) => c(t, e, n, r)}
    >
      ${n}
    </button>
    <button
      type="button"
      aria-label=${`Remove ${n} grouping`}
      @click=${() => t.handleColumnRemove(n, r)}
    >
      ×
    </button>
  </li>`;
}
function u(t, n, i) {
	return e`<div
    role="toolbar"
    aria-label="Group columns"
    @dragover=${t.handleDragOver}
    @drop=${(e) => t.handleDrop(e)}
  >
    ${n.length === 0 ? e`<span>${i ?? "Drag a column here to group"}</span>` : e`<ol>
          ${r(n, (e) => e, (e, n) => l(t, e, n))}
        </ol>`}
  </div>`;
}
function d(t, n) {
	let r = t.grid;
	return e`<div class="columns" role="group" aria-label="Column grouping actions">
    ${r?.getColumns().map((r) => e` <button
          type="button"
          data-column=${r.id}
          draggable="true"
          aria-label=${`Group by ${r.id}`}
          aria-disabled=${String(r.groupable === !1 || n.includes(r.id))}
          @click=${() => t.handleColumnActivate(r)}
          @pointerdown=${(e) => t.handleTouchStart(e, r, !1)}
          @pointerup=${t.handleTouchEnd}
          @pointercancel=${t.handleTouchCancel}
          @dragstart=${(e) => t.handleDragStart(e, r, !1)}
          @dragend=${t.handleDragEnd}
        >
          ${r.id}
        </button>`)}
  </div>`;
}
function f(n) {
	let r = n.grid, i = r?.getGroupingOptions().panel;
	if (!r || !i?.visible) return t;
	let a = r.getGroupBy();
	return e`
    ${u(n, a, i.placeholderText)}
    ${d(n, a)}
    <div class="announcement" aria-live="polite">${n.announcement}</div>
  `;
}
// packages/components/dist/components/grid-group-panel/features/grid.js
function p(e) {
	let r = n(e, "grid");
	return r ? f(r) : t;
}
function m(e) {
	return new s(e);
}
export { m as createController, p as render };
