import "./warui-lit.mjs";
import { s as e } from "./warui-lit-html.mjs";
// packages/components/dist/components/org-chart/features/controls.js
function t(t, n) {
	return e`<g part="controls">${[
		[
			"+",
			"Zoom in",
			() => t.zoomIn()
		],
		[
			"−",
			"Zoom out",
			() => t.zoomOut()
		],
		[
			"⤢",
			"Fit to the box",
			() => t.fit()
		]
	].map(([t, r, i], a) => e`<g role="button" tabindex="0" aria-label=${r} transform="translate(${n.width - 20} ${14 + a * 24})" style="cursor:pointer"
        @click=${(e) => {
		e.stopPropagation(), i();
	}}
        @keydown=${(e) => {
		(e.key === "Enter" || e.key === " ") && (e.stopPropagation(), e.preventDefault(), i());
	}}>
        <rect x="-10" y="-10" width="20" height="20" rx="4" style="fill:var(--war-color-surface);stroke:var(--war-color-border)"></rect>
        <text text-anchor="middle" dominant-baseline="central" style="font-size:12px;fill:var(--war-color-on-surface)">${t}</text></g>`)}</g>`;
}
export { t as render };
