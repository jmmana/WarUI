import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { n } from "./warui-sidebar-model-tree.mjs";
// packages/components/dist/components/sidebar/features/tools.js
function r(r) {
	let i = r.tagFilter ? [...new Set(n(r.tree).flatMap((e) => e.tags ?? []))] : [];
	return e`<div class="tools">
    ${r.workspaces ? e`<select
            aria-label=${r.text("sidebarWorkspace")}
            @change=${(e) => {
		let t = e.target;
		t.value === "+" ? (t.value = r.workspace, r.change("action", "", { action: "create-workspace" })) : (r.workspace = t.value, r.change("action", t.value, { action: "workspace" }));
	}}
          >
            ${r.workspaces.map((t) => e`<option
                  value=${t.id}
                  ?selected=${t.id === r.workspace}
                >
                  ${t.icon ?? ""} ${t.label}
                </option>`)}
            <option value="+">${r.text("sidebarCreateWorkspace")}</option>
          </select>` : t}
    ${r.searchable ? e`<input
            type="search"
            part="search"
            aria-label=${r.text("sidebarSearch")}
            placeholder=${r.text("sidebarSearch")}
            .value=${r.query}
            @input=${(e) => {
		r.query = e.target.value, r.put("first", 0);
	}}
          />` : t}
    ${i.length ? e`<div role="group" aria-label=${r.text("sidebarTags")}>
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
          </div>` : t}
  </div>`;
}
export { r as render };
