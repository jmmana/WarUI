// packages/components/dist/components/text-box/text-box-multiline.js
function e(e, t) {
	return t > 0 ? e.split("\n").flatMap((e) => {
		let n = [], r = e;
		for (; r.length > t;) {
			let e = r.lastIndexOf(" ", t), i = e > 0 ? e : t;
			n.push(r.slice(0, i)), r = r.slice(e > 0 ? i + 1 : i);
		}
		return [...n, r];
	}).join("\n") : e;
}
function t(e) {
	return e.split("\n").length;
}
function n(e, n) {
	return t(e.slice(0, n));
}
function r(e, t, n, r, i = !1) {
	let a = e.slice(t, n).includes("\n");
	if (!i && !a) return {
		text: e.slice(0, t) + r + e.slice(n),
		start: t + r.length,
		end: t + r.length
	};
	let o = e.lastIndexOf("\n", t - 1) + 1, s = e.slice(o, n).split("\n"), c = r === "	" ? 1 : r.length, l = s.map((e) => i ? e.replace(RegExp(`^(\t| {1,${c}})`), "") : r + e), u = l.join("\n"), d = (l[0]?.length ?? 0) - (s[0]?.length ?? 0);
	return {
		text: e.slice(0, o) + u + e.slice(n),
		start: Math.max(o, t + d),
		end: o + u.length
	};
}
function i(e) {
	let t = getComputedStyle(e);
	return t.lineHeight.endsWith("px") ? parseFloat(t.lineHeight) : (parseFloat(t.fontSize) || 16) * 1.5;
}
function a(e, n) {
	let r = i(e), a = parseFloat(e.style.height) || 0, o = !e.value && n.sizeToPlaceholder;
	o && (e.value = e.placeholder), e.style.height = "auto";
	let s = e.scrollHeight;
	o && (e.value = "");
	let c = n.minRows * r, l = n.maxRows ? n.maxRows * r : 1e400, u = Math.min(Math.max(s, c), Math.max(l, c));
	n.autoShrink || (u = Math.max(u, a)), e.style.height = `${u}px`;
	let d = s > u + 1;
	return e.style.overflowY = d ? "auto" : "hidden", {
		lines: t(e.value),
		rows: Math.max(1, Math.round(s / r)),
		height: u,
		overflowing: d
	};
}
export { t as a, n as i, e as n, r, a as t };
