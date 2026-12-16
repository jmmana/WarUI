import "./warui-lit.mjs";
import { s as e } from "./warui-lit-html.mjs";
// packages/components/dist/components/org-chart/features/minimap.js
function t(t, n, r, i, a, o) {
	let s = Math.min(112 / n.width, 72 / n.height), c = r.width - 120 - 8, l = r.height - 80 - 8;
	return e`<g part="minimap" aria-hidden="true" transform="translate(${c} ${l})">
    <rect width=${120} height=${80} style="fill:var(--war-color-surface);stroke:var(--war-color-border)"></rect>
    <g transform="translate(4 4) scale(${s})">${n.placed.map((t) => e`<rect x=${t.x} y=${t.y} width=${t.width} height=${t.height} style="fill:var(--war-color-on-surface);opacity:.45"></rect>`)}
    <rect x=${-a / i} y=${-o / i} width=${r.width / i} height=${r.height / i} style="fill:var(--war-color-primary);fill-opacity:.12;stroke:var(--war-color-primary);stroke-width:${2 / s}"></rect></g></svg>`;
}
export { t as render };
