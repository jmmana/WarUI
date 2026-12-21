import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { n as r } from "./warui-pivot-aggregators-values.mjs";
// packages/components/dist/components/pivot-grid/features/drill-through.js
function i(e, i, a, o, s, c) {
	let l = e.drillThroughOptions;
	if (!l) return n;
	let u = l.display === "dialog", d = i.target.measure, f = e.values.find((e) => (e.id ?? e.field) === d)?.field, p = f ? o.reduce((e, t) => e + (typeof t[f] == "number" ? t[f] : 0), 0) : void 0;
	return t`<section
    class=${u ? "drill drill-dialog" : "drill drill-panel"}
    part="drill-through"
    role=${u ? "dialog" : "complementary"}
    aria-modal=${u ? "true" : n}
    aria-labelledby="drill-title"
    data-size=${l.dialog?.size ?? "md"}
    data-position=${l.panelPosition ?? "bottom"}
    @keydown=${(t) => {
		if (t.key === "Escape") t.stopPropagation(), e.closeDrillThrough();
		else if (u && t.key === "Tab") {
			let e = t.currentTarget, n = e.querySelectorAll("button,input"), r = n[0], i = n[n.length - 1], a = e.getRootNode().activeElement;
			t.shiftKey && a === r ? (t.preventDefault(), i?.focus()) : !t.shiftKey && a === i && (t.preventDefault(), r?.focus());
		}
	}}
  >
    <h3 id="drill-title">${s}</h3>
    ${l.searchable ? t`<input
            type="search"
            data-field="search"
            aria-label="Search"
            .value=${i.search}
            @input=${(t) => {
		i.search = t.target.value, l.serverSide ? c() : e.requestUpdate();
	}}
          />` : n}
    ${i.loading ? t`<p role="status" class="drill-status">Loading</p>` : n}
    ${i.error ? t`<p role="alert" class="error">${i.error}</p>` : n}
    <div class="drill-scroll">
      <table class="drill-table">
        <thead>
          <tr>
            ${a.map((r) => t`<th
                  scope="col"
                  data-field=${r.field}
                  aria-sort=${i.sort?.field === r.field ? i.sort.direction === "asc" ? "ascending" : "descending" : n}
                >
                  <button
                    type="button"
                    @click=${() => {
		i.sort = {
			field: r.field,
			direction: i.sort?.field === r.field && i.sort.direction === "asc" ? "desc" : "asc"
		}, l.serverSide ? c() : e.requestUpdate();
	}}
                  >
                    ${r.header}
                  </button>
                </th>`)}
          </tr>
        </thead>
        <tbody>
          ${o.map((e) => t`<tr>
                ${a.map((n) => t`<td>${n.formatter ? n.formatter(e[n.field], e) : r(e[n.field])}</td>`)}
              </tr>`)}
        </tbody>
        ${p === void 0 ? n : t`<tfoot>
                <tr>
                  <td colspan=${a.length} data-footer>${f}: ${p}</td>
                </tr>
              </tfoot>`}
      </table>
    </div>
    <div class="actions">
      ${l.exportCsv ? t`<button type="button" data-action="export" @click=${() => e.exportDrillThroughCsv()}>Export CSV</button>` : n}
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
var a = e`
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
export { i as render, a as styles };
