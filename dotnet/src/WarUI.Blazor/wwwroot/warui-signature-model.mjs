// packages/components/dist/components/signature-pad/signature-model.js
var e = (e) => Math.round(e * 10) / 10, t = (e) => e.points.reduce((t, [n, r], i) => {
	let a = e.points[i - 1];
	return a ? t + Math.hypot(n - a[0], r - a[1]) : t;
}, 0);
function n(e) {
	let [t, n, r, i] = [
		1e400,
		1e400,
		-1e400,
		-1e400
	];
	for (let a of e) for (let [e, o] of a.points) {
		let s = a.width / 2;
		t = Math.min(t, e - s), n = Math.min(n, o - s), r = Math.max(r, e + s), i = Math.max(i, o + s);
	}
	return r < t ? null : {
		x: t,
		y: n,
		width: r - t,
		height: i - n
	};
}
function r(t, n) {
	let [r, ...i] = t;
	if (!r) return "";
	let a = `M${e(r[0])} ${e(r[1])}`;
	return i.forEach(([t, r], o) => {
		let s = i[o + 1];
		if (n > 0 && s) {
			let i = Math.min(n, 1) / 2;
			a += `Q${e(t)} ${e(r)} ${e(t + (s[0] - t) * i)} ${e(r + (s[1] - r) * i)}`;
		} else a += `L${e(t)} ${e(r)}`;
	}), a;
}
function i(t, n) {
	return t.points.slice(1).map(([r, i, a, o], s) => {
		let [c, l, , u] = t.points[s], d = t.width;
		if (n.velocity) {
			let e = Math.hypot(r - c, i - l) / Math.max(o - u, 1);
			d = n.maxWidth - (n.maxWidth - n.minWidth) * Math.min(e, 1);
		} else n.pressure && a !== .5 && (d = n.minWidth + (n.maxWidth - n.minWidth) * a);
		return e(d);
	});
}
var a = (e) => e.replace(/[&<>"']/g, (e) => `&#${e.charCodeAt(0)};`);
function o(t, n) {
	let o = a(t.color), s = (e, t) => `<path d="${e}" fill="none" stroke="${o}" stroke-width="${t}" stroke-linecap="round" stroke-linejoin="round"/>`, c = t.points[0];
	if (!c) return "";
	let l = t.points.at(-1), [u, d] = [Math.min(c[0], l[0]), Math.min(c[1], l[1])], [f, p] = [Math.abs(l[0] - c[0]), Math.abs(l[1] - c[1])], m = `fill="none" stroke="${o}" stroke-width="${t.width}"`;
	switch (t.kind) {
		case "text": return `<text x="${c[0]}" y="${c[1]}" fill="${o}" font-size="${t.width * 8}">${a(t.text ?? "")}</text>`;
		case "rect": return `<rect x="${u}" y="${d}" width="${f}" height="${p}" ${m}/>`;
		case "ellipse": return `<ellipse cx="${u + f / 2}" cy="${d + p / 2}" rx="${f / 2}" ry="${p / 2}" ${m}/>`;
		case "line":
		case "arrow": {
			let n = Math.atan2(l[1] - c[1], l[0] - c[0]), r = [-.5, .5].map((t) => `M${l[0]} ${l[1]}L${e(l[0] - 14 * Math.cos(n + t))} ${e(l[1] - 14 * Math.sin(n + t))}`).join("");
			return s(`M${c[0]} ${c[1]}L${l[0]} ${l[1]}${t.kind === "arrow" ? r : ""}`, t.width);
		}
	}
	return t.points.every(([e, t]) => e === c[0] && t === c[1]) ? `<circle cx="${c[0]}" cy="${c[1]}" r="${t.width / 2}" fill="${o}"/>` : !n.velocity && !(n.pressure && t.points.some((e) => e[2] !== .5)) ? s(r(t.points, n.smoothing), t.width) : i(t, n).map((e, n) => s(r(t.points.slice(n, n + 2), 0), e)).join("");
}
function s(e) {
	if (!e) return [];
	let t = JSON.parse(e);
	if (!Array.isArray(t)) throw Error("Strokes must be a list");
	return t.map((e) => ({
		...e,
		color: String(e.color ?? "currentColor"),
		width: Number(e.width) || 2,
		points: (e.points ?? []).filter((e) => e.every((e) => Number.isFinite(e)))
	})).filter((e) => e.points.length);
}
export { r as a, o as i, n, t as r, s as t };
