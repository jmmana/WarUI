import { c as e } from "./warui-image-tools.mjs";
// packages/components/dist/components/image-viewer/image-tools.js
function t(t, n) {
	let r = t.map((e, t) => t), i = (e) => r[e] === e ? e : r[e] = i(r[e]);
	for (let a = 0; a < t.length; a++) for (let o = a + 1; o < t.length; o++) e(t[a], t[o]) >= n && (r[i(o)] = i(a));
	let a = /* @__PURE__ */ new Map();
	return t.forEach((e, t) => a.set(i(t), [...a.get(i(t)) ?? [], t])), [...a.values()].filter((e) => e.length > 1);
}
function n(e, t, n) {
	let [r, i = "1"] = String(n).split("/"), a = Number(r) / Number(i);
	if (!Number.isFinite(a) || a <= 0) return {
		x: 0,
		y: 0,
		width: e,
		height: t
	};
	let o = e, s = o / a;
	return s > t && (s = t, o = s * a), o = Math.max(1, Math.round(o)), s = Math.max(1, Math.round(s)), {
		x: Math.round((e - o) / 2),
		y: Math.round((t - s) / 2),
		width: o,
		height: s
	};
}
var r = (e) => e.replace(/[&<>"']/g, (e) => `&#${e.charCodeAt(0)};`);
function i(e, t = "one-per-page", n = "Slides") {
	let i = t === "one-per-page" ? 1 : t === "two-up" ? 2 : 4, a = e.map((e) => `<figure><img src="${r(e.src)}" alt="${r(e.alt ?? "")}"><figcaption>${r(e.caption ?? e.alt ?? "")}</figcaption></figure>`).join("\n"), o = t === "one-per-page" ? "figure{break-after:page}" : "";
	return `<!doctype html><html lang="en"><meta charset="utf-8"><title>${r(n)}</title><style>body{margin:1rem;display:grid;grid-template-columns:repeat(${i},1fr);gap:1rem}img{max-inline-size:100%}figcaption{font:0.9rem sans-serif}${o}</style><body>${a}</body></html>`;
}
export { t as n, i as r, n as t };
