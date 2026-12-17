import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/slider/features/rating.js
function n(n, r) {
	let i = n, a = i.normalizedRatingStops;
	return e`<div
    class="rating-stops"
    part="rating-stops"
    role="group"
    aria-label=${r}
  >
    ${a.map((n, r) => {
		let o = !i.isNeutralUntouched && Math.abs(n.value - i.internalRaw) < 1e-6;
		return e`<button
        type="button"
        class="rating-stop"
        part="rating-stop"
        aria-pressed=${o ? "true" : "false"}
        aria-posinset=${r + 1}
        aria-setsize=${a.length}
        ?data-active=${o}
        ?disabled=${i.isInteractionLocked}
        @click=${() => i.setRatingStop(n.value)}
      >
        ${n.emoji ? e`<span aria-hidden="true">${n.emoji} </span>` : t}
        <span>${n.label}</span>
      </button>`;
	})}
    ${i.neutralStart && !i.isNeutralUntouched ? e`<button
            type="button"
            class="action-btn"
            part="rating-clear"
            ?disabled=${i.isInteractionLocked}
            @click=${() => i.clearRating()}
          >
            ${i.getMessage("sliderRatingClear")}
          </button>` : t}
  </div>`;
}
export { n as renderRating };
