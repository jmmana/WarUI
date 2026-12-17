import "./warui-lit.mjs";
import { a as e } from "./warui-lit-html.mjs";
// packages/components/dist/components/slider/features/presets.js
function t(t) {
	let n = t, r = n.effectivePresets;
	return e`<div
    class="presets"
    part="presets"
    role="group"
    aria-label=${n.getMessage("sliderPresets")}
  >
    ${r.map((t, i) => {
		let a = n.parseExternalInput(t.value), o = a !== null && Math.abs(a.raw - n.internalRaw) < 1e-6;
		return e`<button
        type="button"
        class="preset-btn"
        part="preset"
        title=${t.description || t.label}
        aria-label=${t.label}
        aria-pressed=${o ? "true" : "false"}
        aria-posinset=${i + 1}
        aria-setsize=${r.length}
        ?data-active=${o}
        ?disabled=${n.isInteractionLocked || !!t.disabled}
        @click=${() => n.applyPreset(i)}
      >
        ${n.renderBidi(t.label, n.formatVisualText(t.label, { abbreviate: !0 }))}
      </button>`;
	})}
  </div>`;
}
export { t as render };
