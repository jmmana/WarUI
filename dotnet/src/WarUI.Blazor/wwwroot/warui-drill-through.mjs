import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { n as r } from "./warui-pivot-aggregators-values.mjs";
// packages/components/dist/components/pivot-grid/features/drill-through.js
function i(e, t, n) {
	if (n.key === "Escape") n.stopPropagation(), e.closeDrillThrough();
	else if (t && n.key === "Tab") {
		let e = n.currentTarget, t = e.querySelectorAll("button,input"), r = t[0], i = t[t.length - 1], a = e.getRootNode().activeElement;
		n.shiftKey && a === r ? (n.preventDefault(), i?.focus()) : !n.shiftKey && a === i && (n.preventDefault(), r?.focus());
	}
}
function a(e, r, i, a) {
	let o = e.drillThroughOptions?.serverSide;
	return t`<th
    scope="col"
    data-field=${i.field}
    aria-sort=${r.sort?.field === i.field ? r.sort.direction === "asc" ? "ascending" : "descending" : n}
  >
    <button
      type="button"
      @click=${() => {
		r.sort = {
			field: i.field,
			direction: r.sort?.field === i.field && r.sort.direction === "asc" ? "desc" : "asc"
		}, o ? a() : e.requestUpdate();
	}}
    >
      ${i.header}
    </button>
  </th>`;
}
function o(e, i, o, s, c) {
	let l = i.target.measure, u = e.values.find((e) => (e.id ?? e.field) === l)?.field, d = u ? s.reduce((e, t) => e + (typeof t[u] == "number" ? t[u] : 0), 0) : void 0;
	return t`<div class="drill-scroll">
    <table class="drill-table">
      <thead>
        <tr>
          ${o.map((t) => a(e, i, t, c))}
        </tr>
      </thead>
      <tbody>
        ${s.map((e) => t`<tr>
              ${o.map((n) => t`<td>${n.formatter ? n.formatter(e[n.field], e) : r(e[n.field])}</td>`)}
            </tr>`)}
      </tbody>
      ${d === void 0 ? n : t`<tfoot>
              <tr>
                <td colspan=${o.length} data-footer>${u}: ${d}</td>
              </tr>
            </tfoot>`}
    </table>
  </div>`;
}
function s(e, n, r) {
	return t`<input
    type="search"
    data-field="search"
    aria-label="Search"
    .value=${n.search}
    @input=${(t) => {
		n.search = t.target.value, e.drillThroughOptions?.serverSide ? r() : e.requestUpdate();
	}}
  />`;
}
function c(e, r, a, c, l, u) {
	let d = e.drillThroughOptions;
	if (!d) return n;
	let f = d.display === "dialog";
	return t`<section
    class=${f ? "drill drill-dialog" : "drill drill-panel"}
    part="drill-through"
    role=${f ? "dialog" : "complementary"}
    aria-modal=${f ? "true" : n}
    aria-labelledby="drill-title"
    data-size=${d.dialog?.size ?? "md"}
    data-position=${d.panelPosition ?? "bottom"}
    @keydown=${(t) => i(e, f, t)}
  >
    <h3 id="drill-title">${l}</h3>
    ${d.searchable ? s(e, r, u) : n}
    ${r.loading ? t`<p role="status" class="drill-status">Loading</p>` : n}
    ${r.error ? t`<p role="alert" class="error">${r.error}</p>` : n}
    ${o(e, r, a, c, u)}
    <div class="actions">
      ${d.exportCsv ? t`<button type="button" data-action="export" @click=${() => e.exportDrillThroughCsv()}>Export CSV</button>` : n}
      <button
        type="button"
        data-action="close"
        @click=${() => e.closeDrillThrough()}
      >
        Close
      </button>
    </div>
  </section>`;
}
var l = e`
  .drill {
    margin-block-start: 0.5rem;
    padding: 0.5rem;
    border: 1px solid var(--_border);
    background: var(--_surface);
  }
  .drill-dialog {
    position: fixed;
    inset-block-start: 10%;
    inset-inline: 0;
    margin-inline: auto;
    inline-size: min(48rem, 94vw);
    max-block-size: 80vh;
    overflow: auto;
    z-index: 10;
  }
  .drill-scroll {
    max-block-size: 16rem;
    overflow: auto;
  }
`;
export { c as render, l as styles };
