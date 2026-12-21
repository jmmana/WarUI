// packages/core/dist/dashboard/grid-geometry-tracks.js
function e(e) {
	let t = Math.max(0, e.gap ?? 0);
	return {
		x: Math.max(0, e.gapX ?? t),
		y: Math.max(0, e.gapY ?? t)
	};
}
function t(e) {
	let t = (e) => Math.max(0, e ?? 0);
	if (typeof e == "number") {
		let n = t(e);
		return {
			top: n,
			right: n,
			bottom: n,
			left: n
		};
	}
	if (Array.isArray(e)) {
		let [n = 0, r = n, i = n, a = r] = e;
		return {
			top: t(n),
			right: t(r),
			bottom: t(i),
			left: t(a)
		};
	}
	let n = e ?? {};
	return {
		top: t(n.top),
		right: t(n.right),
		bottom: t(n.bottom),
		left: t(n.left)
	};
}
function n(e) {
	if (typeof e == "object") return e;
	if (typeof e == "number") return { fr: e };
	let t = /^\s*(\d+(?:\.\d+)?)\s*(fr|px)?\s*$/.exec(e);
	if (!t) throw RangeError(`Invalid track: ${e}`);
	let n = Number(t[1]);
	if (!(n > 0)) throw RangeError(`Invalid track: ${e}`);
	return t[2] === "px" ? { px: n } : { fr: n };
}
function r(e) {
	return e.map(n);
}
function i(e) {
	return Array.from({ length: e }, () => ({ fr: 1 }));
}
function a(e, t, n = "compress") {
	let r = t.map((e) => e.px === void 0 ? void 0 : o(e.px, e.min, e.max)), i = /* @__PURE__ */ new Set();
	r.forEach((e, t) => e !== void 0 && i.add(t));
	for (let n = 0; n <= t.length; n++) {
		let n = [...i].reduce((e, t) => e + (r[t] ?? 0), 0), a = t.map((e, t) => t).filter((e) => !i.has(e));
		if (a.length === 0) break;
		let s = a.reduce((e, n) => e + (t[n]?.fr ?? 1), 0), c = Math.max(0, e - n), l = !1;
		for (let e of a) {
			let n = t[e], a = c * (n.fr ?? 1) / s, u = o(a, n.min, n.max);
			if (u !== a) {
				r[e] = u, i.add(e), l = !0;
				break;
			}
		}
		if (!l) {
			for (let e of a) r[e] = c * (t[e].fr ?? 1) / s;
			break;
		}
	}
	let a = r.map((e) => e ?? 0);
	if (a.reduce((e, t) => e + t, 0) > e && n === "compress") {
		let n = t.map((e, t) => e.px === void 0 ? -1 : t).filter((e) => e >= 0), r = t.map((e, t) => e.px === void 0 ? t : -1).filter((e) => e >= 0), i = n.reduce((e, t) => e + (a[t] ?? 0), 0), o = Math.max(0, e - i), s = r.reduce((e, t) => e + (a[t] ?? 0), 0);
		if (s > 0) for (let e of r) a[e] = (a[e] ?? 0) * o / s;
		if (i > e) for (let t of n) a[t] = (a[t] ?? 0) * e / i;
	}
	return a;
}
function o(e, t, n) {
	let r = e;
	return n !== void 0 && (r = Math.min(r, n)), t !== void 0 && (r = Math.max(r, t)), r;
}
// packages/core/dist/dashboard/grid-geometry-pixels.js
function s(n) {
	let o = [], { x: s, y: c } = e(n), l = t(n.padding), u = n.columnTracks ? r(n.columnTracks) : i(Math.max(1, Math.floor(n.columns ?? 12)));
	n.columnTracks && n.columns !== void 0 && n.columns !== u.length && o.push(`columns (${n.columns}) conflicts with columnTracks (${u.length}); columnTracks wins`);
	let d = u.length, f = Math.max(0, n.width - l.left - l.right), p = a(Math.max(0, f - s * (d - 1)), u, n.trackOverflow ?? "compress"), m = p.reduce((e, t) => e + t, 0) / d, h = n.rowHeightMode === "ratio" ? m * (n.rowRatio ?? 1) : n.rowHeight ?? 80, g = [], _ = 0;
	for (let e of p) g.push(_), _ += e + s;
	let v = _ - s;
	return {
		columns: d,
		gapX: s,
		gapY: c,
		padding: l,
		rowHeight: h,
		columnWidths: p,
		columnOffsets: p.map((e, t) => n.rtl ? l.left + v - g[t] - e : l.left + g[t]),
		warnings: o,
		contentWidth: v + l.left + l.right
	};
}
function c(e, t) {
	let n = Math.min(Math.max(t.x, 0), e.columns - 1), r = Math.min(t.x + t.w - 1, e.columns - 1), i = e.columnWidths.slice(n, r + 1), a = i.reduce((e, t) => e + t, 0) + (i.length - 1) * e.gapX;
	return {
		left: Math.min(...[n, r].map((t) => e.columnOffsets[t])),
		top: e.padding.top + t.y * (e.rowHeight + e.gapY),
		width: a,
		height: t.h * e.rowHeight + (t.h - 1) * e.gapY
	};
}
function l(e, t) {
	let n = t.reduce((e, t) => Math.max(e, t.y + t.h), 0), r = n > 0 ? n * e.rowHeight + (n - 1) * e.gapY : 0;
	return e.padding.top + r + e.padding.bottom;
}
function u(e, t, n) {
	let r = 0, i = 1e400;
	e.columnOffsets.forEach((n, a) => {
		let o = n + e.columnWidths[a] / 2, s = Math.abs(t - o);
		s < i && (i = s, r = a);
	});
	let a = e.rowHeight + e.gapY, o = Math.max(0, Math.floor((n - e.padding.top) / a));
	return {
		x: r,
		y: o
	};
}
export { u as i, l as n, c as r, s as t };
