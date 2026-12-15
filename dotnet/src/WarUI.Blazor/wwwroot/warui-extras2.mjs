import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/chart-kit/features/extras.js
function n(n, r) {
	let i = n.lineage && n.active ? n.pathOf(n.active) : [], a = n.nodes.get(n.selected.at(-1) ?? "");
	return e`${n.lineage ? e`<p part="lineage" style=${r}>${i.join(" › ") || "–"}</p>` : t}${n.topList ? e`<ol part="top-list" style=${r}>
          ${n.top(n.topList).map((t) => e`<li>
                <bdi>${t.label}: ${n.formatValue(t.value)}</bdi>
              </li>`)}
        </ol>` : t}${n.insights ? e`<ul part="insights" style=${r}>
          ${n.getInsights().map((t) => e`<li>${t}</li>`)}
        </ul>` : t}${n.details && a ? e`<dl part="details" style=${r}>
          ${[
		["Path", n.pathOf(a.key).join(" › ")],
		[n.text.value, n.formatValue(a.value)],
		...Object.entries(a.raw ?? {}).filter(([, e]) => typeof e != "object").map(([e, t]) => [e, String(t)])
	].map(([t, n]) => e`<dt class="strong">${t}</dt>
                <dd><bdi>${n}</bdi></dd>`)}
        </dl>` : t}`;
}
export { n as render };
