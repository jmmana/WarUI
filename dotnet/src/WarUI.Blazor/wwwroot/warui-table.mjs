import "./warui-lit.mjs";
import { a as e } from "./warui-lit-html.mjs";
import { n as t } from "./warui-bar-chart-data.mjs";
// packages/components/dist/components/bar-chart/features/table.js
function n(n) {
	let r = n.isStacked, i = [n.text("category"), ...n.seriesList.map((e, t) => n.seriesLabel(t))];
	r && i.push(n.text("total"));
	let a = !!(n.dataTableView && n.encoding);
	a && i.push("Class", "Emphasis");
	let o = (e) => {
		let t = n.shapes.filter((t) => t.category === e).map((e) => n.styles_.get(e.id)).filter((e) => !!e), r = [...new Set(t.flatMap((e) => e.label ? [e.label] : []))].join(", "), i = t.some((e) => e.outline), a = t.some((e) => e.opacity !== void 0 && e.opacity < 1);
		return [r || "–", i ? "highlighted" : a ? "de-emphasised" : "–"];
	}, s = n.rows.map((e, i) => ({
		name: n.categoryText(i),
		cells: r ? [...e.values, t(e)] : e.values,
		extra: a ? o(i) : []
	})), c = n.tableSort;
	return c && s.sort((e, t) => c.sign * (c.column ? (e.cells[c.column - 1] ?? 0) - (t.cells[c.column - 1] ?? 0) : e.name.localeCompare(t.name))), e`<table part="data-table">
      <caption>
        ${n.label}
      </caption>
      <thead>
        <tr>
          ${i.map((t, r) => e`<th
                scope="col"
                aria-sort=${c?.column === r ? c.sign === 1 ? "ascending" : "descending" : "none"}
              >
                <button type="button" @click=${() => n.sortBy(r)}>
                  ${t}
                </button>
              </th>`)}
        </tr>
      </thead>
      <tbody>
        ${n.perf.paged(s).map((t) => e`<tr>
              <th scope="row">${t.name}</th>
              ${t.cells.map((t) => e`<td>${t === null ? "–" : n.format(t)}</td>`)}
              ${t.extra.map((t) => e`<td>${t}</td>`)}
            </tr>`)}
      </tbody>
    </table>
    ${n.perf.pager(s.length)}`;
}
export { n as render };
