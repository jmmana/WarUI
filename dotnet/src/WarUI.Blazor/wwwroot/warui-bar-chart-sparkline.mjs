import "./warui-lit.mjs";
import { s as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/bar-chart/bar-chart-sparkline.js
function n(e, t, n) {
	let r = t.highlight ?? {}, i = t.mode === "winloss", a = Math.min(...n), o = Math.max(...n);
	return (t, n) => r.max && t === o ? "max" : r.min && t === a ? "min" : r.last && n === e.length - 1 ? "last" : r.first && n === 0 ? "first" : t < 0 ? "negative" : t === 0 && i ? "draw" : "";
}
function r(e, t) {
	return t ? `${e.filter((e) => e > 0).length} wins, ${e.filter((e) => e < 0).length} losses, ${e.filter((e) => e === 0).length} draws` : `${e.length} values, from ${Math.min(...e)} to ${Math.max(...e)}, last ${e.at(-1)}`;
}
function i(i, a, o, s, c) {
	let l = i.filter((e) => e !== null), u = a.mode === "winloss", [d, f] = u ? [-1, 1] : a.domain ?? [Math.min(0, ...l), Math.max(0, ...l)], p = (e) => s - (e - d) / (f - d || 1) * s, m = o / Math.max(1, i.length), h = a.gap ?? 1, g = p(Math.max(d, Math.min(f, 0))), _ = n(i, a, l), v = r(l, u);
	return e`<svg class="sparkline" part="svg" role="img" width=${o} height=${s}
    aria-label="${c}: ${v}">
    ${a.band ? e`<rect class="spark-band" x="0" width=${o} y=${p(a.band[1])}
            height=${p(a.band[0]) - p(a.band[1])}></rect>` : t}
    ${i.map((n, r) => {
		if (n === null) return t;
		let i = u ? Math.sign(n) : n, o = i === 0;
		if (o && a.zero === "gap") return t;
		let s = p(Math.max(d, Math.min(f, i))), c = _(n, r);
		return e`<rect class="bar spark ${c}" part="bar" x=${r * m + h / 2}
        width=${Math.max(1, m - h)}
        y=${o ? g - 1 : Math.min(g, s)}
        height=${o ? 2 : Math.max(1, Math.abs(g - s))}
        style=${n < 0 && a.negativeColor ? `fill:${a.negativeColor}` : ""}></rect>`;
	})}
  </svg>`;
}
export { i as renderSparkline };
