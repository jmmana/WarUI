import "./warui-lit.mjs";
import { s as e, t } from "./warui-lit-html.mjs";
import { r as n } from "./warui-bar-chart-layout.mjs";
// packages/components/dist/components/bar-chart/bar-chart-combo.js
function r(e, t, n) {
	let r = Math.sin(e * 997 + t * 131 + n * 17) * 43758.5453;
	return r - Math.floor(r) - .5;
}
function i(e, t) {
	let n = (t - e || Math.abs(t) || 1) / 4, r = 10 ** Math.floor(Math.log10(n)), i = [
		1,
		2,
		2.5,
		5,
		10
	].find((e) => e * r >= n) * r;
	return [Math.floor(e / i) * i, Math.ceil(t / i) * i];
}
function a([e, t], n) {
	if (n <= 0) return [0, Math.max(t, 0)];
	if (n >= 1) return [Math.min(e, 0), 0];
	let r = Math.max(-e / n, t / (1 - n));
	return [-n * r, (1 - n) * r];
}
var o = class {
	hidden = /* @__PURE__ */ new Set();
	visible(e) {
		return e.series.filter((e) => !this.hidden.has(e.label));
	}
	toggle(e) {
		this.hidden.delete(e) || this.hidden.add(e);
	}
	values(e, t, r, i = e.key) {
		if (e.source === "stackTotal") return [r];
		let a = n(t.datum, i ?? "");
		return (Array.isArray(a) ? a : [a]).filter((e) => e != null && e !== "").map(Number).filter(Number.isFinite);
	}
	all(e, t, n, r) {
		return this.visible(e).filter((e) => (e.axis ?? "primary") === r).flatMap((e) => t.flatMap((t, r) => [...this.values(e, t, n[r]), ...e.lowKey ? this.values(e, t, 0, e.lowKey) : []]));
	}
	hasSecondary(e) {
		return this.visible(e).some((e) => e.axis === "secondary");
	}
	extent(e, t, n, r) {
		let a = this.all(e, t, n, "primary");
		if (!a.length) return {};
		let o = r ? n : t.flatMap((e) => e.values.map((e) => e ?? 0)), [s, c] = i(Math.min(0, ...a, ...o), Math.max(0, ...a, ...o));
		return {
			min: s,
			max: c
		};
	}
	rows(e, t, n, r) {
		return this.visible(e).map((i) => {
			let a = this.values(i, t, n);
			return {
				label: i.label,
				value: a[0] ?? null,
				text: a.map((t) => i.axis === "secondary" && e.secondary?.format ? e.secondary.format(t) : r(t)).join(", ") || "–",
				color: this.color(e, i)
			};
		});
	}
	color(e, t) {
		let n = [
			"danger",
			"warning",
			"info",
			"secondary"
		][e.series.indexOf(t) % 4];
		return t.color ?? `var(--war-color-${n})`;
	}
	render(n, o, s) {
		let { rows: c, totals: l, horizontal: u, plot: d, band: f, bandStart: p, scale: m } = o, h = this.all(n, c, l, "secondary"), g = i(Math.min(0, ...h), Math.max(0, ...h));
		if (g = [n.secondary?.min ?? g[0], n.secondary?.max ?? g[1]], n.secondary?.alignZero) {
			let e = m(0);
			g = a(g, u ? (e - d.x) / (d.width || 1) : (d.y + d.height - e) / (d.height || 1));
		}
		let _ = (e) => {
			let t = (e - g[0]) / (g[1] - g[0] || 1);
			return u ? d.x + t * d.width : d.y + d.height - t * d.height;
		}, v = (e, t) => u ? [t, e] : [e, t], y = (i) => {
			if (o.percent && i.source === "stackTotal") return t;
			let a = i.axis === "secondary" ? _ : m, s = this.color(n, i), d = (e) => p(e) + f / 2, h = (e, t) => {
				let [n] = this.values(i, c[e], l[e], t);
				return n === void 0 ? void 0 : v(d(e), a(n));
			};
			if (i.type === "line" || i.type === "area") {
				let n = c.map((e, t) => h(t)), r = n.map((e, t) => e ? `${t && n[t - 1] ? "L" : "M"}${e.join(",")}` : "").join("");
				if (i.type === "line") return e`<path class="overlay-line" part="overlay" d=${r} style="stroke:${s}"></path>
            ${n.map((n) => n ? e`<circle class="overlay-point" part="overlay" cx=${n[0]} cy=${n[1]} r="3" style="fill:${s}"></circle>` : t)}`;
				let o = c.map((e, t) => t).filter((e) => n[e]), l = o.map((e) => (i.lowKey && h(e, i.lowKey)) ?? v(d(e), a(0))).reverse();
				return e`<path class="overlay-area" part="overlay"
          d="M${o.map((e) => n[e].join(",")).join("L")}L${l.join("L")}Z"
          style="fill:${s};stroke:${s};fill-opacity:${i.fillOpacity ?? .3}"></path>`;
			}
			return c.map((t, n) => this.values(i, t, l[n]).map((t, o) => {
				let c = r(i.seed ?? 1, n, o) * Math.min(1, i.jitter ?? 0) * f, [l, p] = v(d(n) + c, a(t));
				if (i.type === "marker") {
					let t = f * (i.widthRatio ?? .8) / 2;
					return e`<line class="overlay-marker" part="overlay"
              x1=${u ? l : l - t} x2=${u ? l : l + t}
              y1=${u ? p - t : p} y2=${u ? p + t : p}
              style="stroke:${s}"></line>`;
				}
				let m = i.size ?? 4;
				return i.shape === "square" || i.shape === "diamond" ? e`<rect class="overlay-point" part="overlay" x=${l - m} y=${p - m}
                width=${m * 2} height=${m * 2} style="fill:${s}"
                transform=${i.shape === "diamond" ? `rotate(45 ${l} ${p})` : ""}></rect>` : e`<circle class="overlay-point" part="overlay" cx=${l} cy=${p} r=${m} style="fill:${s}"></circle>`;
			}));
		}, b = this.visible(n).filter((e) => (e.layer ?? "above") === s).sort((e, t) => (e.zIndex ?? 0) - (t.zIndex ?? 0)), x = n.secondary, S = n.series.find((e) => e.label === x?.colorOf), C = S ? `fill:${this.color(n, S)}` : "", [w, T] = i(g[0], g[1]), E = (T - w) / 4, D = Array.from({ length: 13 }, (e, t) => (Math.ceil(g[0] / E - 1e-9) + t) * E).filter((e) => e <= g[1] + 1e-9);
		return e`<g class="overlays" aria-hidden="true">${b.map(y)}</g>
      ${s === "above" && this.hasSecondary(n) ? e`<g class="secondary-axis">${D.map((t) => {
			let n = x?.format?.(t) ?? o.format(t);
			return u ? e`<text class="value-tick" part="tick" x=${_(t)} y=${d.y - 4}
                    text-anchor="middle" style=${C}>${n}</text>` : e`<text class="value-tick" part="tick" x=${d.x + d.width + 6} y=${_(t)}
                    dominant-baseline="middle" style=${C}>${n}</text>`;
		})}${x?.title && !u ? e`<text class="axis-title" text-anchor="end" x=${d.x + d.width + 40} y=${d.y - 8}>${x.title}</text>` : t}</g>` : t}`;
	}
	summary(e, t, n, r) {
		return this.visible(e).map((e) => `${e.label}: ${t.map((t, i) => `${t.category} ${this.values(e, t, n[i]).map(r).join(" ")}`).join(", ")}`).join(". ");
	}
};
export { o as ComboController };
