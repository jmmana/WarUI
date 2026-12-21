// packages/components/dist/components/sparkline/sparkline-core-part-1.js
var e = (e) => e.replace(/\p{Nd}/gu, (e) => {
	let t = e.codePointAt(0), n = t;
	for (; t - n < 9 && /\p{Nd}/u.test(String.fromCodePoint(n - 1));) n--;
	return String((t - n) % 10);
}).replaceAll("٫", ".").replaceAll("٬", ""), t = (t) => {
	if (t instanceof Date) return t.getTime();
	if (typeof t == "string" && t.trim() === "") return null;
	let n = typeof t == "number" ? t : typeof t == "string" ? Number(e(t)) : NaN;
	return Number.isFinite(n) ? n : null;
};
function n(e, n = {}, r) {
	let i = Array.isArray(e) ? e : typeof e == "string" && e.trim() ? e.trim().split(/[\s,]+/) : [], { xField: a = "x", yField: o = "y", labelField: s = "label" } = n;
	return i.map((e, n) => {
		let i = null, c = null, l = r?.[n] ?? "";
		if (Array.isArray(e)) i = t(e[0]), c = t(e[1]), i === null && typeof e[0] == "string" && (l = e[0]);
		else if (typeof e == "object" && e) {
			let n = e;
			i = t(n[a]), c = t(n[o] ?? n.value);
			let r = n[s];
			typeof r == "string" ? l = r : i === null && typeof n[a] == "string" && (l = n[a]);
		} else c = t(e);
		return {
			index: n,
			x: i ?? n,
			y: c,
			label: l,
			raw: e
		};
	});
}
function r(e, t) {
	return t === "zero" ? e.map((e) => e.y === null ? {
		...e,
		y: 0
	} : e) : t === "interpolate" ? e.filter((e) => e.y !== null) : [...e];
}
function i(e, t, n) {
	let r = Math.max(1, Math.floor((n - 2) / 2)), i = (t.length - 2) / r;
	for (let n = 0; n < r; n++) {
		let r = 1 + Math.floor(n * i), a = 1 + Math.floor((n + 1) * i), o, s;
		for (let e = r; e < a; e++) {
			let n = t[e];
			n.y !== null && ((!o || n.y < o.y) && (o = n), (!s || n.y > s.y) && (s = n));
		}
		!o || !s ? e.push(t[r]) : o === s ? e.push(o) : e.push(...o.index < s.index ? [o, s] : [s, o]);
	}
}
function a(e, t, n) {
	let r = 0, i = 0;
	for (let a = t; a < n; a++) {
		let t = e[a].y;
		t !== null && (r += t, i++);
	}
	return {
		...e[t],
		y: i ? r / i : null
	};
}
function o(e, t, n, r, i) {
	let a = 0, o = 0;
	for (let t = n; t < r; t++) a += e[t].x, o += e[t].y ?? 0;
	let s = Math.max(1, r - n);
	a /= s, o /= s;
	let c = e[t], l = -1;
	for (let r = t; r < n; r++) {
		let t = e[r], n = Math.abs((i.x - a) * ((t.y ?? 0) - (i.y ?? 0)) - (i.x - t.x) * (o - (i.y ?? 0)));
		n > l && (l = n, c = t);
	}
	return c;
}
function s(e, t, n = "lttb") {
	let r = e.length;
	if (t < 3 || r <= t) return [...e];
	let s = [e[0]];
	if (n === "minmax") i(s, e, t);
	else {
		let i = (r - 2) / (t - 2), c = e[0];
		for (let l = 0; l < t - 2; l++) {
			let t = 1 + Math.floor(l * i), u = Math.max(t + 1, 1 + Math.floor((l + 1) * i));
			n === "average" ? s.push(a(e, t, u)) : (c = o(e, t, u, Math.min(r, 1 + Math.floor((l + 2) * i)), c), s.push(c));
		}
	}
	return s.push(e[r - 1]), s;
}
function c() {
	return `${[
		i,
		a,
		o,
		s
	].map(String).join(";")};const run=${s.name};`;
}
function l(e) {
	let t = 1e400, n = -1e400;
	for (let r of e) r !== null && (r < t && (t = r), r > n && (n = r));
	return t > n ? [0, 1] : [t, n];
}
// packages/components/dist/components/chart-kit/chart-fields.js
var u = (e) => n([e])[0].y, d = (e, t) => t.split(".").reduce((e, t) => e?.[t], e);
export { r as a, l as i, u as n, s as o, c as r, n as s, d as t };
