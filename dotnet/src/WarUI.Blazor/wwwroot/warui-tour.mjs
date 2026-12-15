import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/backdrop/features/tour.js
function n(n, r) {
	let i = n.tour ?? [];
	if (!i.length || !n.visible) return t;
	let a = Math.min(Math.max(n.tourStep, 0), i.length - 1), o = i[a], s = a === i.length - 1;
	return e`<div part="tour" role="dialog" aria-live="polite">
    ${o.title ? e`<strong part="tour-title">${o.title}</strong>` : t}
    ${o.text ? e`<span part="tour-text">${o.text}</span>` : t}
    <span part="tour-count"
      >${r.t("backdropTourStep", {
		step: r.num(a + 1),
		total: r.num(i.length)
	})}</span
    >
    <span part="tour-actions">
      ${a > 0 ? e`<button
              part="tour-back"
              type="button"
              @click=${() => n.prevStep()}
            >
              ${r.t("backdropTourBack")}
            </button>` : t}
      <button
        part="tour-next"
        type="button"
        @click=${() => s ? void n.endTour() : n.nextStep()}
      >
        ${r.t(s ? "backdropTourDone" : "backdropTourNext")}
      </button>
    </span>
  </div>`;
}
export { n as render };
