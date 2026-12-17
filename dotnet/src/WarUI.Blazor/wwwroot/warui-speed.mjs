import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { T as n } from "./warui-slider-model.mjs";
// packages/components/dist/components/slider/features/speed.js
function r(r, i) {
	let a = r, o = a.effectiveSpeedConfig, s = a.isSpeedPaused ? 0 : a.internalRaw, c = a.isSpeedPaused || s <= 0, l = a.motion === "reduce" || a.motion !== "full" && o.respectReducedMotion && a.isReducedMotion, u = !c && s > 0 ? `${Math.max(.15, 1 / s).toFixed(2)}s` : "1s";
	return {
		node: e`<div
    class="speed-controls"
    part="speed-presets"
    role="group"
    aria-label=${i}
  >
    ${o.presets.map((t) => {
			let n = !c && Math.abs(t.value - a.internalRaw) < 1e-6;
			return e`<button
        type="button"
        class="speed-btn"
        part="speed-preset"
        aria-pressed=${n ? "true" : "false"}
        ?data-active=${n}
        ?disabled=${a.isInteractionLocked}
        @click=${() => {
				a.isSpeedPaused = !1, a.applyRawChange(t.value, {
					programmatic: !1,
					source: "user",
					cause: "preset",
					emitInput: !0,
					emitChange: !0
				});
			}}
      >
        ${t.label}
      </button>`;
		})}
    ${o.allowPause ? e`<button
            type="button"
            class="action-btn"
            part="speed-pause"
            aria-pressed=${c ? "true" : "false"}
            ?disabled=${a.isInteractionLocked}
            @click=${() => a.togglePause()}
          >
            ${c ? a.getMessage("sliderSpeedResume") : a.getMessage("sliderSpeedPause")}
          </button>` : t}
    <button
      type="button"
      class="action-btn"
      part="speed-reset"
      ?disabled=${a.isInteractionLocked}
      @click=${() => a.resetSpeed()}
    >
      ${a.getMessage("sliderResetButton")}
    </button>
    <span
      class="speed-preview"
      part="speed-preview"
      ?data-paused=${c}
      ?data-reduced-motion=${l}
    >
      <span class="speed-dot" aria-hidden="true"></span>
      <span
        >${l ? a.getMessage("sliderReducedMotion") : n(s, a.getMessage("sliderSpeedPaused"))}</span
      >
    </span>
  </div>`,
		speedDur: u
	};
}
export { r as renderSpeed };
