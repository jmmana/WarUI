import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-if-defined.mjs";
import { n as r } from "./warui-presets.mjs";
// packages/components/dist/components/date-time-picker/features/presets.js
var i = (e) => e;
function a(a, o) {
	let s = i(a);
	if (o === "dropdown") return e`<label part="preset-dropdown"
      >${a.presetDropdownLabel ?? "Presets"}
      <select
        @change=${(e) => {
		let t = e.target.value;
		t && s.handleChoosePreset(t);
	}}
      >
        <option value="">-</option>
        ${s.getPresetList().map((t) => e`<option value=${t.id} ?disabled=${t.disabled}>
                ${s.getPresetLabel(t)}
              </option>`)}
      </select></label
    >`;
	let c = s.staged ?? s.getActivePreset(), l;
	return e`<div
    part="presets"
    role="group"
    aria-label=${s.text("presets")}
    @keydown=${(e) => s.handlePresetKey(e)}
  >
    ${s.getPresetList().map((i) => {
		let o = r(i, s.getPresetContext()), u = i.group === l ? void 0 : i.group;
		return l = i.group, e`${u ? e`<div part="preset-group">${u}</div>` : t}<button
          type="button"
          part="preset"
          data-preset=${i.id}
          aria-pressed=${i.id === c ? "true" : "false"}
          aria-keyshortcuts=${n(i.key)}
          title=${n(i.description)}
          ?disabled=${s.locked || i.disabled || !o || !s.isPresetAllowed(o)}
          @click=${() => {
			s.handleChoosePreset(i.id);
		}}
          @pointerenter=${() => s.handlePreviewPreset(o)}
          @pointerleave=${() => s.handlePreviewPreset(void 0)}
          @focus=${() => s.handlePreviewPreset(o)}
          @blur=${() => s.handlePreviewPreset(void 0)}
        >
          ${a.presetTemplate ? a.presetTemplate(i, o ?? void 0) : s.getPresetLabel(i)}${a.pinnablePresets ? e`<span
                  part="preset-pin"
                  role="button"
                  tabindex="0"
                  aria-pressed=${s.pinned.includes(i.id) ? "true" : "false"}
                  aria-label=${`Pin ${s.getPresetLabel(i)}`}
                  @click=${(e) => {
			e.stopPropagation(), s.togglePinnedPreset(i.id);
		}}
                  >${s.pinned.includes(i.id) ? "★" : "☆"}</span
                >` : t}${a.presetHints && o ? e`<small
                  >${s.formatDay(o.start)} –
                  ${s.formatDay(o.end)}</small
                >` : t}
        </button>`;
	})}
    ${a.presetBuilder ? e`<div part="preset-builder">
            <label
              >${s.text("lastN")}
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
		s.handleChoosePreset(`last:${t.querySelector("input").value}:${t.querySelector("select").value}`);
	}}
            >
              ${s.text("apply")}
            </button>
          </div>` : t}
    ${a.presetApply === "staged" ? e`<button
            type="button"
            part="preset-apply"
            ?disabled=${!s.staged}
            @click=${() => {
		s.staged && s.applyPreset(s.staged);
	}}
          >
            ${s.text("apply")}
          </button>` : t}
    ${a.presetCompact && !s.customOpen ? e`<button
            type="button"
            part="custom-range"
            @click=${() => {
		s.customOpen = !0;
	}}
          >
            ${s.text("customRange")}
          </button>` : t}
  </div>`;
}
export { a as render };
