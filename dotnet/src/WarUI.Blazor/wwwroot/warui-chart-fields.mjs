// packages/components/dist/components/sparkline/sparkline-core.js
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
function o(e, t = "first") {
	let n = e.flatMap((e) => e.y === null ? [] : [e.y]);
	if (!n.length) return;
	let [r, i] = a(n), o = n.at(-1), s = n[0], c = t === "previous" ? n.at(-2) ?? o : s, l = o - c;
	return {
		count: n.length,
		first: s,
		last: o,
		min: r,
		max: i,
		delta: l,
		ratio: c === 0 ? null : l / Math.abs(c)
	};
}
var s = (e) => Math.round(e * 100) / 100, c = ([e, t]) => `${s(e)} ${s(t)}`;
function l(e, t = "linear", n = 1) {
	if (!e.length) return "";
	let r = `M${c(e[0])}`;
	for (let i = 1; i < e.length; i++) {
		let a = e[i], o = e[i - 1];
		if (t === "step") r += `H${s(a[0])}V${s(a[1])}`;
		else if (t === "smooth") {
			let t = e[i - 2] ?? o, s = e[i + 1] ?? a, l = n / 6;
			r += `C${c([o[0] + (a[0] - t[0]) * l, o[1] + (a[1] - t[1]) * l])} ${c([a[0] - (s[0] - o[0]) * l, a[1] - (s[1] - o[1]) * l])} ${c(a)}`;
		} else r += `L${c(a)}`;
	}
	return r;
}
function u(e, t, n, r) {
	return `M${s(e)} ${s(t)}h${s(n)}v${s(r)}h${s(-n)}Z`;
}
function d(e, t, n, r) {
	return e === "square" ? u(t - r, n - r, r * 2, r * 2) : e === "diamond" ? `M${c([t, n - r * 1.3])}L${c([t + r * 1.3, n])}L${c([t, n + r * 1.3])}L${c([t - r * 1.3, n])}Z` : e === "triangle" ? `M${c([t, n - r * 1.2])}L${c([t + r * 1.2, n + r])}L${c([t - r * 1.2, n + r])}Z` : `M${c([t - r, n])}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
}
function f(e, t, n, r, i) {
	let a = (r) => [e + n * Math.sin(r * 2 * Math.PI), t - n * Math.cos(r * 2 * Math.PI)];
	return i - r >= .9999 ? d("circle", e, t, n) : `M${c([e, t])}L${c(a(r))}A${s(n)} ${s(n)} 0 ${+(i - r > .5)} 1 ${c(a(i))}Z`;
}
function p(e, t = {}) {
	let { width: r = 120, height: i = 32, type: o = "line" } = t, c = n(e).filter((e) => e.y !== null), [d, f] = a(c.map((e) => e.y)), [p, m] = a(c.map((e) => e.x)), h = o === "bar" ? Math.min(0, d) : d, g = (e) => 2 + (e - p) / (m - p || 1) * (r - 4), _ = (e) => i - 2 - (e - h) / (f - h || 1) * (i - 4), v = c.map((e) => [g(e.x), _(e.y)]), y = "";
	if (o === "bar") {
		let e = (r - 4) / (c.length || 1);
		y = v.map(([, t], n) => `<path fill="currentColor" d="${u(2 + n * e, t, e * .8, i - 2 - t)}"/>`).join("");
	} else if (v.length) {
		let e = l(v);
		o === "area" && (y = `<path fill="currentColor" fill-opacity="0.2" d="${e}V${i - 2}H${s(v[0][0])}Z"/>`), y += `<path fill="none" stroke="currentColor" stroke-width="1.5" d="${e}"/>`;
	}
	return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${(t.label ?? "").replace(/[&<>"]/g, (e) => `&#${e.charCodeAt(0)};`)}" width="${r}" height="${i}" viewBox="0 0 ${r} ${i}">${y}</svg>`;
}
// packages/components/dist/components/chart-kit/chart-fields.js
var m = (e) => n([e])[0].y, h = (e, t) => t.split(".").reduce((e, t) => e?.[t], e);
export { r as a, u as c, p as d, o as f, a as i, d as l, m as n, l as o, i as r, n as s, h as t, f as u };
