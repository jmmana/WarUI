import { a as e, c as t, t as n } from "./warui-slider-value-scale.mjs";
// packages/components/dist/components/slider/slider-axis-format.js
function r(e, t, n) {
	let r = Math.max(0, Math.round(e)), i = new Date(Date.UTC(2e3, 0, 1, 0, 0, r));
	try {
		return new Intl.DateTimeFormat(t, {
			hour: "2-digit",
			minute: "2-digit",
			timeZone: n
		}).format(i);
	} catch {
		let e = Math.floor(r / 3600) % 24, t = Math.floor(r % 3600 / 60);
		return `${String(e).padStart(2, "0")}:${String(t).padStart(2, "0")}`;
	}
}
function i(e, t, n, i, a) {
	let o = a || "UTC";
	if (t === "time") return r(e, i, o);
	let s = new Date(e);
	try {
		return t === "datetime" && n <= 1728e5 ? new Intl.DateTimeFormat(i, {
			month: "short",
			day: "numeric",
			hour: "2-digit",
			minute: "2-digit",
			timeZone: o
		}).format(s) : n >= 63072e6 ? new Intl.DateTimeFormat(i, {
			year: "numeric",
			timeZone: o
		}).format(s) : n >= 5184e6 ? new Intl.DateTimeFormat(i, {
			month: "short",
			year: n >= 2592e7 ? "numeric" : void 0,
			timeZone: o
		}).format(s) : new Intl.DateTimeFormat(i, {
			month: "short",
			day: "numeric",
			timeZone: o
		}).format(s);
	} catch {
		return s.toISOString().slice(0, 10);
	}
}
function a(e, t) {
	let n = t - e;
	if (n <= 0) return [e];
	if (n >= 63072e6) return o(e, t);
	if (n >= 5184e6) return s(e, t);
	if (n >= 12096e5) return c(e, t);
	if (n >= 1728e5) return l(e, t);
	let r = 36e5, i = n > 864e5 ? r * 6 : r * 4, a = [];
	for (let n = e; n <= t + 1 && (a.push(Math.min(t, n)), !(n >= t)); n += i);
	return a[a.length - 1] < t && a.push(t), a;
}
function o(e, t) {
	let n = new Date(e).getUTCFullYear(), r = new Date(t).getUTCFullYear(), i = Math.max(1, r - n), a = i > 10 ? Math.ceil(i / 6) : 1, o = [];
	for (let i = n; i <= r; i += a) {
		let n = Date.UTC(i, 0, 1);
		n >= e && n <= t && o.push(n);
	}
	return (o.length === 0 || o[0] > e) && o.unshift(e), o[o.length - 1] < t && o.push(t), o;
}
function s(e, t) {
	let n = new Date(e), r = n.getUTCFullYear(), i = n.getUTCMonth(), a = [], o = 0;
	for (; o < 48;) {
		o += 1;
		let n = Date.UTC(r, i, 1);
		if (n > t) break;
		n >= e && a.push(n), i += 1, i >= 12 && (i = 0, r += 1);
	}
	return (a.length === 0 || a[0] > e) && a.unshift(e), a[a.length - 1] < t && a.push(t), a;
}
function c(e, n) {
	let r = [], i = t * 7;
	for (let t = e; t <= n + 1 && (r.push(Math.min(n, t)), !(t >= n)); t += i);
	return r[r.length - 1] < n && r.push(n), r;
}
function l(e, n) {
	let r = [];
	for (let i = e; i <= n + 1 && (r.push(Math.min(n, i)), !(i >= n)); i += t);
	return r[r.length - 1] < n && r.push(n), r;
}
function u(e, t) {
	let n = t - e;
	if (n <= 0) return [e];
	let r = 21600;
	n <= 3600 ? r = 900 : n <= 10800 ? r = 1800 : n <= 28800 ? r = 3600 : n <= 57600 ? r = 7200 : n <= 86400 && (r = 14400);
	let i = [], a = Math.ceil(e / r) * r;
	a > e && i.push(e);
	for (let e = a; e <= t && (i.push(e), !(i.length > 60)); e += r);
	return i[i.length - 1] < t && i.push(t), i;
}
// packages/components/dist/components/slider/slider-axis-compute.js
function d(e) {
	let { ticks: t, minorTicks: n, min: r, max: i, step: a, scale: o, scaleExponent: s, scaleFn: c, axis: l, type: u, locale: d, timeZone: g, trackWidth: _, formatTick: v, tickFormat: y } = e, b = l === "date" || l === "time" || l === "datetime";
	if (!(t !== null && t !== !1 && t !== 0 || b) || i <= r) return [];
	let x = i - r, S = [];
	S = p(t, x, r, i, S, b, l, o, s, c, a);
	let C = m(S), w = Math.max(2, Math.floor((_ > 0 ? _ : 320) / 56)), T = C.length > w ? Math.ceil((C.length - 1) / (w - 1)) : 1, E = f(y, u, l, d, b, x, g, v), D = [];
	return h(C, r, i, o, s, c, T, D, E, Number.isInteger(n) && n > 0 ? Math.min(n, 10) : 0), D;
}
function f(e, t, n, r, a, o, s, c) {
	return (l) => {
		if (typeof e == "function") try {
			let i = e(t === "date" || n === "date" || n === "datetime" ? new Date(l) : l, r);
			if (typeof i == "string") return i;
		} catch {}
		return a ? i(l, n, o, r, s) : c(l);
	};
}
function p(e, t, r, i, o, s, c, l, d, f, p) {
	if (typeof e == "number" && Number.isFinite(e) && e > 0) {
		let n = Math.min(200, Math.floor(t / e));
		for (let t = 0; t <= n; t += 1) {
			let n = Number((r + t * e).toFixed(8));
			n <= i + 1e-9 && o.push(Math.min(i, n));
		}
		(o.length === 0 || Math.abs(o[o.length - 1] - i) > 1e-6) && o.push(i);
	} else if (s) o = c === "time" ? u(r, i) : a(r, i);
	else if (l === "log" && r > 0 && i > r) {
		let e = Math.floor(Math.log10(r)), t = Math.ceil(Math.log10(i)), n = /* @__PURE__ */ new Set();
		n.add(r);
		for (let a = e; a <= t; a += 1) {
			let e = 10 ** a;
			e > r && e < i && n.add(e);
		}
		n.add(i), o = Array.from(n).sort((e, t) => e - t);
	} else if (l !== "linear") for (let e = 0; e <= 4; e += 1) {
		let t = e / 4;
		o.push(n(t, r, i, l, d, f));
	}
	else {
		let e = t / 5, n = p > 0 && t / p <= 10 ? p : Math.max(p, e), a = Math.min(20, Math.max(1, Math.round(t / n)));
		for (let e = 0; e <= a; e += 1) {
			let n = e === a ? i : Number((r + t * e / a).toFixed(8));
			o.push(n);
		}
	}
	return o;
}
function m(e) {
	let t = [];
	for (let n of e) {
		let e = t[t.length - 1];
		(e === void 0 || Math.abs(n - e) > 1e-9) && t.push(n);
	}
	return t;
}
function h(t, r, i, a, o, s, c, l, u, d) {
	for (let f = 0; f < t.length; f += 1) {
		let p = t[f], m = e(p, r, i, a, o, s), h = f === t.length - 1, g = f % c === 0 || h;
		if (l.push({
			rawValue: p,
			percent: m,
			major: !0,
			label: u(p),
			showLabel: g
		}), d > 0 && f < t.length - 1) {
			let c = t[f + 1], u = e(c, r, i, a, o, s);
			for (let e = 1; e <= d; e += 1) {
				let t = e / (d + 1), c = m + (u - m) * t, f = n(c / 100, r, i, a, o, s);
				l.push({
					rawValue: f,
					percent: c,
					major: !1,
					label: "",
					showLabel: !1
				});
			}
		}
	}
}
export { d as t };
