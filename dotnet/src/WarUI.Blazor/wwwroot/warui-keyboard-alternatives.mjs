import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/slider/features/keyboard-alternatives.js
function n(t, n, r) {
	return e`
  <button
    type="button"
    class="action-btn"
    part="alt-min"
    ?disabled=${r}
    @click=${() => {
		t.applyRawChange(n, {
			programmatic: !1,
			source: "user",
			cause: "button",
			emitInput: !0,
			emitChange: !0
		}), t.handleAnnouncementEnqueue("value", t.getFormattedValue(!0));
	}}
  >
    ${t.getMessage("sliderAltJumpMin")}
  </button>
  <button
    type="button"
    class="action-btn"
    part="alt-decrement"
    aria-label=${t.getMessage("sliderDecrease")}
    ?disabled=${r}
    @click=${() => {
		t.applyRawChange(t.internalRaw - t.effectiveStep, {
			programmatic: !1,
			source: "user",
			cause: "button",
			emitInput: !0,
			emitChange: !0
		}), t.handleAnnouncementEnqueue("value", t.getFormattedValue(!0));
	}}
  >
    ${t.getMessage("sliderDecrease")}
  </button>
  `;
}
function r(t, n, r) {
	return e`
  <button
    type="button"
    class="action-btn"
    part="alt-increment"
    aria-label=${t.getMessage("sliderIncrease")}
    ?disabled=${r}
    @click=${() => {
		t.applyRawChange(t.internalRaw + t.effectiveStep, {
			programmatic: !1,
			source: "user",
			cause: "button",
			emitInput: !0,
			emitChange: !0
		}), t.handleAnnouncementEnqueue("value", t.getFormattedValue(!0));
	}}
  >
    ${t.getMessage("sliderIncrease")}
  </button>
  <button
    type="button"
    class="action-btn"
    part="alt-max"
    ?disabled=${r}
    @click=${() => {
		t.applyRawChange(n, {
			programmatic: !1,
			source: "user",
			cause: "button",
			emitInput: !0,
			emitChange: !0
		}), t.handleAnnouncementEnqueue("value", t.getFormattedValue(!0));
	}}
  >
    ${t.getMessage("sliderAltJumpMax")}
  </button>
  `;
}
function i(t, n) {
	return e`
<button
    type="button"
    class="action-btn"
    part="alt-hold-confirm"
    ?disabled=${t.isInteractionLocked}
    @click=${() => {
		t.applyRawChange(n, {
			programmatic: !1,
			source: "user",
			cause: "hold",
			emitInput: !0,
			emitChange: !0
		}), t.handleAnnouncementEnqueue("status", t.getMessage("sliderHoldComplete", { value: t.getFormattedValue(!0) }));
	}}
  >
    ${t.getMessage("sliderAltHoldConfirm")}
  </button>
  `;
}
function a(t, n) {
	return e`
<button
    type="button"
    class="action-btn"
    part="alt-tooltip"
    aria-pressed=${n ? "true" : "false"}
    ?disabled=${t.disabled}
    @click=${() => t.toggleTooltipByKey()}
  >
    ${t.getMessage("sliderAltTooltip")}
  </button>
  `;
}
function o(t, n) {
	return e`
<div
    class="keymap-panel"
    part="keymap"
    id=${t.keymapId}
    role="region"
    aria-label=${t.getMessage("sliderKeymapTitle")}
  >
    <p class="keymap-title">${t.getMessage("sliderKeymapTitle")}</p>
    <ul class="keymap-list">
      ${n.map((t) => e`<li class="keymap-item">
            <kbd class="keymap-key">${t.key}</kbd>
            <span>${t.description}</span>
          </li>`)}
    </ul>
  </div>
  `;
}
function s(o, s) {
	let { accessibleName: c, min: l, max: u, decDisabled: d, incDisabled: f, showBubble: p } = s;
	return e`<div
    class="keyboard-alternatives"
    part="keyboard-alternatives"
    role="group"
    aria-label=${c}
  >
    ${n(o, l, d)}
    ${r(o, u, f)}
    ${o.holdToFill ? i(o, u) : t}
    ${o.effectiveTooltipMode === "never" ? t : a(o, p)}
  </div>`;
}
function c(n, r) {
	let i = n;
	return e`
    ${i.keyboardAlternatives ? s(i, r) : t}
    ${i.showKeymap ? o(i, r.keymapEntries) : t}
  `;
}
export { c as renderKeyboardAlternatives };
