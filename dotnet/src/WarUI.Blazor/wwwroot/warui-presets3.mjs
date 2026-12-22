import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-if-defined.mjs";
import { n as r } from "./warui-presets.mjs";
// packages/components/dist/components/date-time-picker/features/presets.js
var i = (e) => e;
function a(t) {
	let n = i(t);
	return e`<label part="preset-dropdown"
    >${t.presetDropdownLabel ?? "Presets"}
    <select
      @change=${(e) => {
		let t = e.target.value;
		t && n.handleChoosePreset(t);
	}}
    >
      <option value="">-</option>
      ${n.getPresetList().map((t) => e`<option value=${t.id} ?disabled=${t.disabled}>
              ${n.getPresetLabel(t)}
            </option>`)}
    </select></label
  >`;
}
function o(t, n) {
	let r = i(t);
	return e`<span
    part="preset-pin"
    role="button"
    tabindex="0"
    aria-pressed=${r.pinned.includes(n.id) ? "true" : "false"}
    aria-label=${`Pin ${r.getPresetLabel(n)}`}
    @click=${(e) => {
		e.stopPropagation(), r.togglePinnedPreset(n.id);
	}}
    >${r.pinned.includes(n.id) ? "★" : "☆"}</span
  >`;
}
function s(a, s, c, l) {
	let u = i(a), d = r(s, u.getPresetContext());
	return e`${l ? e`<div part="preset-group">${l}</div>` : t}<button
      type="button"
      part="preset"
      data-preset=${s.id}
      aria-pressed=${s.id === c ? "true" : "false"}
      aria-keyshortcuts=${n(s.key)}
      title=${n(s.description)}
      ?disabled=${u.locked || s.disabled || !d || !u.isPresetAllowed(d)}
      @click=${() => {
		u.handleChoosePreset(s.id);
	}}
      @pointerenter=${() => u.handlePreviewPreset(d)}
      @pointerleave=${() => u.handlePreviewPreset(void 0)}
      @focus=${() => u.handlePreviewPreset(d)}
      @blur=${() => u.handlePreviewPreset(void 0)}
    >
      ${a.presetTemplate ? a.presetTemplate(s, d ?? void 0) : u.getPresetLabel(s)}${a.pinnablePresets ? o(a, s) : t}${a.presetHints && d ? e`<small
              >${u.formatDay(d.start)} –
              ${u.formatDay(d.end)}</small
            >` : t}
    </button>`;
}
function c(t) {
	let n = i(t);
	return e`<div part="preset-builder">
    <label
      >${n.text("lastN")}
      <input type="number" min="1" value="3" size="3"
    /></label>
    <select aria-label="Unit">
      <option value="day">day</option>
      <option value="week">week</option>
      <option value="month">month</option>
    </select>
    <button
      type="button"
      part="preset-build"
      @click=${(e) => {
		let t = e.target.parentElement;
		n.handleChoosePreset(`last:${t.querySelector("input").value}:${t.querySelector("select").value}`);
	}}
    >
      ${n.text("apply")}
    </button>
  </div>`;
}
function l(n) {
	let r = i(n);
	return e`${n.presetApply === "staged" ? e`<button
            type="button"
            part="preset-apply"
            ?disabled=${!r.staged}
            @click=${() => {
		r.staged && r.applyPreset(r.staged);
	}}
          >
            ${r.text("apply")}
          </button>` : t}
    ${n.presetCompact && !r.customOpen ? e`<button
            type="button"
            part="custom-range"
            @click=${() => {
		r.customOpen = !0;
	}}
          >
            ${r.text("customRange")}
          </button>` : t}`;
}
function u(n, r) {
	let o = i(n);
	if (r === "dropdown") return a(n);
	let u = o.staged ?? o.getActivePreset(), d;
	return e`<div
    part="presets"
    role="group"
    aria-label=${o.text("presets")}
    @keydown=${(e) => o.handlePresetKey(e)}
  >
    ${o.getPresetList().map((e) => {
		let t = e.group === d ? void 0 : e.group;
		return d = e.group, s(n, e, u, t);
	})}
    ${n.presetBuilder ? c(n) : t}
    ${l(n)}
  </div>`;
}
export { u as render };
