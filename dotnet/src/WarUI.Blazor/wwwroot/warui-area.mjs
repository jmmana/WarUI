import "./warui-lit.mjs";
import { s as e, t } from "./warui-lit-html.mjs";
import { c as n, d as r, i, l as a } from "./warui-line-chart-paths.mjs";
// packages/components/dist/components/line-chart/features/line-chart-area.js
var o = (e) => String(Math.round(e * 100) / 100);
function s(e, t, n, r, a = {}) {
	let o = [], s = [];
	return e.forEach((e, n) => {
		e && t[n] ? s.push(n) : !r && s.length && (o.push(s), s = []);
	}), s.length && o.push(s), o.map((r) => {
		let o = r.map((t) => e[t]), s = r.map((e) => t[e]).reverse(), c = i([o], n, a), l = i([s], n, a).replace(/^M/, "L");
		return o.length < 2 ? "" : `${c}${l}Z`;
	}).join("");
}
function c(e, t) {
	return typeof e == "number" ? e : e === "min" ? t.min : e === "max" ? t.max : Math.min(t.max, Math.max(t.min, 0));
}
function l(e, t) {
	let n = (e) => `${o(e.x)} ${o(e.y)}`;
	return `M${e.map(n).join("L")}L${[...t].reverse().map(n).join("L")}Z`;
}
function u(e, t, n, r) {
	let i = e.y - t.y, a = i / (i - (n.y - r.y));
	return {
		x: e.x + (n.x - e.x) * a,
		y: e.y + (n.y - e.y) * a
	};
}
function d(e, t) {
	let n = {
		above: "",
		below: ""
	}, r, i = () => {
		r && r.top.length > 1 && (n[r.side] += l(r.top, r.bot)), r = void 0;
	}, a = (e, t, n) => {
		r && r.side !== e && i(), r ??= {
			side: e,
			top: [],
			bot: []
		}, r.top.push(t), r.bot.push(n);
	}, o = (e, t) => e.y <= t.y ? "above" : "below";
	for (let n = 0; n < e.length; n++) {
		let r = e[n], s = t[n];
		if (!r || !s) {
			i();
			continue;
		}
		let c = e[n - 1], l = t[n - 1];
		if (c && l && o(c, l) !== o(r, s) && c.y - l.y !== r.y - s.y) {
			let e = u(c, l, r, s);
			a(o(c, l), e, e), i(), a(o(r, s), e, e);
		}
		a(o(r, s), r, s);
	}
	return i(), n;
}
function f(e, t, n, r) {
	let i = [], a = [];
	return t.forEach((t, o) => {
		if (e.spread) {
			let s = r[o] ?? null, c = t === void 0 ? null : n(t, e.spread), l = e.k ?? 1;
			i.push(s === null || c === null ? null : s - l * c), a.push(s === null || c === null ? null : s + l * c);
		} else i.push(t === void 0 || !e.low ? null : n(t, e.low)), a.push(t === void 0 || !e.high ? null : n(t, e.high));
	}), {
		low: i,
		high: a
	};
}
// packages/components/dist/components/line-chart/features/area.js
function p(e, t, n) {
	return f(n, t.points.map((e) => e?.datum), (e, t) => r(a(e, t)), t.points.map((e) => e?.value ?? null));
}
function m(e, t, n) {
	t.area && (t.area.baseline === void 0 || t.area.baseline === "zero") && n.push(0), typeof t.area?.baseline == "number" && n.push(t.area.baseline);
	for (let r of t.bands) {
		let i = p(e, t, r);
		for (let e of [...i.low, ...i.high]) e !== null && n.push(e);
	}
}
function h(t, n) {
	return t === "dots" ? e`<circle cx="4" cy="4" r="1.5" fill=${n}></circle>` : t === "lines" ? e`<path d="M0 4H8" stroke=${n} stroke-width="1.5"></path>` : t === "cross" ? e`<path d="M0 8L8 0M0 0L8 8" stroke=${n} stroke-width="1"></path>` : e`<path d="M0 8L8 0" stroke=${n} stroke-width="1.5"></path>`;
}
function g(r, i, a) {
	let { gid: o, dom: s, top: c, ph: l } = i, u = r.area, d = [], f = `var(--war-linechart-area-${r.slot + 1}, ${a})`;
	if (u.pattern) {
		let t = `${o}-pat`;
		d.push(e`<pattern id=${t} patternUnits="userSpaceOnUse" width="8" height="8">${h(u.pattern, a)}</pattern>`), f = `url(#${t})`;
	} else if (u.threshold) {
		let t = n({ threshold: u.threshold }, s) ?? [];
		d.push(e`<linearGradient id=${`${o}-th`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1=${c} y2=${c + l}>${t.map((t) => e`<stop offset=${t.offset} stop-color=${t.color}></stop>`)}</linearGradient>`), f = `url(#${o}-th)`;
	} else if (u.gradient) {
		let n = u.gradient === !0 ? {} : u.gradient, r = ((n.angle ?? 90) - 90) * Math.PI / 180, i = .5 + Math.sin(r) / 2, s = .5 + Math.cos(r) / 2, c = n.stops ?? [{
			offset: 0,
			color: a
		}, {
			offset: 1,
			color: a
		}];
		d.push(e`<linearGradient id=${`${o}-fill`} x1=${1 - i} y1=${1 - s} x2=${i} y2=${s}>${c.map((r, i) => e`<stop offset=${r.offset} stop-color=${r.color} stop-opacity=${n.stops ? t : i === 0 ? .7 : 0}></stop>`)}</linearGradient>`), f = `url(#${o}-fill)`;
	}
	return {
		fill: f,
		defs: d
	};
}
function _(t, n, r) {
	let { mk: i, topPts: a, tops: o, dom: l, at: u } = r, f = n.area, p = f.range, m = (e) => p ? e.map((e, t) => t >= p[0] && t <= p[1] ? e : null) : e, h = f.between ? t.resolved.series.find((e) => e.id === f.between) : void 0, _ = h ? i(h.points.map((e, t) => o.get(h.id)?.[t] ?? e?.value)) : void 0, v = u(c(f.baseline, l)), y = _ ?? a.map((e) => e ? {
		x: e.x,
		y: v
	} : null), { fill: b, defs: x } = g(n, r, f.color ?? n.color), S = f.opacity ?? (f.gradient || f.pattern ? 1 : .2);
	if (f.signed && _) {
		let t = d(m(a), m(_));
		return e`<path class="area signed" data-side="above" d=${t.above} fill=${f.signed.above} fill-opacity=${S}></path><path class="area signed" data-side="below" d=${t.below} fill=${f.signed.below} fill-opacity=${S}></path>`;
	}
	let C = s(m(a), m(y), n.curve, n.missing === "connect", {
		tension: n.tension,
		clamp: n.clamp
	});
	return e`${x}<path class=${`area ${n.id}`} part="area" d=${C} fill=${b} fill-opacity=${S}></path>`;
}
function v(t, n, r, i) {
	let a = [];
	if (n.area && (n.area.layer ?? "below") === r && a.push(_(t, n, i)), r === "below") for (let [r, o] of n.bands.entries()) {
		let c = p(t, n, o), l = s(i.mk(c.high), i.mk(c.low), n.curve, n.missing === "connect", {});
		a.push(e`<path class="band" part="band" data-band=${r} d=${l} fill=${o.color ?? n.color} fill-opacity=${o.opacity ?? .15}></path>`);
	}
	return a;
}
export { p as bandOf, m as domainValues, v as fills, v as renderFills };
