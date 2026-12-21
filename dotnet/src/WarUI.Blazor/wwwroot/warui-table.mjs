import "./warui-lit.mjs";
import { a as e } from "./warui-lit-html.mjs";
import { r as t } from "./warui-bar-chart-data-values.mjs";
// packages/components/dist/components/bar-chart/features/table.js
function n(e, t) {
	let n = e.shapes.filter((e) => e.category === t).map((t) => e.styles_.get(t.id)).filter((e) => !!e), r = [...new Set(n.flatMap((e) => e.label ? [e.label] : []))].join(", "), i = n.some((e) => e.outline), a = n.some((e) => e.opacity !== void 0 && e.opacity < 1);
	return [r || "–", i ? "highlighted" : a ? "de-emphasised" : "–"];
}
function r(e, t) {
	let n = [e.text("category"), ...e.seriesList.map((t, n) => e.seriesLabel(n))];
	return e.isStacked && n.push(e.text("total")), t && n.push("Class", "Emphasis"), n;
}
function i(e, r) {
	let i = e.isStacked, a = e.rows.map((a, o) => ({
		name: e.categoryText(o),
		cells: i ? [...a.values, t(a)] : a.values,
		extra: r ? n(e, o) : []
	})), o = e.tableSort;
	return o && a.sort((e, t) => o.sign * (o.column ? (e.cells[o.column - 1] ?? 0) - (t.cells[o.column - 1] ?? 0) : e.name.localeCompare(t.name))), a;
}
function a(t, n) {
	let r = t.tableSort;
	return n.map((n, i) => e`<th
        scope="col"
        aria-sort=${r?.column === i ? r.sign === 1 ? "ascending" : "descending" : "none"}
      >
        <button type="button" @click=${() => t.sortBy(i)}>${n}</button>
      </th>`);
}
function o(t, n) {
	return t.perf.paged(n).map((n) => e`<tr>
        <th scope="row">${n.name}</th>
        ${n.cells.map((n) => e`<td>${n === null ? "–" : t.format(n)}</td>`)}
        ${n.extra.map((t) => e`<td>${t}</td>`)}
      </tr>`);
}
function s(t) {
	let n = !!(t.dataTableView && t.encoding), s = r(t, n), c = i(t, n);
	return e`<table part="data-table">
      <caption>
        ${t.label}
      </caption>
      <thead>
        <tr>
          ${a(t, s)}
        </tr>
      </thead>
      <tbody>
        ${o(t, c)}
      </tbody>
    </table>
    ${t.perf.pager(c.length)}`;
}
export { s as render };
