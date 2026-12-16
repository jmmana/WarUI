import "./warui-lit.mjs";
import { a as e, s as t } from "./warui-lit-html.mjs";
import { c as n, r, s as i, t as a } from "./warui-er.mjs";
// packages/components/dist/components/diagram/features/er-editor.js
var o = (e) => e;
function s(e) {
	let t = e.data;
	return typeof t?.label == "string" && t.label.length > 0 ? t.label : e.id;
}
function c(c, l) {
	let u = o(c);
	if (l === "effect") {
		let e = u.effect;
		if (!e) return "";
		let n = (e, n) => [
			0,
			1,
			2
		].map((r) => t`<circle class="er-ripple" cx=${e.x} cy=${e.y} r="6" style=${`animation-delay:${r * 180}ms`} data-fx=${n}></circle>`), r = u.getConnectorRoute(e.id);
		return t`<g class="er-effect" pointer-events="none">
      ${n(e.a, "source")}${n(e.b, "target")}
      ${r ? t`<circle class="er-dot" r="4"><animateMotion dur="0.9s" begin="0s" fill="freeze" path=${r.path}></animateMotion></circle>` : ""}
    </g>`;
	}
	let d = u.editor;
	if (!d) return "";
	let f = () => {
		u.editor = void 0;
	}, p = (e) => {
		e.stopPropagation(), (e.key === "Escape" || e.key === "Enter") && (e.preventDefault(), f(), c.shadowRoot?.querySelector("svg")?.focus());
	};
	if (d.kind === "edge") {
		let t = u.model.connectors.find((e) => e.id === d.id);
		if (!t) return "";
		let n = (n, r) => e` <label
        >${r}
        <select
          @change=${(e) => u.updateRelationship(t.id, { [n === "source" ? "sourceCard" : "targetCard"]: e.target.value })}
        >
          ${a.map((r) => e`<option
                value=${r}
                ?selected=${r === i(t, n)}
              >
                ${r}
              </option>`)}
        </select>
      </label>`;
		return e`<div
      class="er-editor"
      role="dialog"
      aria-label="Edit relationship"
      style=${u.editorStyle(d)}
      @keydown=${p}
    >
      ${n("source", "From end")}${n("target", "To end")}
      <label
        >Name
        <input
          type="text"
          .value=${typeof t.data?.label == "string" ? t.data.label : ""}
          @change=${(e) => u.updateRelationship(t.id, { label: e.target.value })}
        />
      </label>
      <label class="inline"
        ><input
          type="checkbox"
          ?checked=${t.data?.identifying !== !1}
          @change=${(e) => u.updateRelationship(t.id, { identifying: e.target.checked })}
        />
        Identifying</label
      >
      <button
        type="button"
        @click=${() => u.removeRelationship(t.id)}
      >
        Delete
      </button>
      <button type="button" @click=${f}>Close</button>
    </div>`;
	}
	let m = u.model.getNode(d.nodeId);
	if (!m) return "";
	if (d.kind === "table") return e`<div
      class="er-editor"
      role="dialog"
      aria-label="Edit table"
      style=${u.editorStyle(d)}
      @keydown=${p}
    >
      <label
        >Table name
        <input
          type="text"
          .value=${s(m)}
          @input=${(e) => u.renameTable(m.id, e.target.value, !1)}
        />
      </label>
      <button type="button" @click=${() => u.addColumn(m.id)}>
        Add column
      </button>
      <button
        type="button"
        @click=${() => {
		u.commitSelection([m.id], [], "user"), u.removeSelection();
	}}
      >
        Delete table
      </button>
      <button type="button" @click=${f}>Close</button>
    </div>`;
	let h = n(m).find((e) => e.id === d.columnId);
	if (!h) return "";
	let g = r.includes(h.type) ? r : [h.type, ...r], _ = (t, n) => e` <label class="inline"
      ><input
        type="checkbox"
        ?checked=${h[t] === !0}
        @change=${(e) => u.updateColumn(m.id, h.id, { [t]: e.target.checked })}
      />
      ${n}</label
    >`;
	return e`<div
    class="er-editor"
    role="dialog"
    aria-label="Edit column"
    style=${u.editorStyle(d)}
    @keydown=${p}
  >
    <label
      >Column name
      <input
        type="text"
        .value=${h.name}
        @input=${(e) => u.updateColumn(m.id, h.id, { name: e.target.value }, !1)}
      />
    </label>
    <label
      >Type
      <select
        @change=${(e) => u.updateColumn(m.id, h.id, { type: e.target.value })}
      >
        ${g.map((t) => e`<option value=${t} ?selected=${t === h.type}>
              ${t}
            </option>`)}
      </select>
    </label>
    ${_("pk", "PK")}${_("fk", "FK")}${_("unique", "Unique")}${_("nullable", "Nullable")}
    <button
      type="button"
      aria-label="Move column up"
      @click=${() => u.moveColumn(m.id, h.id, -1)}
    >
      Up
    </button>
    <button
      type="button"
      aria-label="Move column down"
      @click=${() => u.moveColumn(m.id, h.id, 1)}
    >
      Down
    </button>
    <button type="button" @click=${() => u.removeColumn(m.id, h.id)}>
      Remove
    </button>
    <button type="button" @click=${f}>Close</button>
  </div>`;
}
export { c as render };
