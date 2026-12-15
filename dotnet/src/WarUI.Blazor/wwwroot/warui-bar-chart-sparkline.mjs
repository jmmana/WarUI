import "./warui-lit.mjs";
import { s as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/bar-chart/bar-chart-sparkline.js
function n(n, r, i, a, o) {
	let s = n.filter((e) => e !== null), c = r.mode === "winloss", [l, u] = c ? [-1, 1] : r.domain ?? [Math.min(0, ...s), Math.max(0, ...s)], d = (e) => a - (e - l) / (u - l || 1) * a, f = i / Math.max(1, n.length), p = r.gap ?? 1, m = d(Math.max(l, Math.min(u, 0))), h = Math.min(...s), g = Math.max(...s), _ = r.highlight ?? {}, v = (e, t) => _.max && e === g ? "max" : _.min && e === h ? "min" : _.last && t === n.length - 1 ? "last" : _.first && t === 0 ? "first" : e < 0 ? "negative" : e === 0 && c ? "draw" : "", y = c ? `${s.filter((e) => e > 0).length} wins, ${s.filter((e) => e < 0).length} losses, ${s.filter((e) => e === 0).length} draws` : `${s.length} values, from ${h} to ${g}, last ${s.at(-1)}`;
	return e`<svg class="sparkline" part="svg" role="img" width=${i} height=${a}
    aria-label="${o}: ${y}">
    ${r.band ? e`<rect class="spark-band" x="0" width=${i} y=${d(r.band[1])}
            height=${d(r.band[0]) - d(r.band[1])}></rect>` : t}
    ${n.map((n, i) => {
		if (n === null) return t;
		let a = c ? Math.sign(n) : n, o = a === 0;
		if (o && r.zero === "gap") return t;
		let s = d(Math.max(l, Math.min(u, a))), h = v(n, i);
		return e`<rect class="bar spark ${h}" part="bar" x=${i * f + p / 2}
        width=${Math.max(1, f - p)}
        y=${o ? m - 1 : Math.min(m, s)}
        height=${o ? 2 : Math.max(1, Math.abs(m - s))}
        style=${n < 0 && r.negativeColor ? `fill:${r.negativeColor}` : ""}></rect>`;
	})}
  </svg>`;
}
export { n as renderSparkline };
