import { i as e, n as t, r as n, t as r } from "./warui-color.mjs";
import { t as i } from "./warui-palette.mjs";
// ../gemini-lote3/packages/themes/dist/tokens/brand.js
var a = 4.5, o = 3;
function s(e, n, i) {
	let o = e;
	for (let s = 0; s <= 20 && (o = t(e, i, s / 20), !((r(o, n) ?? 0) >= a)); s += 1);
	return o;
}
function c(c) {
	let l = c.color.trim().toLowerCase();
	if (!n(l)) throw TypeError(`Invalid brand colour: ${c.color}`);
	let u = t(l, l, 0), d = c.scheme ?? "light", f = i[d], p = d === "dark", m = t(u, f.surface, p ? .7 : .85), h = s(u, m, p ? "#ffffff" : "#000000"), g = e(u), _ = {
		"--war-color-primary": u,
		"--war-color-on-primary": g,
		"--war-color-primary-container": m,
		"--war-color-on-primary-container": h,
		"--war-color-focus-ring": u
	};
	if (c.radius !== void 0) {
		if (!/^(?:0|\d+(?:\.\d+)?(?:px|rem|em))$/.test(c.radius.trim())) throw TypeError(`Invalid radius: ${c.radius}`);
		_["--war-radius-md"] = c.radius.trim();
	}
	if (c.font !== void 0) {
		if (!/^[\w\s,'"-]+$/.test(c.font)) throw TypeError(`Invalid font: ${c.font}`);
		_["--war-font-family"] = c.font.trim();
	}
	let v = [
		[
			"on-primary on primary",
			g,
			u,
			a
		],
		[
			"on-primary-container on primary-container",
			h,
			m,
			a
		],
		[
			"primary on surface (outline, focus ring)",
			u,
			f.surface,
			o
		],
		[
			"on-surface on surface",
			f["on-surface"],
			f.surface,
			a
		]
	].map(([e, t, n, i]) => {
		let a = Math.round((r(t, n) ?? 0) * 100) / 100;
		return {
			name: e,
			foreground: t,
			background: n,
			ratio: a,
			required: i,
			pass: a >= i
		};
	});
	return {
		tokens: _,
		contrast: v,
		ok: v.every((e) => e.pass),
		css(e = ":root") {
			if (!/^[\w\s.#:[\]="'>*-]+$/.test(e)) throw TypeError(`Invalid scope selector: ${e}`);
			return `${e} {\n${Object.entries(_).map(([e, t]) => `  ${e}: ${t};`).join("\n")}\n}\n`;
		}
	};
}
export { c as t };
