import { t as e } from "./warui-bar-chart-layout-shape.mjs";
import { s as t, t as n } from "./warui-lit-html.mjs";
import "./warui-lit.mjs";
// packages/components/dist/components/bar-chart/bar-chart-combo-math.js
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
// packages/components/dist/components/bar-chart/bar-chart-combo-render.js
function o(e, t, n) {
	let { rows: r, totals: o, horizontal: s, plot: c, scale: l } = n, u = e.all(t, r, o, "secondary"), d = i(Math.min(0, ...u), Math.max(0, ...u));
	if (d = [t.secondary?.min ?? d[0], t.secondary?.max ?? d[1]], t.secondary?.alignZero) {
		let e = l(0);
		d = a(d, s ? (e - c.x) / (c.width || 1) : (c.y + c.height - e) / (c.height || 1));
	}
	return {
		domain: d,
		secondary: (e) => {
			let t = (e - d[0]) / (d[1] - d[0] || 1);
			return s ? c.x + t * c.width : c.y + c.height - t * c.height;
		}
	};
}
function s(e, r) {
	let i = e.map((t, n) => t ? `${n && e[n - 1] ? "L" : "M"}${t.join(",")}` : "").join("");
	return t`<path class="overlay-line" part="overlay" d=${i} style="stroke:${r}"></path>
    ${e.map((e) => e ? t`<circle class="overlay-point" part="overlay" cx=${e[0]} cy=${e[1]} r="3" style="fill:${r}"></circle>` : n)}`;
}
function c(e, n, r, i) {
	let a = n.map((e, t) => t).filter((e) => n[e]);
	return t`<path class="overlay-area" part="overlay"
    d="M${a.map((e) => n[e].join(",")).join("L")}L${r.join("L")}Z"
    style="fill:${i};stroke:${i};fill-opacity:${e.fillOpacity ?? .3}"></path>`;
}
function l(e, [n, r], i, a, o) {
	if (e.type === "marker") {
		let s = i * (e.widthRatio ?? .8) / 2;
		return t`<line class="overlay-marker" part="overlay"
      x1=${a ? n : n - s} x2=${a ? n : n + s}
      y1=${a ? r - s : r} y2=${a ? r + s : r}
      style="stroke:${o}"></line>`;
	}
	let s = e.size ?? 4;
	return e.shape === "square" || e.shape === "diamond" ? t`<rect class="overlay-point" part="overlay" x=${n - s} y=${r - s}
        width=${s * 2} height=${s * 2} style="fill:${o}"
        transform=${e.shape === "diamond" ? `rotate(45 ${n} ${r})` : ""}></rect>` : t`<circle class="overlay-point" part="overlay" cx=${n} cy=${r} r=${s} style="fill:${o}"></circle>`;
}
function u(e, t, i, a, o) {
	let { rows: u, totals: d, horizontal: f, band: p, bandStart: m, scale: h } = i;
	if (i.percent && o.source === "stackTotal") return n;
	let g = o.axis === "secondary" ? a : h, _ = e.color(t, o), v = (e) => m(e) + p / 2, y = (e, t) => f ? [t, e] : [e, t], b = (t, n) => {
		let [r] = e.values(o, u[t], d[t], n);
		return r === void 0 ? void 0 : y(v(t), g(r));
	};
	if (o.type === "line" || o.type === "area") {
		let e = u.map((e, t) => b(t));
		return o.type === "line" ? s(e, _) : c(o, e, e.map((e, t) => t).filter((t) => e[t]).map((e) => (o.lowKey && b(e, o.lowKey)) ?? y(v(e), g(0))).reverse(), _);
	}
	return u.map((t, n) => e.values(o, t, d[n]).map((e, t) => {
		let i = r(o.seed ?? 1, n, t) * Math.min(1, o.jitter ?? 0) * p;
		return l(o, y(v(n) + i, g(e)), p, f, _);
	}));
}
function d(e, r, a, o, s) {
	let { horizontal: c, plot: l } = a, u = r.secondary, d = r.series.find((e) => e.label === u?.colorOf), f = d ? `fill:${e.color(r, d)}` : "", [p, m] = i(o[0], o[1]), h = (m - p) / 4, g = Array.from({ length: 13 }, (e, t) => (Math.ceil(o[0] / h - 1e-9) + t) * h).filter((e) => e <= o[1] + 1e-9);
	return t`<g class="secondary-axis">${g.map((e) => {
		let n = u?.format?.(e) ?? a.format(e);
		return c ? t`<text class="value-tick" part="tick" x=${s(e)} y=${l.y - 4}
          text-anchor="middle" style=${f}>${n}</text>` : t`<text class="value-tick" part="tick" x=${l.x + l.width + 6} y=${s(e)}
          dominant-baseline="middle" style=${f}>${n}</text>`;
	})}${u?.title && !c ? t`<text class="axis-title" text-anchor="end" x=${l.x + l.width + 40} y=${l.y - 8}>${u.title}</text>` : n}</g>`;
}
function f(e, r, i, a) {
	let { domain: s, secondary: c } = o(e, r, i), l = e.visible(r).filter((e) => (e.layer ?? "above") === a).sort((e, t) => (e.zIndex ?? 0) - (t.zIndex ?? 0));
	return t`<g class="overlays" aria-hidden="true">${l.map((t) => u(e, r, i, c, t))}</g>
    ${a === "above" && e.hasSecondary(r) ? d(e, r, i, s, c) : n}`;
}
// packages/components/dist/components/bar-chart/bar-chart-combo.js
var p = class {
	hidden = /* @__PURE__ */ new Set();
	visible(e) {
		return e.series.filter((e) => !this.hidden.has(e.label));
	}
	toggle(e) {
		this.hidden.delete(e) || this.hidden.add(e);
	}
	values(t, n, r, i = t.key) {
		if (t.source === "stackTotal") return [r];
		let a = e(n.datum, i ?? "");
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
	render(e, t, n) {
		return f(this, e, t, n);
	}
	summary(e, t, n, r) {
		return this.visible(e).map((e) => `${e.label}: ${t.map((t, i) => `${t.category} ${this.values(e, t, n[i]).map(r).join(" ")}`).join(", ")}`).join(". ");
	}
};
export { p as ComboController };
