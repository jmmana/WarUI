// packages/components/dist/functions/intl/format-pseudo-locale.js
function e(e, t) {
	let n = "", r = 0;
	for (let t of e) t === "{" && r++, n += r > 0 ? t : c[t] ?? t, t === "}" && (r = Math.max(0, r - 1));
	let i = Math.ceil(e.length * t.expansion / 100);
	return n += "~".repeat(i), t.markers ? `[${n}]` : n;
}
// packages/components/dist/functions/intl/format-bidi-safe-text.js
function t(e, t) {
	if (t === "off") return {
		text: e,
		removed: 0,
		kinds: []
	};
	if (t === "strip") {
		let t = /* @__PURE__ */ new Set(), n = e.replace(l, (e) => (t.add(u[e] ?? e), ""));
		return {
			text: n,
			removed: e.length - n.length,
			kinds: [...t]
		};
	}
	let n = 0, r = 0;
	for (let t of e) "‪‫‭‮".includes(t) ? n++ : t === "‬" ? n = Math.max(0, n - 1) : "⁦⁧⁨".includes(t) ? r++ : t === "⁩" && (r = Math.max(0, r - 1));
	let i = [];
	return n && i.push("PDF"), r && i.push("PDI"), {
		text: e + "‬".repeat(n) + "⁩".repeat(r),
		removed: 0,
		kinds: i
	};
}
// packages/components/dist/components/button/button-strings.js
var n = e, r = t, i = {
	loading: "Loading",
	loaded: "Loaded",
	copied: "Copied",
	copyFailed: "Copy failed",
	close: "Close",
	moreOptions: "More options",
	dismiss: "Dismiss",
	badgeCount: {
		one: "{count} new notification",
		other: "{count} new notifications"
	}
}, a = /* @__PURE__ */ new Set(), o = { debugKeys: !1 }, s = /* @__PURE__ */ new WeakMap(), c = {
	a: "à",
	e: "é",
	i: "î",
	o: "ô",
	u: "ü",
	A: "Å",
	E: "É",
	I: "Î",
	O: "Ô",
	U: "Û",
	c: "ç",
	n: "ñ",
	y: "ý"
}, l = /[‪-‮⁦-⁩]/gu, u = {
	"‪": "LRE",
	"‫": "RLE",
	"‬": "PDF",
	"‭": "LRO",
	"‮": "RLO",
	"⁦": "LRI",
	"⁧": "RLI",
	"⁨": "FSI",
	"⁩": "PDI"
};
export { s as a, r as i, a as n, o, n as r, e as s, i as t };
