import { r as e, t } from "./warui-palettes.mjs";
import { t as n } from "./warui-color.mjs";
import { t as r } from "./warui-brand.mjs";
import { t as i } from "./warui-palette.mjs";
import { n as a, r as o } from "./warui-theme-input.mjs";
// packages/components/dist/components/popover/popover-theme.js
var s = (e) => Math.round((e ?? 0) * 100) / 100;
function c(e) {
	let t = r(e), a = { ...t.tokens }, o = a["--war-color-primary"];
	a["--war-popover-border-color"] = o, a["--war-radius-md"] && (a["--war-popover-radius"] = a["--war-radius-md"]), a["--war-font-family"] && (a["--war-popover-font-family"] = a["--war-font-family"]);
	let c = i[e.scheme ?? "light"].surface, l = s(n(o, c)), u = [...t.contrast, {
		name: "popover border on page",
		foreground: o,
		background: c,
		ratio: l,
		required: 3,
		pass: l >= 3
	}];
	return {
		tokens: a,
		contrast: u,
		ok: u.every((e) => e.pass),
		css(e = ":root") {
			if (!/^[\w\s.#:[\]="'>*-]+$/.test(e)) throw TypeError(`Invalid scope selector: ${e}`);
			return `${e} {\n${Object.entries(a).map(([e, t]) => `  ${e}: ${t};`).join("\n")}\n}\n`;
		}
	};
}
function l(e) {
	return a(e);
}
function u(e) {
	return o(e);
}
function d(r, a = "light", o = 8) {
	let c = i[a].surface, l = t(r, Math.max(1, Math.min(32, o))), u = l[0], d = 0;
	for (let e of l) {
		let t = n(e, c) ?? 0;
		t > d && (d = t, u = e);
	}
	return {
		tokens: {
			...e(r, l.length),
			"--war-popover-border-color": u
		},
		report: {
			kind: r.kind,
			colorBlindSafe: r.colorBlindSafe,
			accent: u,
			accentRatio: s(d)
		}
	};
}
export { u as i, l as n, d as r, c as t };
