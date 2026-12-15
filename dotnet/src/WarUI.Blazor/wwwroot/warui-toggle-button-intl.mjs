// packages/components/dist/components/toggle-button/toggle-button-intl.js
var e = {
	en: {
		pressed: "pressed",
		notPressed: "not pressed"
	},
	es: {
		pressed: "activado",
		notPressed: "desactivado"
	},
	fr: {
		pressed: "activé",
		notPressed: "désactivé"
	},
	de: {
		pressed: "aktiviert",
		notPressed: "deaktiviert"
	},
	pt: {
		pressed: "ativado",
		notPressed: "desativado"
	},
	it: {
		pressed: "attivato",
		notPressed: "disattivato"
	},
	nl: {
		pressed: "ingeschakeld",
		notPressed: "uitgeschakeld"
	},
	pl: {
		pressed: "włączone",
		notPressed: "wyłączone"
	},
	ru: {
		pressed: "включено",
		notPressed: "выключено"
	},
	uk: {
		pressed: "увімкнено",
		notPressed: "вимкнено"
	},
	ar: {
		pressed: "مفعّل",
		notPressed: "غير مفعّل"
	},
	he: {
		pressed: "מופעל",
		notPressed: "כבוי"
	},
	ja: {
		pressed: "オン",
		notPressed: "オフ"
	},
	ko: {
		pressed: "켜짐",
		notPressed: "꺼짐"
	},
	"zh-cn": {
		pressed: "已开启",
		notPressed: "已关闭"
	},
	"zh-tw": {
		pressed: "已開啟",
		notPressed: "已關閉"
	},
	hi: {
		pressed: "चालू",
		notPressed: "बंद"
	},
	tr: {
		pressed: "açık",
		notPressed: "kapalı"
	},
	vi: {
		pressed: "đang bật",
		notPressed: "đang tắt"
	},
	id: {
		pressed: "aktif",
		notPressed: "nonaktif"
	}
}, t = /* @__PURE__ */ new Map(), n = Object.keys(e), r = /* @__PURE__ */ new Set([
	"ar",
	"he",
	"fa",
	"ur"
]);
function i(e, n) {
	t.set(e.toLowerCase(), {
		...t.get(e.toLowerCase()),
		...n
	});
}
function a(e) {
	if (typeof e == "string" && e.trim()) try {
		return Intl.getCanonicalLocales(e.trim())[0];
	} catch {
		return;
	}
}
function o(n) {
	let r = n.toLowerCase();
	if (e[r] || t.has(r)) return r;
	let i = r.split("-")[0] ?? "en";
	return i === "zh" ? r.includes("hant") || /-(tw|hk|mo)\b/.test(r) ? "zh-tw" : "zh-cn" : e[i] || t.has(i) ? i : "en";
}
function s(e) {
	return r.has(e.toLowerCase().split("-")[0] ?? "");
}
function c(n, r) {
	let i = o(n), a = e.en, s = e[i] ?? a, c = t.get(i) ?? {}, l = (e) => [
		r?.[e],
		c[e],
		s[e]
	].find((e) => typeof e == "string" && e.trim()) ?? a[e];
	return {
		pressed: l("pressed"),
		notPressed: l("notPressed")
	};
}
function l(e, t, n) {
	let r = c(e, n);
	return t ? r.pressed : r.notPressed;
}
function u(e, t) {
	let n = String(e ?? "").trim();
	if (!/^-?\d+(\.\d+)?$/.test(n)) return n;
	let r = a(t) ?? "en";
	try {
		return new Intl.NumberFormat(r).format(Number(n));
	} catch {
		return n;
	}
}
function d(e, t, n) {
	return typeof e == "string" && t.includes(e) ? e : n;
}
function f(e, t) {
	let n = e.closest("war-ui-config")?.getAttribute(t);
	if (n) return n;
	let r = globalThis.WarUIConfig?.[t];
	return typeof r == "string" && r ? r : void 0;
}
function p() {
	return globalThis.WarUITestMode === !0;
}
function m(e, t, n) {
	return a(e) ?? a(t) ?? a(n) ?? "en";
}
export { d as a, c, p as i, f as l, u as n, m as o, s as r, i as s, n as t, l as u };
