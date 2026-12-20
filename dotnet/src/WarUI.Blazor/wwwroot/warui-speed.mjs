import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { o as n } from "./warui-slider-feature-configs.mjs";
// packages/components/dist/components/slider/features/speed.js
function r(t, n, r) {
	let i = !r && Math.abs(n.value - t.internalRaw) < 1e-6;
	return e`<button
    type="button"
    class="speed-btn"
    part="speed-preset"
    aria-pressed=${i ? "true" : "false"}
    ?data-active=${i}
    ?disabled=${t.isInteractionLocked}
    @click=${() => {
		t.isSpeedPaused = !1, t.applyRawChange(n.value, {
			programmatic: !1,
			source: "user",
			cause: "preset",
			emitInput: !0,
			emitChange: !0
		});
	}}
  >
    ${n.label}
  </button>`;
}
function i(t, n) {
	return e`<button
    type="button"
    class="action-btn"
    part="speed-pause"
    aria-pressed=${n ? "true" : "false"}
    ?disabled=${t.isInteractionLocked}
    @click=${() => t.togglePause()}
  >
    ${n ? t.getMessage("sliderSpeedResume") : t.getMessage("sliderSpeedPause")}
  </button>`;
}
function a(t, r, i, a) {
	return e`<span
  class="speed-preview"
  part="speed-preview"
  ?data-paused=${r}
  ?data-reduced-motion=${i}
>
  <span class="speed-dot" aria-hidden="true"></span>
  <span
    >${i ? t.getMessage("sliderReducedMotion") : n(a, t.getMessage("sliderSpeedPaused"))}</span
  >
</span>`;
}
function o(n, o) {
	let s = n, c = s.effectiveSpeedConfig, l = s.isSpeedPaused ? 0 : s.internalRaw, u = s.isSpeedPaused || l <= 0, d = s.motion === "reduce" || s.motion !== "full" && c.respectReducedMotion && s.isReducedMotion, f = !u && l > 0 ? `${Math.max(.15, 1 / l).toFixed(2)}s` : "1s";
	return {
		node: e`<div
    class="speed-controls"
    part="speed-presets"
    role="group"
    aria-label=${o}
  >
    ${c.presets.map((e) => r(s, e, u))}
    ${c.allowPause ? i(s, u) : t}
    <button
      type="button"
      class="action-btn"
      part="speed-reset"
      ?disabled=${s.isInteractionLocked}
      @click=${() => s.resetSpeed()}
    >
      ${s.getMessage("sliderResetButton")}
    </button>
    ${a(s, u, d, l)}
  </div>`,
		speedDur: f
	};
}
export { o as renderSpeed };
