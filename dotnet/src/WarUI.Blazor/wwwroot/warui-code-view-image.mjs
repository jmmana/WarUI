// packages/components/dist/components/code-view/code-view-image.js
function e(e, t, n, r, i, a, o, s) {
	o && (e.fillStyle = n.lineNumber, e.fillText(o, s, r));
	let c = i, l = 0, u = (n, i) => {
		if (n <= l) return;
		let o = t.text.slice(l, n).replace(/\t/g, "    ");
		e.fillStyle = i, e.fillText(o, c, r), c += o.length * a, l = n;
	};
	for (let e of t.tokens) {
		if (e.start >= t.text.length) break;
		u(e.start, n.text), u(Math.min(e.end, t.text.length), n.categories[e.category] ?? n.text);
	}
	u(t.text.length, n.text);
}
function t(t, n, r, i = {}, a) {
	let o = i.padding ?? 16, s = i.fontSize ?? 14, c = Math.round(s * (i.lineHeight ?? 1.5)), l = Math.max(1, Math.min(4, i.scale ?? 2)), u = n.slice(0, i.maxLines ?? 2e3);
	t.font = `${s}px ${i.fontFamily ?? "monospace"}`;
	let d = t.measureText("M").width || s * .6, f = i.startLine ?? 1, p = i.lineNumbers ? (String(f + u.length).length + 1) * d : 0, m = u.reduce((e, t) => Math.max(e, t.text.length), 0), h = Math.ceil(o * 2 + p + m * d), g = o * 2 + u.length * c;
	return a?.(h, g, l), t.scale(l, l), r.background && (t.fillStyle = r.background, t.fillRect(0, 0, h, g)), t.textBaseline = "top", t.font = `${s}px ${i.fontFamily ?? "monospace"}`, u.forEach((n, a) => e(t, n, r, o + a * c, o + p, d, i.lineNumbers ? String(f + a) : "", o)), {
		width: h,
		height: g
	};
}
function n(e) {
	let t = e.ownerDocument.defaultView, n = (e, n) => e && t ? t.getComputedStyle(e)[n] : "", r = e.shadowRoot, i = r?.querySelector(".scroller") ?? e, a = n(i, "color") || n(e, "color"), o = {};
	r?.querySelectorAll("[class*=\"t-\"]").forEach((e) => {
		let t = /(?:^|\s)t-([a-z-]+)/.exec(e.className);
		t && !o[t[1]] && (o[t[1]] = n(e, "color"));
	});
	let s = r?.querySelector(".ln");
	return {
		background: n(i, "backgroundColor") || n(e, "backgroundColor"),
		text: a,
		lineNumber: n(s ?? null, "color") || a,
		categories: o
	};
}
async function r(e, r, i = {}) {
	let a = e.ownerDocument, o = a.createElement("canvas"), s = o.getContext("2d");
	if (!s) return "unavailable";
	t(s, r, n(e), i, (e, t, n) => {
		o.width = Math.ceil(e * n), o.height = Math.ceil(t * n);
	});
	let c = await new Promise((e) => o.toBlob((t) => e(t), "image/png"));
	if (!c) return "unavailable";
	let l = a.defaultView, u = l?.ClipboardItem;
	if (!i.download && u && l?.navigator.clipboard?.write) try {
		return await l.navigator.clipboard.write([new u({ "image/png": c })]), "copied";
	} catch {}
	let d = URL.createObjectURL(c), f = a.createElement("a");
	return f.href = d, f.download = i.fileName ?? "code.png", f.click(), setTimeout(() => URL.revokeObjectURL(d), 1e3), "downloaded";
}
export { r as exportCodeImage, r as handleCodeImageExport };
