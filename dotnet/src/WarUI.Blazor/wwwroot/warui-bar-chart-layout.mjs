// packages/components/dist/components/bar-chart/bar-chart-scales.js
var e = /* @__PURE__ */ new Map();
function t(t, n) {
	if (t === "linear" || t === "log") throw Error(`war-bar-chart: "${t}" is built in`);
	e.set(t, n);
}
var n = (t) => t ? e.get(t) : void 0, r = () => ({
	map: (e) => Math.sign(e) * Math.log10(1 + Math.abs(e) / 1),
	invert: (e) => +Math.sign(e) * (10 ** Math.abs(e) - 1),
	ticks(e, t) {
		let n = /* @__PURE__ */ new Set([0]);
		for (let r = 0; 10 ** r <= Math.max(Math.abs(e), Math.abs(t)); r++) 10 ** r <= t && n.add(10 ** r), -(10 ** r) >= e && n.add(-(10 ** r));
		return [...n].sort((e, t) => e - t);
	}
});
// packages/components/dist/components/bar-chart/bar-chart-layout.js
function i(e, t) {
	return typeof t == "function" ? t(e) : String(t).split(".").reduce((e, t) => e?.[t], e);
}
function a(e, t, n) {
	let r = (t - e || 1) / Math.max(1, (n || 5) - 1), i = 10 ** Math.floor(Math.log10(r)), a = r / i, o = (a <= 1 ? 1 : a <= 2 ? 2 : a <= 2.5 ? 2.5 : a <= 5 ? 5 : 10) * i, s = Math.floor(e / o), c = Math.ceil((t === e ? e + 1 : t) / o);
	return Array.from({ length: c - s + 1 }, (e, t) => Number(((s + t) * o).toPrecision(12)));
}
function o(e, t, r, i) {
	if (i.type === "log") {
		let e = i.min && i.min > 0 ? i.min : 1, n = Math.ceil(Math.log10(Math.max(i.max ?? t, e * 10))), r = Math.floor(Math.log10(e)), a = Array.from({ length: n - r + 1 }, (e, t) => 10 ** (r + t));
		return {
			low: a[0],
			high: a.at(-1),
			ticks: a
		};
	}
	let o = n(i.type)?.({
		min: e,
		max: t
	});
	if (o) {
		let [n, a] = o.nice?.(e, t) ?? [e, t], s = i.min ?? (i.nice === !1 ? e : n), c = i.max ?? (i.nice === !1 ? t : a);
		return {
			low: s,
			high: c,
			ticks: o.ticks(s, c, r)
		};
	}
	let s = (t - e || 1) * (i.padding ?? 0), c = i.min ?? (e < 0 ? e - s : e), l = i.max ?? (t > 0 ? t + s : t), u = a(c, l, r), d = i.min ?? (i.nice === !1 ? c : u[0]), f = i.max ?? (i.nice === !1 ? l : u.at(-1)), p = i.tickValues, m = i.tickInterval;
	if (!p && m && m > 0) {
		let e = Math.ceil(d / m), t = Math.floor(f / m) - e + 1;
		p = Array.from({ length: Math.min(200, t) }, (t, n) => Number(((e + n) * m).toPrecision(12)));
	}
	return p ??= a(d, f, r), {
		low: d,
		high: f === d ? d + 1 : f,
		ticks: p.filter((e) => e >= d && e <= f)
	};
}
function s(e) {
	let { data: t, keys: r, stacks: a, horizontal: s, width: c, height: l } = e, u = e.categoryAxis ?? {}, d = e.valueAxis ?? {}, f = d.type === "log", p = [], m = a.map((e, t) => {
		let n = e === void 0 ? `series:${t}` : `stack:${e}`;
		return p.includes(n) || p.push(n), p.indexOf(n);
	}), h = e.baseline ?? 0, g = [], _ = [], v = [], y = [], b = (e, t) => {
		let n = i(e, t);
		return n == null || n === "" ? NaN : Number(n);
	}, x = h;
	t.forEach((t, n) => {
		if (e.waterfall) {
			let i = b(t, r[0]);
			if (!Number.isFinite(i)) return;
			let a = e.waterfall(t), o = a === "delta" ? x : h, s = a === "delta" ? x + i : x;
			x = s, v.push(o, s), g.push({
				id: `${n}-0`,
				category: n,
				series: 0,
				datum: t,
				value: a === "delta" ? i : s,
				kind: a === "delta" ? i < 0 ? "decrease" : "increase" : a
			}), _.push([o, s]);
			return;
		}
		let i = [], o = [], s = r.map((e, t) => t);
		if (e.stackOrder === "reverse") s.reverse();
		else if (e.stackOrder && e.stackOrder !== "none") {
			let n = e.stackOrder === "ascending" ? 1 : -1;
			s.sort((e, i) => n * (b(t, r[e]) - b(t, r[i])));
		}
		let c = e.diverge, l = c ? s.reduce((e, n) => c.sides[n] === "neutral" ? e + (b(t, r[n]) || 0) : e, 0) : 0, u = {
			negative: 0,
			positive: 0,
			neutral: 0
		};
		c?.neutralSplit ? (u.negative = -l / 2, u.positive = l / 2, u.neutral = -l / 2) : u.positive = l;
		for (let l of s) {
			let s = b(t, r[l]);
			if (!Number.isFinite(s)) continue;
			let d = m[l];
			if (c) {
				let e = c.sides[l] ?? "positive", r = u[e], i = e === "negative" ? r - Math.abs(s) : r + Math.abs(s);
				u[e] = i, v.push(r, i), g.push({
					id: `${n}-${l}`,
					category: n,
					series: l,
					datum: t,
					value: s
				}), _.push([r, i]);
				continue;
			}
			let f = a[l] !== void 0, p = e.lowKeys?.[l], x = h, S = s, C;
			if (p !== void 0) {
				if (C = b(t, p), !Number.isFinite(C)) continue;
				x = C;
			} else if (f) {
				let e = s < 0 ? o : i;
				x = e[d] ?? h, S = x + s, e[d] = S;
				let t = y.find((e) => e.category === n && e.slot === d);
				t ? t.value += s : y.push({
					category: n,
					slot: d,
					value: s
				});
			}
			v.push(x, S), g.push({
				id: `${n}-${l}`,
				category: n,
				series: l,
				datum: t,
				value: s,
				...C === void 0 ? {} : { low: C }
			}), _.push([x, S]);
		}
	}), (d.includeZero ?? e.lowKeys?.every((e) => !e)) !== !1 && v.push(h);
	let { low: S, high: C, ticks: w } = o(v.length ? Math.min(...v) : 0, v.length ? Math.max(...v) : 0, e.tickCount, d), T = typeof e.padding == "number" ? {
		top: e.padding,
		right: e.padding,
		bottom: e.padding,
		left: e.padding
	} : e.padding ?? {}, E = e.levelRoom ?? 0, D = Math.min(c / 3, Math.min(e.labelLength(w) * 7, s ? u.maxWidth ?? 1e400 : 1e400) + 12) + (s ? E : 0), O = d.title ? 18 : 0, k = u.title ? 18 : 0, A = d.position === "end", j = s && e.categoryEnd, M = s ? j ? 40 : D + k : A ? 8 : D + O, N = s ? j ? D + k : 40 : A ? D + O : 8, P = s ? 24 : (e.categoryRoom ?? 24) + E, F = !s && e.categoryTop, I = F ? 12 : P + (s ? O : k), L = M + (T.left ?? 0), R = 16 + (T.top ?? 0) + (F ? P + k - 16 : 0), z = {
		x: L,
		y: R,
		width: Math.max(0, c - L - N - (T.right ?? 0)),
		height: Math.max(0, l - R - I - (T.bottom ?? 0))
	}, B = n(d.type)?.({
		min: S,
		max: C
	}), V = (e) => B ? B.map(e) : f ? Math.log10(Math.max(e, S)) : e, H = (e) => {
		let t = (V(e) - V(S)) / (V(C) - V(S));
		return d.reverse && (t = 1 - t), s ? z.x + t * z.width : z.y + z.height - t * z.height;
	}, U = s ? z.height : z.width, W = Math.max(1, t.length), G = Math.max(0, u.paddingOuter ?? e.outerRatio ?? 0), K = U / (W + G * 2), q = u.paddingInner ?? e.gapRatio, J = Math.min(1, Math.max(.05, q === void 0 ? e.ratio || .8 : 1 - q)), Y = (s ? z.y : z.x) + K * G, X = (e) => Y + K * (u.reverse ? t.length - 1 - e : e), Z = Math.min(1, Math.max(0, e.overlap ?? 0)), Q = (t, n) => {
		let r = e.collapse ? [...new Set(g.filter((e) => e.category === t).map((e) => m[e.series]))].sort((e, t) => e - t) : p.map((e, t) => t), i = Math.max(1, r.length), a = K * J / (i - (i - 1) * Z), o = e.barWidth ?? a * (1 - (e.barPadding ?? 0));
		o = Math.min(o, e.maxWidth ?? 1e400), o = Math.max(o, e.minWidth ?? 0);
		let s = e.barWidth === void 0 && e.maxWidth === void 0 ? a * (1 - Z) : o * (1 - Z) + a * (e.barPadding ?? 0), c = s * (i - 1) + o;
		return {
			offset: X(t) + (K - c) / 2 + s * Math.max(0, r.indexOf(n)),
			thickness: o
		};
	};
	return {
		shapes: g.map((t, n) => {
			let [r, i] = _[n], a = H(r), o = H(i), c = e.minLength ?? 0;
			t.value !== 0 && Math.abs(o - a) < c && (o = a + (i >= r != !!d.reverse === s ? 1 : -1) * c);
			let { offset: l, thickness: u } = Q(t.category, m[t.series]), f = Math.min(a, o), p = Math.abs(a - o);
			return s ? {
				...t,
				x: f,
				y: l,
				width: p,
				height: u
			} : {
				...t,
				x: l,
				y: f,
				width: u,
				height: p
			};
		}),
		ticks: w,
		scale: H,
		plot: z,
		band: K,
		bandStart: X,
		stackTotals: y.map((e) => {
			let { offset: t, thickness: n } = Q(e.category, e.slot);
			return {
				category: e.category,
				value: e.value,
				along: t + n / 2,
				end: H(h + e.value)
			};
		}),
		low: S,
		high: C
	};
}
export { r as a, t as i, a as n, i as r, s as t };
