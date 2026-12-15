import "./warui-lit.mjs";
import { s as e } from "./warui-lit-html.mjs";
// packages/components/dist/components/scatter-chart/features/density.js
function t(t, n, r) {
	let i = t.heatCells, a = (r.right - r.left) / i, o = /* @__PURE__ */ new Map();
	for (let e of n) {
		let t = Math.floor((r.x.to(e.x) - r.left) / a), n = Math.floor((r.y.to(e.y) - r.top) / a), i = o.get(`${t},${n}`) ?? {
			i: t,
			j: n,
			count: 0
		};
		i.count++, o.set(`${t},${n}`, i);
	}
	let s = Math.max(1, ...[...o.values()].map((e) => e.count));
	return [...o.values()].map((t) => e`<rect part="cell" x=${r.left + t.i * a} y=${r.top + t.j * a} width=${a} height=${a} style="fill:var(--war-color-primary);opacity:${.15 + .85 * t.count / s}"><title>${t.count}</title></rect>`);
}
function n(t, n) {
	let r = (e, n, r) => {
		let i = Array(16).fill(0);
		for (let a of t) {
			let t = Math.floor((e(a) - n) / (r - n) * 16);
			i[Math.max(0, Math.min(15, t))]++;
		}
		return i;
	}, i = r((e) => n.x.to(e.x), n.left, n.right), a = r((e) => n.y.to(e.y), n.top, n.bottom), o = (n.right - n.left) / 16, s = (n.bottom - n.top) / 16, c = "fill:var(--war-color-primary);opacity:0.5";
	return [...i.map((t, r) => {
		let a = t / Math.max(...i) * 28;
		return e`<rect part="marginal" x=${n.left + r * o + 1} y=${n.top - 3 - a} width=${o - 2} height=${a} style=${c}></rect>`;
	}), ...a.map((t, r) => {
		let i = t / Math.max(...a) * 28;
		return e`<rect part="marginal" x=${n.right + 3} y=${n.top + r * s + 1} width=${i} height=${s - 2} style=${c}></rect>`;
	})];
}
export { t as heat, n as histograms };
