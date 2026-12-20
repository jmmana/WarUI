import "./warui-lit.mjs";
import { a as e, s as t } from "./warui-lit-html.mjs";
import { c as n, r, s as i, t as a } from "./warui-er.mjs";
// packages/components/dist/components/diagram/features/er-editor.js
var o = (e) => e;
function s(e) {
	let t = e.data;
	return typeof t?.label == "string" && t.label.length > 0 ? t.label : e.id;
}
function c(e) {
	let n = e.effect;
	if (!n) return "";
	let r = (e, n) => [
		0,
		1,
		2
	].map((r) => t`<circle class="er-ripple" cx=${e.x} cy=${e.y} r="6" style=${`animation-delay:${r * 180}ms`} data-fx=${n}></circle>`), i = e.getConnectorRoute(n.id);
	return t`<g class="er-effect" pointer-events="none">
    ${r(n.a, "source")}${r(n.b, "target")}
    ${i ? t`<circle class="er-dot" r="4"><animateMotion dur="0.9s" begin="0s" fill="freeze" path=${i.path}></animateMotion></circle>` : ""}
  </g>`;
}
function l(t, n, r, o) {
	return e` <label
      >${o}
      <select
        @change=${(e) => t.updateRelationship(n.id, { [r === "source" ? "sourceCard" : "targetCard"]: e.target.value })}
      >
        ${a.map((t) => e`<option
              value=${t}
              ?selected=${t === i(n, r)}
            >
              ${t}
            </option>`)}
      </select>
    </label>`;
}
function u(t, n, r, i) {
	let a = t.model.connectors.find((e) => e.id === n.id);
	if (!a) return "";
	let o = (e, n) => l(t, a, e, n);
	return e`<div
    class="er-editor"
    role="dialog"
    aria-label="Edit relationship"
    style=${t.editorStyle(n)}
    @keydown=${i}
  >
    ${o("source", "From end")}${o("target", "To end")}
    <label
      >Name
      <input
        type="text"
        .value=${typeof a.data?.label == "string" ? a.data.label : ""}
        @change=${(e) => t.updateRelationship(a.id, { label: e.target.value })}
      />
    </label>
    <label class="inline"
      ><input
        type="checkbox"
        ?checked=${a.data?.identifying !== !1}
        @change=${(e) => t.updateRelationship(a.id, { identifying: e.target.checked })}
      />
      Identifying</label
    >
    <button
      type="button"
      @click=${() => t.removeRelationship(a.id)}
    >
      Delete
    </button>
    <button type="button" @click=${r}>Close</button>
  </div>`;
}
function d(t, n, r, i, a) {
	return e`<div
    class="er-editor"
    role="dialog"
    aria-label="Edit table"
    style=${t.editorStyle(n)}
    @keydown=${a}
  >
    <label
      >Table name
      <input
        type="text"
        .value=${s(r)}
        @input=${(e) => t.renameTable(r.id, e.target.value, !1)}
      />
    </label>
    <button type="button" @click=${() => t.addColumn(r.id)}>
      Add column
    </button>
    <button
      type="button"
      @click=${() => {
		t.commitSelection([r.id], [], "user"), t.removeSelection();
	}}
    >
      Delete table
    </button>
    <button type="button" @click=${i}>Close</button>
  </div>`;
}
function f(t, n, r, i, a) {
	return e` <label class="inline"
      ><input
        type="checkbox"
        ?checked=${r[i] === !0}
        @change=${(e) => t.updateColumn(n.id, r.id, { [i]: e.target.checked })}
      />
      ${a}</label
    >`;
}
function p(t, n, i) {
	let a = r.includes(i.type) ? r : [i.type, ...r];
	return e`
    <label
      >Type
      <select
        @change=${(e) => t.updateColumn(n.id, i.id, { type: e.target.value })}
      >
        ${a.map((t) => e`<option value=${t} ?selected=${t === i.type}>
              ${t}
            </option>`)}
      </select>
    </label>
  `;
}
function m(t, n, r) {
	return e`
    <button
      type="button"
      aria-label="Move column up"
      @click=${() => t.moveColumn(n.id, r.id, -1)}
    >
      Up
    </button>
    <button
      type="button"
      aria-label="Move column down"
      @click=${() => t.moveColumn(n.id, r.id, 1)}
    >
      Down
    </button>
    <button type="button" @click=${() => t.removeColumn(n.id, r.id)}>
      Remove
    </button>
  `;
}
function h(t, r, i, a, o) {
	let s = n(i).find((e) => e.id === r.columnId);
	if (!s) return "";
	let c = (e, n) => f(t, i, s, e, n);
	return e`<div
    class="er-editor"
    role="dialog"
    aria-label="Edit column"
    style=${t.editorStyle(r)}
    @keydown=${o}
  >
    <label
      >Column name
      <input
        type="text"
        .value=${s.name}
        @input=${(e) => t.updateColumn(i.id, s.id, { name: e.target.value }, !1)}
      />
    </label>
    ${p(t, i, s)}
    ${c("pk", "PK")}${c("fk", "FK")}${c("unique", "Unique")}${c("nullable", "Nullable")}
    ${m(t, i, s)}
    <button type="button" @click=${a}>Close</button>
  </div>`;
}
function g(e, t) {
	let n = o(e);
	if (t === "effect") return c(n);
	let r = n.editor;
	if (!r) return "";
	let i = () => {
		n.editor = void 0;
	}, a = (t) => {
		t.stopPropagation(), (t.key === "Escape" || t.key === "Enter") && (t.preventDefault(), i(), e.shadowRoot?.querySelector("svg")?.focus());
	};
	if (r.kind === "edge") return u(n, r, i, a);
	let s = n.model.getNode(r.nodeId);
	return s ? r.kind === "table" ? d(n, r, s, i, a) : h(n, r, s, i, a) : "";
}
export { g as render };
