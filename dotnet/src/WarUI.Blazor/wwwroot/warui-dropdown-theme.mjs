import { t as e } from "./warui-color.mjs";
import { t } from "./warui-brand.mjs";
import { t as n } from "./warui-palette.mjs";
// packages/components/dist/components/dropdown/dropdown-theme.js
function r(r) {
	let i = t(r), a = { ...i.tokens }, o = a["--war-color-primary"], s = a["--war-color-primary-container"], c = a["--war-color-on-primary-container"];
	a["--war-dropdown-border-color"] = o, a["--war-dropdown-highlight"] = s, a["--war-radius-md"] && (a["--war-dropdown-radius"] = a["--war-radius-md"]), a["--war-font-family"] && (a["--war-popover-font-family"] = a["--war-font-family"]);
	let l = n[r.scheme ?? "light"].surface, u = (t, n) => Math.round((e(t, n) ?? 0) * 100) / 100, d = [
		...i.contrast,
		{
			name: "active item text on highlight",
			foreground: c,
			background: s,
			ratio: u(c, s),
			required: 4.5,
			pass: u(c, s) >= 4.5
		},
		{
			name: "panel border on page",
			foreground: o,
			background: l,
			ratio: u(o, l),
			required: 3,
			pass: u(o, l) >= 3
		}
	];
	return {
		tokens: a,
		contrast: d,
		ok: d.every((e) => e.pass),
		css(e = ":root") {
			if (!/^[\w\s.#:[\]="'>*-]+$/.test(e)) throw TypeError(`Invalid scope selector: ${e}`);
			return `${e} {\n${Object.entries(a).map(([e, t]) => `  ${e}: ${t};`).join("\n")}\n}\n`;
		}
	};
}
function i(e) {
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
export { i as n, r as t };
