import { i as e, n as t } from "./warui-palettes.mjs";
// packages/components/dist/base/theme-input.js
function n(e) {
	let [t, n, r] = e.map((e) => {
		let t = e / 255;
		return t <= .03928 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	});
	return .2126 * t + .7152 * n + .0722 * r;
}
function r(e) {
	if (!e) return;
	if (typeof e == "object") return e;
	let t = e.trim();
	if (!t.startsWith("{")) return t ? { color: t } : void 0;
	try {
		let e = JSON.parse(t);
		return typeof e.color == "string" ? e : void 0;
	} catch {
		return;
	}
}
function i(n) {
	if (!n) return;
	if (typeof n != "string") return n;
	let r = e[n];
	if (r) return r;
	if (n.includes("#")) return t("categorical", n.split(",").map((e) => e.trim()));
}
export { r as n, i as r, n as t };
