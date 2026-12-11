import { a as e, c as t, o as n, s as r } from "./warui-palettes.mjs";
var i = {
	light: {
		surface: "#ffffff",
		"on-surface": "#1f2937",
		primary: "#1d4ed8",
		"on-primary": "#ffffff",
		secondary: "#475569",
		"on-secondary": "#ffffff",
		neutral: "#374151",
		"on-neutral": "#ffffff",
		danger: "#991b1b",
		"on-danger": "#ffffff",
		warning: "#854d0e",
		"on-warning": "#ffffff",
		success: "#166534",
		"on-success": "#ffffff",
		info: "#075985",
		"on-info": "#ffffff",
		"primary-container": "#dbeafe",
		"on-primary-container": "#1e3a8a",
		"neutral-container": "#e5e7eb",
		"on-neutral-container": "#1f2937",
		"success-container": "#dcfce7",
		"on-success-container": "#14532d",
		"warning-container": "#fef3c7",
		"on-warning-container": "#713f12",
		"danger-container": "#fee2e2",
		"on-danger-container": "#7f1d1d",
		"info-container": "#e0f2fe",
		"on-info-container": "#0c4a6e",
		border: "#64748b",
		"border-subtle": "#cbd5e1",
		"focus-ring": "#1d4ed8",
		disabled: "#e2e8f0",
		"on-disabled": "#475569"
	},
	dark: {
		surface: "#111827",
		"on-surface": "#f8fafc",
		primary: "#93c5fd",
		"on-primary": "#172554",
		secondary: "#cbd5e1",
		"on-secondary": "#1e293b",
		neutral: "#d1d5db",
		"on-neutral": "#111827",
		danger: "#fca5a5",
		"on-danger": "#450a0a",
		warning: "#fcd34d",
		"on-warning": "#451a03",
		success: "#86efac",
		"on-success": "#052e16",
		info: "#7dd3fc",
		"on-info": "#082f49",
		"primary-container": "#1e3a8a",
		"on-primary-container": "#dbeafe",
		"neutral-container": "#374151",
		"on-neutral-container": "#f3f4f6",
		"success-container": "#14532d",
		"on-success-container": "#dcfce7",
		"warning-container": "#713f12",
		"on-warning-container": "#fef3c7",
		"danger-container": "#7f1d1d",
		"on-danger-container": "#fee2e2",
		"info-container": "#0c4a6e",
		"on-info-container": "#e0f2fe",
		border: "#94a3b8",
		"border-subtle": "#334155",
		"focus-ring": "#93c5fd",
		disabled: "#334155",
		"on-disabled": "#f1f5f9"
	},
	"high-contrast": {
		surface: "#000000",
		"on-surface": "#ffffff",
		primary: "#ffff00",
		"on-primary": "#000000",
		secondary: "#ffffff",
		"on-secondary": "#000000",
		neutral: "#c0c0c0",
		"on-neutral": "#000000",
		danger: "#ff8080",
		"on-danger": "#000000",
		warning: "#ffff00",
		"on-warning": "#000000",
		success: "#00ff00",
		"on-success": "#000000",
		info: "#00ffff",
		"on-info": "#000000",
		"primary-container": "#1a1a00",
		"on-primary-container": "#ffff00",
		"neutral-container": "#262626",
		"on-neutral-container": "#ffffff",
		"success-container": "#003300",
		"on-success-container": "#00ff00",
		"warning-container": "#332b00",
		"on-warning-container": "#ffff00",
		"danger-container": "#330000",
		"on-danger-container": "#ff8080",
		"info-container": "#003333",
		"on-info-container": "#00ffff",
		border: "#ffffff",
		"border-subtle": "#808080",
		"focus-ring": "#ffff00",
		disabled: "#222222",
		"on-disabled": "#ffffff"
	}
}, a = 4.5, o = 3;
function s(t, r, i) {
	let o = t;
	for (let s = 0; s <= 20 && (o = n(t, i, s / 20), !((e(o, r) ?? 0) >= a)); s += 1);
	return o;
}
function c(c) {
	let l = c.color.trim().toLowerCase();
	if (!r(l)) throw TypeError(`Invalid brand colour: ${c.color}`);
	let u = n(l, l, 0), d = c.scheme ?? "light", f = i[d], p = d === "dark", m = n(u, f.surface, p ? .7 : .85), h = s(u, m, p ? "#ffffff" : "#000000"), g = t(u), _ = {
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
	].map(([t, n, r, i]) => {
		let a = Math.round((e(n, r) ?? 0) * 100) / 100;
		return {
			name: t,
			foreground: n,
			background: r,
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
export { i as n, c as t };
