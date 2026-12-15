import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/slider/features/keyboard-alternatives.js
function n(n, r) {
	let i = n, { accessibleName: a, min: o, max: s, decDisabled: c, incDisabled: l, showBubble: u, keymapEntries: d } = r;
	return e`
    ${i.keyboardAlternatives ? e`<div
            class="keyboard-alternatives"
            part="keyboard-alternatives"
            role="group"
            aria-label=${a}
          >
            <button
              type="button"
              class="action-btn"
              part="alt-min"
              ?disabled=${c}
              @click=${() => {
		i.applyRawChange(o, {
			programmatic: !1,
			source: "user",
			cause: "button",
			emitInput: !0,
			emitChange: !0
		}), i.enqueueAnnouncement("value", i.getFormattedValue(!0));
	}}
            >
              ${i.message("sliderAltJumpMin")}
            </button>
            <button
              type="button"
              class="action-btn"
              part="alt-decrement"
              aria-label=${i.message("sliderDecrease")}
              ?disabled=${c}
              @click=${() => {
		i.applyRawChange(i.internalRaw - i.effectiveStep, {
			programmatic: !1,
			source: "user",
			cause: "button",
			emitInput: !0,
			emitChange: !0
		}), i.enqueueAnnouncement("value", i.getFormattedValue(!0));
	}}
            >
              ${i.message("sliderDecrease")}
            </button>
            <button
              type="button"
              class="action-btn"
              part="alt-increment"
              aria-label=${i.message("sliderIncrease")}
              ?disabled=${l}
              @click=${() => {
		i.applyRawChange(i.internalRaw + i.effectiveStep, {
			programmatic: !1,
			source: "user",
			cause: "button",
			emitInput: !0,
			emitChange: !0
		}), i.enqueueAnnouncement("value", i.getFormattedValue(!0));
	}}
            >
              ${i.message("sliderIncrease")}
            </button>
            <button
              type="button"
              class="action-btn"
              part="alt-max"
              ?disabled=${l}
              @click=${() => {
		i.applyRawChange(s, {
			programmatic: !1,
			source: "user",
			cause: "button",
			emitInput: !0,
			emitChange: !0
		}), i.enqueueAnnouncement("value", i.getFormattedValue(!0));
	}}
            >
              ${i.message("sliderAltJumpMax")}
            </button>
            ${i.holdToFill ? e`<button
                    type="button"
                    class="action-btn"
                    part="alt-hold-confirm"
                    ?disabled=${i.isInteractionLocked}
                    @click=${() => {
		i.applyRawChange(s, {
			programmatic: !1,
			source: "user",
			cause: "hold",
			emitInput: !0,
			emitChange: !0
		}), i.enqueueAnnouncement("status", i.message("sliderHoldComplete", { value: i.getFormattedValue(!0) }));
	}}
                  >
                    ${i.message("sliderAltHoldConfirm")}
                  </button>` : t}
            ${i.effectiveTooltipMode === "never" ? t : e`<button
                    type="button"
                    class="action-btn"
                    part="alt-tooltip"
                    aria-pressed=${u ? "true" : "false"}
                    ?disabled=${i.disabled}
                    @click=${() => i.toggleTooltipByKey()}
                  >
                    ${i.message("sliderAltTooltip")}
                  </button>`}
          </div>` : t}
    ${i.showKeymap ? e`<div
            class="keymap-panel"
            part="keymap"
            id=${i.keymapId}
            role="region"
            aria-label=${i.message("sliderKeymapTitle")}
          >
            <p class="keymap-title">${i.message("sliderKeymapTitle")}</p>
            <ul class="keymap-list">
              ${d.map((t) => e`<li class="keymap-item">
                    <kbd class="keymap-key">${t.key}</kbd>
                    <span>${t.description}</span>
                  </li>`)}
            </ul>
          </div>` : t}
  `;
}
export { n as renderKeyboardAlternatives };
