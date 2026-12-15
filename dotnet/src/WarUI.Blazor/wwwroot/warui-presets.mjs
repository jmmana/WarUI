import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/data-view/features/presets.js
function n(n) {
	let r = n.getPresets();
	if (!r.length && !n.presetStorage) return t;
	let i = r.find((e) => e.id === n.activePresetId);
	return e`<div part="presets" role="group" aria-label="Presets">
    <select
      part="preset-select"
      aria-label=${`Presets${n.presetModified ? ", modified" : ""}`}
      @change=${(e) => {
		let t = e.target.value;
		t && n.applyPreset(t);
	}}
    >
      <option value="">Presets</option>
      ${r.map((t) => e`<option value=${t.id} ?selected=${t.id === n.activePresetId}>${t.name}</option>`)}
    </select>
    ${n.presetModified ? e`<span part="preset-modified">Modified</span>` : t}
    ${n.presetSaving ? e`<input
            part="preset-name"
            aria-label="Preset name"
            @keydown=${(e) => {
		e.key === "Enter" ? n.savePreset(e.target.value).then((e) => {
			e && (n.presetSaving = !1);
		}) : e.key === "Escape" && (n.presetSaving = !1);
	}}
          />` : e`<button
            type="button"
            part="preset-save"
            @click=${() => n.presetSaving = !0}
          >
            Save current view
          </button>`}
    ${i && !i.builtIn ? e`<button type="button" part="preset-delete" @click=${() => void n.deletePreset(i.id)}>Delete</button>` : t}
    ${n.presetError ? e`<span part="preset-error" role="alert">${n.presetError}</span>` : t}
  </div>`;
}
export { n as render };
