import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { n } from "./warui-sidebar-model-tree.mjs";
// packages/components/dist/components/sidebar/features/tools.js
function r(n) {
	return n.workspaces ? e`<select
aria-label=${n.text("sidebarWorkspace")}
@change=${(e) => {
		let t = e.target;
		t.value === "+" ? (t.value = n.workspace, n.change("action", "", { action: "create-workspace" })) : (n.workspace = t.value, n.change("action", t.value, { action: "workspace" }));
	}}
>
${n.workspaces.map((t) => e`<option
value=${t.id}
?selected=${t.id === n.workspace}
>
${t.icon ?? ""} ${t.label}
</option>`)}
<option value="+">${n.text("sidebarCreateWorkspace")}</option>
</select>` : t;
}
function i(r, i) {
	return i.length ? e`<div role="group" aria-label=${r.text("sidebarTags")}>
${i.map((t) => e`<button
class="tool"
type="button"
aria-pressed=${String(r.tag === t)}
@click=${() => {
		r.tag = r.tag === t ? "" : t;
	}}
>
${t}
(${r.number(n(r.tree).filter((e) => e.tags?.includes(t)).length)})
</button>`)}
</div>` : t;
}
function a(a) {
	let o = a.tagFilter ? [...new Set(n(a.tree).flatMap((e) => e.tags ?? []))] : [];
	return e`<div class="tools">
${r(a)}
${a.searchable ? e`<input
type="search"
part="search"
aria-label=${a.text("sidebarSearch")}
placeholder=${a.text("sidebarSearch")}
.value=${a.query}
@input=${(e) => {
		a.query = e.target.value, a.put("first", 0);
	}}
/>` : t}
${i(a, o)}
</div>`;
}
export { a as render };
