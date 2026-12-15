import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { F as n, J as r, L as i, n as a, q as o } from "./warui-rte-commands.mjs";
// packages/components/dist/components/rich-text-editor/features/toolbar.js
var s = /* @__PURE__ */ new Set([
	"bold",
	"italic",
	"underline",
	"strike",
	"code",
	"subscript",
	"superscript"
]);
function c(n, r) {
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
function l(n, r) {
	let i = n.sizeConfig(), a = n.valueState("fontSize"), o = n.host.markOptions?.fontSize?.allowCustom !== !1, s = (e) => () => {
		n.host.core.runAsUser("stepFontSize", e, i), n.focus();
	};
	return e`<span class="split" part="toolbar-split">
    <button
      type="button"
      part="toolbar-button"
      data-command="decreaseFontSize"
      aria-label="Decrease font size"
      ?disabled=${!r}
      @mousedown=${(e) => e.preventDefault()}
      @click=${s(-1)}
    >
      A-
    </button>
    <select
      part="toolbar-select"
      data-command="fontSize"
      aria-label="Font size"
      data-current=${a.current || t}
      ?disabled=${!r}
      @change=${(e) => {
		let t = e.target.value;
		t !== "__mixed" && n.applySize(t), n.focus();
	}}
    >
      <option value="" ?selected=${!a.has && !a.mixed}>Default</option>
      ${a.mixed ? e`<option value="__mixed" selected disabled>Mixed</option>` : t}
      ${[...i.presets].sort((e, t) => e - t).map((t) => {
		let n = `${t}${i.unit}`;
		return e`<option
            value=${n}
            ?selected=${!a.mixed && a.current === n}
          >
            ${t}
          </option>`;
	})}
    </select>
    ${o ? e`<input
            type="text"
            inputmode="decimal"
            part="toolbar-input"
            data-command="fontSize-custom"
            aria-label="Custom font size"
            ?disabled=${!r}
            @change=${(e) => {
		let t = e.target;
		n.applySize(t.value) && (t.value = "");
	}}
          />` : t}
    <button
      type="button"
      part="toolbar-button"
      data-command="increaseFontSize"
      aria-label="Increase font size"
      ?disabled=${!r}
      @mousedown=${(e) => e.preventDefault()}
      @click=${s(1)}
    >
      A+
    </button>
    <span class="message" role="alert">${n.valueMessage()}</span>
  </span>`;
}
function u(n, r, i) {
	let a = o[r] ?? r, s = n.valueEntries(r), c = n.valueState(r), l = (r === "textColor" || r === "backgroundColor") && n.host.markOptions?.[r]?.allowCustom === !0, u = s.some((e) => e.value === c.current);
	return e`<span class="split" part="toolbar-split">
    <select
      part="toolbar-select"
      data-command=${r}
      aria-label=${a}
      data-current=${c.current || t}
      ?disabled=${!i}
      @change=${(e) => {
		let t = e.target.value;
		t !== "__mixed" && n.applyValue(r, t), n.focus();
	}}
    >
      <option value="" ?selected=${!c.has && !c.mixed}>
        ${r === "fontFamily" ? "Default" : "Default color"}
      </option>
      ${c.mixed ? e`<option value="__mixed" selected disabled>Mixed</option>` : t}
      ${c.has && !c.mixed && !u ? e`<option value=${c.current} selected>${c.current}</option>` : t}
      ${s.map((t) => e`<option
            value=${t.value}
            ?selected=${!c.mixed && c.current === t.value}
          >
            ${t.label}
          </option>`)}
    </select>
    ${l ? e`<input
            type="text"
            part="toolbar-input"
            data-command=${`${r}-custom`}
            aria-label=${`Custom ${a.toLowerCase()}`}
            ?disabled=${!i}
            @change=${(e) => {
		let t = e.target;
		n.applyValue(r, t.value) && (t.value = "");
	}}
          />` : t}
    <span class="message" role="alert">${n.valueMessage()}</span>
  </span>`;
}
function d(d, f) {
	let p = f.host.toolbar;
	if (!p?.length) return t;
	let m = f.host.platform ?? i(), h = f.host.effectiveKeymap, g = f.host.core.editable;
	return e`<div
    class="toolbar"
    part="toolbar"
    role="toolbar"
    aria-label="Formatting"
  >
    ${p.map((i) => {
		if (i === "highlight") return c(f, g);
		if (i === "fontSize") return l(f, g);
		if (r[i]) return u(f, i, g);
		let d = s.has(i), p = d ? f.host.isMarkActive(i) : "none", _ = h[i], v = d ? a(f.host.core.state, i) : null;
		return e`<button
        type="button"
        part="toolbar-button"
        data-command=${i}
        aria-label=${o[i] ?? i}
        aria-pressed=${d ? p === "all" ? "true" : p === "some" ? "mixed" : "false" : t}
        aria-keyshortcuts=${_ ? n(_, m) : t}
        ?disabled=${!g}
        aria-disabled=${v ? "true" : t}
        title=${v ? `Not available inside ${o[v]?.toLowerCase() ?? v}` : t}
        @mousedown=${(e) => e.preventDefault()}
        @click=${() => f.onToolbar(i)}
      >
        ${o[i] ?? i}
      </button>`;
	})}
  </div>`;
}
export { d as render };
