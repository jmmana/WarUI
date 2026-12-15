import "./warui-lit.mjs";
import { s as e } from "./warui-lit-html.mjs";
// packages/components/dist/components/candlestick-chart/features/navigator.js
function t(t, n, r, i, a) {
	let o = t.series, s = Math.min(...o.map((e) => e.c)), c = Math.max(...o.map((e) => e.c)), l = a.height - i + 4, u = (e) => n + e / Math.max(1, o.length - 1) * r, d = (e) => l + (1 - (e - s) / (c - s || 1)) * (i - 8), f = t.start, p = t.start + t.window.length * t.lod, m = (e) => {
		let i = (t.local2(e).x - n) / r * (o.length - 1);
		t.offset = Math.max(0, Math.min(o.length - t.visibleCount, Math.round(o.length - i - t.visibleCount / 2))), t.emit("range-change", {
			count: t.visibleCount,
			offset: t.offset
		});
	};
	return e`<g part="navigator" role="slider" tabindex="0" aria-label="History window" aria-valuemin="0" aria-valuemax=${o.length} aria-valuenow=${p}
        @click=${m} @pointermove=${(e) => e.buttons && m(e)}
        @keydown=${(e) => {
		if (e.key === "ArrowLeft") t.panBy(5);
		else if (e.key === "ArrowRight") t.panBy(-5);
		else return;
		e.preventDefault(), e.stopPropagation();
	}}>
      <rect x=${n} y=${l - 4} width=${r} height=${i - 2} style="fill:transparent"></rect>
      <path d="M${o.map((e, t) => `${u(t)} ${d(e.c)}`).join("L")}" style="fill:none;stroke:var(--war-color-secondary)"></path>
      <rect x=${u(f)} y=${l - 2} width=${Math.max(4, u(p) - u(f))} height=${i - 6} style="fill:var(--war-color-primary);opacity:0.2;stroke:var(--war-color-primary)"></rect></g>`;
}
export { t as render };
