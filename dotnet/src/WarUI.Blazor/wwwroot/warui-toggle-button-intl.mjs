import { n as e } from "./warui-toggle-button-config.mjs";
// packages/components/dist/components/toggle-button/toggle-button-intl.js
var t = {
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
}, n = /* @__PURE__ */ new Map(), r = Object.keys(t), i = /* @__PURE__ */ new Set([
	"ar",
	"he",
	"fa",
	"ur"
]);
function a(e, t) {
	n.set(e.toLowerCase(), {
		...n.get(e.toLowerCase()),
		...t
	});
}
function o(e) {
	let r = e.toLowerCase();
	if (t[r] || n.has(r)) return r;
	let i = r.split("-")[0] ?? "en";
	return i === "zh" ? r.includes("hant") || /-(tw|hk|mo)\b/.test(r) ? "zh-tw" : "zh-cn" : t[i] || n.has(i) ? i : "en";
}
function s(e) {
	return i.has(e.toLowerCase().split("-")[0] ?? "");
}
function c(e, r) {
	let i = o(e), a = t.en, s = t[i] ?? a, c = n.get(i) ?? {}, l = (e) => [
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
function u(t, n) {
	let r = String(t ?? "").trim();
	if (!/^-?\d+(\.\d+)?$/.test(r)) return r;
	let i = e(n) ?? "en";
	try {
		return new Intl.NumberFormat(i).format(Number(r));
	} catch {
		return r;
	}
}
export { c as a, a as i, u as n, l as o, s as r, r as t };
