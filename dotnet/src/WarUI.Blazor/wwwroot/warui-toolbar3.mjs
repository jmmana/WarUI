import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { G as n, H as r, V as i, i as a, q as o } from "./warui-rte-commands-marks.mjs";
// packages/components/dist/components/rich-text-editor/rte-toolbar-controls.js
function s(n, r, i, a, o) {
	return e`
    <select
      part="toolbar-select"
      data-command="fontSize"
      aria-label="Font size"
      data-current=${i.current || t}
      ?disabled=${!o}
      @change=${(e) => {
		let t = e.target.value;
		t !== "__mixed" && n.applySize(t), n.focus();
	}}
    >
      <option value="" ?selected=${!i.has && !i.mixed}>Default</option>
      ${i.mixed ? e`<option value="__mixed" selected disabled>Mixed</option>` : t}
      ${[...r.presets].sort((e, t) => e - t).map((t) => {
		let n = `${t}${r.unit}`;
		return e`<option
            value=${n}
            ?selected=${!i.mixed && i.current === n}
          >
            ${t}
          </option>`;
	})}
    </select>
    ${a ? e`<input
            type="text"
            inputmode="decimal"
            part="toolbar-input"
            data-command="fontSize-custom"
            aria-label="Custom font size"
            ?disabled=${!o}
            @change=${(e) => {
		let t = e.target;
		n.applySize(t.value) && (t.value = "");
	}}
          />` : t}
  `;
}
function c(n, r, i, a, o) {
	return a ? e`<input
            type="text"
            part="toolbar-input"
            data-command=${`${r}-custom`}
            aria-label=${`Custom ${i.toLowerCase()}`}
            ?disabled=${!o}
            @change=${(e) => {
		let t = e.target;
		n.applyValue(r, t.value) && (t.value = "");
	}}
          />` : t;
}
// packages/components/dist/components/rich-text-editor/features/toolbar.js
var l = /* @__PURE__ */ new Set([
	"bold",
	"italic",
	"underline",
	"strike",
	"code",
	"subscript",
	"superscript"
]);
function u(n, r) {
	let { palette: i, multicolor: a } = n.highlightConfig(), o = n.host.isMarkActive("highlight"), s = n.highlightColor(), c = n.lastHighlight() || i[0]?.color || "";
	return e`<span class="split" part="toolbar-split">
    <button
      type="button"
      part="toolbar-button"
      data-command="highlight"
      aria-label="Highlight"
      aria-pressed=${o === "all" ? "true" : o === "some" ? "mixed" : "false"}
      ?disabled=${!r}
      @mousedown=${(e) => e.preventDefault()}
      @click=${() => n.setHighlight(n.host.isMarkActive("highlight") === "all" ? null : c)}
    >
      Highlight
    </button>
    ${a ? e`<select
            part="toolbar-select"
            data-command="highlight-color"
            aria-label="Highlight color"
            ?disabled=${!r}
            @change=${(e) => {
		let t = e.target.value;
		n.setHighlight(t === "" ? null : t);
	}}
          >
            <option value="" ?selected=${o === "none"}>
              No highlight
            </option>
            ${i.map((t) => e`<option
                  value=${t.color}
                  ?selected=${o !== "none" && t.color === s}
                >
                  ${t.name}
                </option>`)}
          </select>` : t}
  </span>`;
}
function d(t, n) {
	let r = t.sizeConfig(), i = t.valueState("fontSize"), a = t.host.markOptions?.fontSize?.allowCustom !== !1, o = (e) => () => {
		t.host.core.runAsUser("stepFontSize", e, r), t.focus();
	};
	return e`<span class="split" part="toolbar-split">
    <button
      type="button"
      part="toolbar-button"
      data-command="decreaseFontSize"
      aria-label="Decrease font size"
      ?disabled=${!n}
      @mousedown=${(e) => e.preventDefault()}
      @click=${o(-1)}
    >
      A-
    </button>
    ${s(t, r, i, a, n)}
    <button
      type="button"
      part="toolbar-button"
      data-command="increaseFontSize"
      aria-label="Increase font size"
      ?disabled=${!n}
      @mousedown=${(e) => e.preventDefault()}
      @click=${o(1)}
    >
      A+
    </button>
    <span class="message" role="alert">${t.valueMessage()}</span>
  </span>`;
}
function f(n, r, a) {
	let o = i[r] ?? r, s = n.valueEntries(r), l = n.valueState(r), u = (r === "textColor" || r === "backgroundColor") && n.host.markOptions?.[r]?.allowCustom === !0, d = s.some((e) => e.value === l.current);
	return e`<span class="split" part="toolbar-split">
    <select
      part="toolbar-select"
      data-command=${r}
      aria-label=${o}
      data-current=${l.current || t}
      ?disabled=${!a}
      @change=${(e) => {
		let t = e.target.value;
		t !== "__mixed" && n.applyValue(r, t), n.focus();
	}}
    >
      <option value="" ?selected=${!l.has && !l.mixed}>
        ${r === "fontFamily" ? "Default" : "Default color"}
      </option>
      ${l.mixed ? e`<option value="__mixed" selected disabled>Mixed</option>` : t}
      ${l.has && !l.mixed && !d ? e`<option value=${l.current} selected>${l.current}</option>` : t}
      ${s.map((t) => e`<option
            value=${t.value}
            ?selected=${!l.mixed && l.current === t.value}
          >
            ${t.label}
          </option>`)}
    </select>
    ${c(n, r, o, u, a)}
    <span class="message" role="alert">${n.valueMessage()}</span>
  </span>`;
}
function p(s, c) {
	let p = c.host.toolbar;
	if (!p?.length) return t;
	let m = c.host.platform ?? o(), h = c.host.effectiveKeymap, g = c.host.core.editable;
	return e`<div
    class="toolbar"
    part="toolbar"
    role="toolbar"
    aria-label="Formatting"
  >
    ${p.map((o) => {
		if (o === "highlight") return u(c, g);
		if (o === "fontSize") return d(c, g);
		if (r[o]) return f(c, o, g);
		let s = l.has(o), p = s ? c.host.isMarkActive(o) : "none", _ = h[o], v = s ? a(c.host.core.state, o) : null;
		return e`<button
        type="button"
        part="toolbar-button"
        data-command=${o}
        aria-label=${i[o] ?? o}
        aria-pressed=${s ? p === "all" ? "true" : p === "some" ? "mixed" : "false" : t}
        aria-keyshortcuts=${_ ? n(_, m) : t}
        ?disabled=${!g}
        aria-disabled=${v ? "true" : t}
        title=${v ? `Not available inside ${i[v]?.toLowerCase() ?? v}` : t}
        @mousedown=${(e) => e.preventDefault()}
        @click=${() => c.onToolbar(o)}
      >
        ${i[o] ?? o}
      </button>`;
	})}
  </div>`;
}
export { p as render };
