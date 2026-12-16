import "./warui-lit.mjs";
import { a as e } from "./warui-lit-html.mjs";
// packages/components/dist/components/stepper/features/mobile.js
function t(t, n) {
	let r = t.items.length, i = r ? (t.activeStep + 1) / r * 100 : 0, a = t.text("stepperAnnounce", {
		index: t.format(t.activeStep + 1),
		count: t.format(r),
		name: t.name(t.activeStep)
	});
	return e`<div class="mobile" part="list">
    ${n === "mobile-dots" ? e`<div class="dots" role="img" aria-label=${a}>
            ${t.items.map((n, r) => e`<i ?data-on=${r === t.activeStep}></i>`)}
          </div>` : n === "mobile-text" ? e`<strong>${a}</strong>` : e`<div
              class="bar"
              role="progressbar"
              aria-label=${a}
              aria-valuemin="0"
              aria-valuemax=${r}
              aria-valuenow=${t.activeStep + 1}
            >
              <span style="inline-size:${i}%"></span>
            </div>`}
  </div>`;
}
export { t as render };
