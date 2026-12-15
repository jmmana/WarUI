import { i as e, n as t, r as n, t as r } from "./warui-palettes.mjs";
import { t as i } from "./warui-color.mjs";
import { t as a } from "./warui-brand.mjs";
import { t as o } from "./warui-palette.mjs";
// packages/components/dist/components/popover/popover-theme.js
var s = (e) => Math.round((e ?? 0) * 100) / 100;
function c(e) {
	let t = a(e), n = { ...t.tokens }, r = n["--war-color-primary"];
	n["--war-popover-border-color"] = r, n["--war-radius-md"] && (n["--war-popover-radius"] = n["--war-radius-md"]), n["--war-font-family"] && (n["--war-popover-font-family"] = n["--war-font-family"]);
	let c = o[e.scheme ?? "light"].surface, l = s(i(r, c)), u = [...t.contrast, {
		name: "popover border on page",
		foreground: r,
		background: c,
		ratio: l,
		required: 3,
		pass: l >= 3
	}];
	return {
		tokens: n,
		contrast: u,
		ok: u.every((e) => e.pass),
		css(e = ":root") {
			if (!/^[\w\s.#:[\]="'>*-]+$/.test(e)) throw TypeError(`Invalid scope selector: ${e}`);
			return `${e} {\n${Object.entries(n).map(([e, t]) => `  ${e}: ${t};`).join("\n")}\n}\n`;
		}
	};
}
function l(e) {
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
function u(n) {
	if (!n) return;
	if (typeof n != "string") return n;
	let r = e[n];
	if (r) return r;
	if (n.includes("#")) return t("categorical", n.split(",").map((e) => e.trim()));
}
function d(e, t = "light", a = 8) {
	let c = o[t].surface, l = r(e, Math.max(1, Math.min(32, a))), u = l[0], d = 0;
	for (let e of l) {
		let t = i(e, c) ?? 0;
		t > d && (d = t, u = e);
	}
	return {
		tokens: {
			...n(e, l.length),
			"--war-popover-border-color": u
		},
		report: {
			kind: e.kind,
			colorBlindSafe: e.colorBlindSafe,
			accent: u,
			accentRatio: s(d)
		}
	};
}
export { u as i, l as n, d as r, c as t };
