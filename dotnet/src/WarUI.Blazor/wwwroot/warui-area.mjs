import "./warui-lit.mjs";
import { s as e, t } from "./warui-lit-html.mjs";
import { d as n, f as r, l as i, o as a } from "./warui-line-chart-core.mjs";
// packages/components/dist/components/line-chart/line-chart-area.js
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
	let n = {
		above: "",
		below: ""
	}, r, i = () => {
		r && r.top.length > 1 && (n[r.side] += `M${r.top.map((e) => `${o(e.x)} ${o(e.y)}`).join("L")}L${[...r.bot].reverse().map((e) => `${o(e.x)} ${o(e.y)}`).join("L")}Z`), r = void 0;
	}, a = (e, t, n) => {
		r && r.side !== e && i(), r ??= {
			side: e,
			top: [],
			bot: []
		}, r.top.push(t), r.bot.push(n);
	}, s = (e, t) => e.y <= t.y ? "above" : "below";
	for (let n = 0; n < e.length; n++) {
		let r = e[n], o = t[n];
		if (!r || !o) {
			i();
			continue;
		}
		let c = e[n - 1], l = t[n - 1];
		if (c && l && s(c, l) !== s(r, o) && c.y - l.y !== r.y - o.y) {
			let e = c.y - l.y, t = e / (e - (r.y - o.y)), n = {
				x: c.x + (r.x - c.x) * t,
				y: c.y + (r.y - c.y) * t
			};
			a(s(c, l), n, n), i(), a(s(r, o), n, n);
		}
		a(s(r, o), r, o);
	}
	return i(), n;
}
function u(e, t, n, r) {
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
function d(e, t, r) {
	return u(r, t.points.map((e) => e?.datum), (e, t) => n(a(e, t)), t.points.map((e) => e?.value ?? null));
}
function f(e, t, n) {
	t.area && (t.area.baseline === void 0 || t.area.baseline === "zero") && n.push(0), typeof t.area?.baseline == "number" && n.push(t.area.baseline);
	for (let r of t.bands) {
		let i = d(e, t, r);
		for (let e of [...i.low, ...i.high]) e !== null && n.push(e);
	}
}
function p(n, i, a, o) {
	let { mk: u, topPts: f, tops: p, gid: m, dom: h, at: g, top: _, ph: v } = o, y = [], b = i.area;
	if (b && (b.layer ?? "below") === a) {
		let a = b.range, o = (e) => a ? e.map((e, t) => t >= a[0] && t <= a[1] ? e : null) : e, d = b.between ? n.resolved.series.find((e) => e.id === b.between) : void 0, x = d ? u(d.points.map((e, t) => p.get(d.id)?.[t] ?? e?.value)) : void 0, S = g(c(b.baseline, h)), C = x ?? f.map((e) => e ? {
			x: e.x,
			y: S
		} : null), w = b.color ?? i.color, T = {
			tension: i.tension,
			clamp: i.clamp
		}, E = `area ${i.id}`, D = [], O = `var(--war-linechart-area-${i.slot + 1}, ${w})`;
		if (b.pattern) {
			let t = `${m}-pat`, n = b.pattern === "dots" ? e`<circle cx="4" cy="4" r="1.5" fill=${w}></circle>` : b.pattern === "lines" ? e`<path d="M0 4H8" stroke=${w} stroke-width="1.5"></path>` : b.pattern === "cross" ? e`<path d="M0 8L8 0M0 0L8 8" stroke=${w} stroke-width="1"></path>` : e`<path d="M0 8L8 0" stroke=${w} stroke-width="1.5"></path>`;
			D.push(e`<pattern id=${t} patternUnits="userSpaceOnUse" width="8" height="8">${n}</pattern>`), O = `url(#${t})`;
		} else if (b.threshold) {
			let t = r({ threshold: b.threshold }, h) ?? [];
			D.push(e`<linearGradient id=${`${m}-th`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1=${_} y2=${_ + v}>${t.map((t) => e`<stop offset=${t.offset} stop-color=${t.color}></stop>`)}</linearGradient>`), O = `url(#${m}-th)`;
		} else if (b.gradient) {
			let n = b.gradient === !0 ? {} : b.gradient, r = ((n.angle ?? 90) - 90) * Math.PI / 180, i = .5 + Math.sin(r) / 2, a = .5 + Math.cos(r) / 2, o = n.stops ?? [{
				offset: 0,
				color: w
			}, {
				offset: 1,
				color: w
			}];
			D.push(e`<linearGradient id=${`${m}-fill`} x1=${1 - i} y1=${1 - a} x2=${i} y2=${a}>${o.map((r, i) => e`<stop offset=${r.offset} stop-color=${r.color} stop-opacity=${n.stops ? t : i === 0 ? .7 : 0}></stop>`)}</linearGradient>`), O = `url(#${m}-fill)`;
		}
		let k = b.opacity ?? (b.gradient || b.pattern ? 1 : .2);
		if (b.signed && x) {
			let t = l(o(f), o(x));
			y.push(e`<path class="area signed" data-side="above" d=${t.above} fill=${b.signed.above} fill-opacity=${k}></path><path class="area signed" data-side="below" d=${t.below} fill=${b.signed.below} fill-opacity=${k}></path>`);
		} else {
			let t = s(o(f), o(C), i.curve, i.missing === "connect", T);
			y.push(e`${D}<path class=${E} part="area" d=${t} fill=${O} fill-opacity=${k}></path>`);
		}
	}
	if (a === "below") for (let [t, r] of i.bands.entries()) {
		let a = d(n, i, r), o = s(u(a.high), u(a.low), i.curve, i.missing === "connect", {});
		y.push(e`<path class="band" part="band" data-band=${t} d=${o} fill=${r.color ?? i.color} fill-opacity=${r.opacity ?? .15}></path>`);
	}
	return y;
}
export { d as bandOf, f as domainValues, p as fills };
