import "./warui-lit.mjs";
import { a as e } from "./warui-lit-html.mjs";
import { o as t } from "./warui-org-chart-integration.mjs";
// packages/components/dist/components/org-chart/features/table.js
function n(n, r, i) {
	return e`
    <tbody>
      ${i.map((i) => {
		let a = String(i[n.idField]);
		return e`<tr
          data-key=${a}
          aria-selected=${String(n.selected.includes(a))}
          @click=${() => n.selected = [a]}
        >
          ${r.map((r) => e`<td>
                <input
                  aria-label="${r} of ${a}"
                  .value=${t(i[r])}
                  @change=${(e) => n.editCell(a, r, e.target.value)}
                />
              </td>`)}
        </tr>`;
	})}
    </tbody>
  `;
}
function r(t) {
	let r = t.columnsOf(), i = t.getTableRows();
	return e`<table
    class="org-table"
    part="table-view"
    aria-label="Chart data"
  >
    <thead>
      <tr>
        ${r.map((n) => e`<th
              scope="col"
              aria-sort=${t.tableSort?.field === n ? t.tableSort.dir === "asc" ? "ascending" : "descending" : "none"}
            >
              <button type="button" @click=${() => t.sortTable(n)}>
                ${n}
              </button>
            </th>`)}
      </tr>
    </thead>
    ${n(t, r, i)}
  </table>`;
}
export { r as render };
