import "./warui-lit.mjs";
import { s as e } from "./warui-lit-html.mjs";
import { r as t, t as n } from "./warui-bar-chart-layout.mjs";
// packages/components/dist/components/bar-chart/bar-chart-encoding.js
var r = (e) => `var(--war-color-${e})`, i = (e, t) => `color-mix(in srgb, ${r(e)} ${t}%, ${r("surface")})`, a = {
	default: [
		"primary",
		"success",
		"warning",
		"danger",
		"info",
		"secondary"
	].map(r),
	status: [
		"success",
		"warning",
		"danger",
		"info"
	].map(r),
	cool: [
		"primary",
		"info",
		"success",
		"secondary"
	].map(r),
	mono: [
		100,
		72,
		50,
		32
	].map((e) => i("primary", e))
};
function o(e, t) {
	return t.find((t) => {
		let [n, r] = Array.isArray(t.value) ? t.value : [t.value, t.value];
		return t.op === "lt" ? e < n : t.op === "lte" ? e <= n : t.op === "gt" ? e > n : t.op === "gte" ? e >= n : t.op === "eq" ? e === n : e >= n && e <= r;
	});
}
function s(t, n, r) {
	let i = {
		diagonal: 45,
		backslash: -45,
		vertical: 90
	}[n];
	return e`<pattern id=${t} width="8" height="8" patternUnits="userSpaceOnUse"
    patternTransform="rotate(${i ?? 0})">
    <rect width="8" height="8" style="fill:${r}"></rect>
    ${n === "dots" ? e`<circle class="pattern-ink" cx="4" cy="4" r="2"></circle>` : e`<rect class="pattern-ink" width="8" height="3"></rect>${n === "grid" ? e`<rect class="pattern-ink" width="3" height="8"></rect>` : ""}`}
  </pattern>`;
}
// packages/components/dist/components/bar-chart/bar-chart-theme.js
var c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map();
function u(e) {
	for (let t of Object.keys(e.tokens)) if (!t.startsWith("--")) throw Error(`Theme token "${t}" must start with --`);
	return e;
}
function d(e) {
	c.set(e.name, u(e));
}
function f(e) {
	let t = [], n = e;
	for (; n && c.has(n);) {
		let e = c.get(n);
		if (t.includes(e)) break;
		t.unshift(e), n = e.extends;
	}
	return {
		base: n ?? "light",
		tokens: Object.assign({}, ...t.map((e) => e.tokens))
	};
}
function p(e, t) {
	let n = Array.isArray(t) ? { light: t } : t;
	if (!n.light.length) throw Error("A palette needs a color");
	l.set(e, n);
}
function m(e) {
	let { data: r, series: i, width: a, height: o, horizontal: s = !1 } = e, c = n({
		data: r,
		keys: i.map((e) => e.key),
		stacks: i.map(() => e.stacked ? "" : void 0),
		horizontal: s,
		width: a,
		height: o,
		ratio: .8,
		tickCount: 5,
		labelLength: (e) => Math.max(0, ...e.map((e) => String(e).length))
	}), l = (n) => `${t(r[n], e.categoryKey) ?? ""}`, u = c.shapes.map((e) => ({
		category: l(e.category),
		series: i[e.series].label ?? i[e.series].key,
		value: e.value,
		x: e.x,
		y: e.y,
		width: e.width,
		height: e.height,
		fill: i[e.series].color ?? `var(--war-bar-chart-color-${e.series % 6 + 1}, var(--war-color-primary))`
	}));
	return {
		bars: u,
		ticks: c.ticks.map((e) => ({
			value: e,
			position: c.scale(e)
		})),
		plot: c.plot,
		getRootProps: () => ({
			width: a,
			height: o,
			role: "group",
			"aria-label": `Bar chart, ${r.length} categories`
		}),
		getBarProps: (e) => {
			let t = u[e];
			return {
				x: t.x,
				y: t.y,
				width: t.width,
				height: t.height,
				fill: t.fill,
				tabindex: e ? -1 : 0,
				"aria-label": `${t.category}, ${t.series}: ${t.value}`
			};
		}
	};
}
export { f as a, a as c, u as i, s as l, c as n, p as o, m as r, d as s, l as t, o as u };
