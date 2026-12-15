import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/sparkline/features/table.js
function n(n) {
	let r = n.text;
	return e`<table part="table">
    <caption class="sr">
      ${n.label || r.data}
    </caption>
    <thead>
      <tr>
        <th scope="col">${r.point}</th>
        ${n.model.map((t) => e`<th scope="col">${t.name || r.value}</th>`)}
      </tr>
    </thead>
    <tbody>
      ${(n.model[0]?.all ?? []).map((r, i) => e`<tr aria-current=${i === n.activeIndex ? "true" : t}>
            <th scope="row">
              ${r.label || (n.xType === "time" ? n.formatDate(r.x) : i + 1)}
            </th>
            ${n.model.map((t) => e`<td>${n.formatValue(t.all[i]?.y ?? null)}</td>`)}
          </tr>`)}
    </tbody>
  </table>`;
}
export { n as render };
