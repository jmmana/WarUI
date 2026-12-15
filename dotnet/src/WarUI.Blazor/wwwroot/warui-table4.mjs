import "./warui-lit.mjs";
import { a as e } from "./warui-lit-html.mjs";
// packages/components/dist/components/timeline/features/table.js
function t(t, n) {
	let r = t.text;
	return e`<table part="table">
    <caption>
      ${t.describe()}
    </caption>
    <thead>
      <tr>
        <th>${r.title}</th>
        <th>${r.date}</th>
        <th>${r.end}</th>
        <th>${r.type}</th>
        <th>${r.group}</th>
      </tr>
    </thead>
    <tbody>
      ${n.map((n) => e`<tr>
            <td>${t.iso(n.title)}</td>
            <td>${t.formatDate(n.start)}</td>
            <td>${n.end === void 0 ? "" : t.formatDate(n.end)}</td>
            <td>${n.source.type}</td>
            <td>${n.source.group}</td>
          </tr>`)}
    </tbody>
  </table>`;
}
export { t as render };
