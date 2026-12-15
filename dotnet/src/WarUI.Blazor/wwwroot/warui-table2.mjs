import "./warui-lit.mjs";
import { a as e } from "./warui-lit-html.mjs";
import { o as t } from "./warui-org-chart-integration.mjs";
// packages/components/dist/components/org-chart/features/table.js
function n(n) {
	let r = n.columnsOf(), i = n.getTableRows();
	return e`<table
    class="org-table"
    part="table-view"
    aria-label="Chart data"
  >
    <thead>
      <tr>
        ${r.map((t) => e`<th
              scope="col"
              aria-sort=${n.tableSort?.field === t ? n.tableSort.dir === "asc" ? "ascending" : "descending" : "none"}
            >
              <button type="button" @click=${() => n.sortTable(t)}>
                ${t}
              </button>
            </th>`)}
      </tr>
    </thead>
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
  </table>`;
}
export { n as render };
