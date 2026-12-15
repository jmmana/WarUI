// packages/components/dist/components/bottom-sheet/sheet-geometry.js
function e(e) {
	return e ? (typeof e == "string" ? e.split(",").map((e) => e.trim()).filter(Boolean) : e).map((e) => {
		if (typeof e == "object") return e;
		let t = String(e), n = t.indexOf(":");
		return {
			id: n > 0 ? t.slice(0, n).trim() : t,
			size: n > 0 ? t.slice(n + 1).trim() : e
		};
	}) : [];
}
function t(e, t) {
	if (typeof e == "number") return e <= 1 ? e * t.available : e;
	if (e === "content") return t.content ?? t.available;
	let n = Number.parseFloat(e);
	return e.trim().endsWith("%") ? n / 100 * t.available : n <= 1 && !e.endsWith("px") ? n * t.available : n;
}
function n(e, n) {
	let r = Math.max(0, Math.min(n.max ?? n.available, n.available)), i = Math.min(Math.max(0, n.min ?? 0), r), a = (e) => Math.round(Math.min(r, Math.max(i, e))), o = /* @__PURE__ */ new Set(), s = [];
	for (let r of e) {
		let e = t(r.size, n);
		if (!Number.isFinite(e) || e <= 0) continue;
		let i = a(e);
		o.has(i) || (o.add(i), s.push({
			id: r.id,
			height: i,
			label: r.label,
			disabled: r.disabled === !0
		}));
	}
	return s.length === 0 && s.push({
		id: "content",
		height: a(n.content ?? n.available),
		disabled: !1
	}), s.sort((e, t) => e.height - t.height);
}
function r(e, t) {
	let n;
	for (let r of e) r.disabled || (!n || Math.abs(r.height - t) < Math.abs(n.height - t)) && (n = r);
	return n;
}
function i(e) {
	let t = e.detents.filter((e) => !e.disabled), n = t.find((t) => t.id === e.start) ?? r(t, e.height);
	if (!n) return e.start;
	let i = e.velocity ?? 0, a = e.height - n.height, o = Math.abs(i) >= (e.velocityThreshold ?? .5), s = Math.sign(o ? i : a);
	if (s === 0) return n.id;
	let c = t.indexOf(n), l = t[0];
	if (s < 0 && e.dismissible !== !1 && e.height < l.height * (1 - (e.dismissThreshold ?? .5)) && (e.maxSkip ?? 1) >= c || s < 0 && c === 0 && o && e.dismissible !== !1) return null;
	let u = c, d = n.height, f = Math.max(1, e.maxSkip ?? 1);
	for (let n = c + s; n >= 0 && n < t.length && Math.abs(n - c) <= f; n += s) {
		let r = t[n].height, i = d + (r - d) * (e.distanceThreshold ?? .5);
		if (!(s > 0 ? e.height >= i : e.height <= i) && !(o && u === c)) break;
		u = n, d = r;
	}
	return t[u].id;
}
function a(e, t, n, r = .35, i = 48) {
	return e > n ? n + Math.min(i, (e - n) * r) : e < t ? t - Math.min(i, (t - e) * r) : e;
}
function o(e, t, n = 100) {
	let r = e.filter((e) => t - e.time <= n), i = r[0], a = r.at(-1);
	return !i || !a || a.time === i.time ? 0 : (a.height - i.height) / (a.time - i.time);
}
export { i as a, n as i, e as n, o, a as r, r as t };
