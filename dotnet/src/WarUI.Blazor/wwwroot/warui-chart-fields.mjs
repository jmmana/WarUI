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
function i(e, t, n = "lttb") {
	let r = e.length;
	if (t < 3 || r <= t) return [...e];
	let i = [e[0]];
	if (n === "minmax") {
		let n = Math.max(1, Math.floor((t - 2) / 2)), a = (r - 2) / n;
		for (let t = 0; t < n; t++) {
			let n = 1 + Math.floor(t * a), r = 1 + Math.floor((t + 1) * a), o, s;
			for (let t = n; t < r; t++) {
				let n = e[t];
				n.y !== null && ((!o || n.y < o.y) && (o = n), (!s || n.y > s.y) && (s = n));
			}
			!o || !s ? i.push(e[n]) : o === s ? i.push(o) : i.push(...o.index < s.index ? [o, s] : [s, o]);
		}
	} else {
		let a = (r - 2) / (t - 2), o = e[0];
		for (let s = 0; s < t - 2; s++) {
			let t = 1 + Math.floor(s * a), c = Math.max(t + 1, 1 + Math.floor((s + 1) * a));
			if (n === "average") {
				let n = 0, r = 0;
				for (let i = t; i < c; i++) {
					let t = e[i].y;
					t !== null && (n += t, r++);
				}
				i.push({
					...e[t],
					y: r ? n / r : null
				});
				continue;
			}
			let l = Math.min(r, 1 + Math.floor((s + 2) * a)), u = 0, d = 0;
			for (let t = c; t < l; t++) u += e[t].x, d += e[t].y ?? 0;
			let f = Math.max(1, l - c);
			u /= f, d /= f;
			let p = e[t], m = -1;
			for (let n = t; n < c; n++) {
				let t = e[n], r = Math.abs((o.x - u) * ((t.y ?? 0) - (o.y ?? 0)) - (o.x - t.x) * (d - (o.y ?? 0)));
				r > m && (m = r, p = t);
			}
			i.push(p), o = p;
		}
	}
	return i.push(e[r - 1]), i;
}
function a(e) {
	let t = 1e400, n = -1e400;
	for (let r of e) r !== null && (r < t && (t = r), r > n && (n = r));
	return t > n ? [0, 1] : [t, n];
}
// packages/components/dist/components/chart-kit/chart-fields.js
var o = (e) => n([e])[0].y, s = (e, t) => t.split(".").reduce((e, t) => e?.[t], e);
export { r as a, a as i, o as n, n as o, i as r, s as t };
