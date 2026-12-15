// packages/components/dist/components/code-view/code-view-image.js
function e(e, t, n, r = {}, i) {
	let a = r.padding ?? 16, o = r.fontSize ?? 14, s = Math.round(o * (r.lineHeight ?? 1.5)), c = Math.max(1, Math.min(4, r.scale ?? 2)), l = t.slice(0, r.maxLines ?? 2e3);
	e.font = `${o}px ${r.fontFamily ?? "monospace"}`;
	let u = e.measureText("M").width || o * .6, d = r.startLine ?? 1, f = r.lineNumbers ? (String(d + l.length).length + 1) * u : 0, p = l.reduce((e, t) => Math.max(e, t.text.length), 0), m = Math.ceil(a * 2 + f + p * u), h = a * 2 + l.length * s;
	return i?.(m, h, c), e.scale(c, c), n.background && (e.fillStyle = n.background, e.fillRect(0, 0, m, h)), e.textBaseline = "top", e.font = `${o}px ${r.fontFamily ?? "monospace"}`, l.forEach((t, i) => {
		let o = a + i * s;
		r.lineNumbers && (e.fillStyle = n.lineNumber, e.fillText(String(d + i), a, o));
		let c = a + f, l = 0, p = (n, r) => {
			if (n <= l) return;
			let i = t.text.slice(l, n).replace(/\t/g, "    ");
			e.fillStyle = r, e.fillText(i, c, o), c += i.length * u, l = n;
		};
		for (let e of t.tokens) {
			if (e.start >= t.text.length) break;
			p(e.start, n.text), p(Math.min(e.end, t.text.length), n.categories[e.category] ?? n.text);
		}
		p(t.text.length, n.text);
	}), {
		width: m,
		height: h
	};
}
function t(e) {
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
async function n(n, r, i = {}) {
	let a = n.ownerDocument, o = a.createElement("canvas"), s = o.getContext("2d");
	if (!s) return "unavailable";
	e(s, r, t(n), i, (e, t, n) => {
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
export { n as exportCodeImage };
