// packages/themes/dist/tokens/color.js
function e(e) {
	let t = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(e.trim())?.[1];
	if (!t) return;
	let n = t.length === 3 ? [...t].map((e) => e + e).join("") : t;
	return [
		0,
		2,
		4
	].map((e) => Number.parseInt(n.slice(e, e + 2), 16));
}
function t([e, t, n]) {
	return `#${[
		e,
		t,
		n
	].map((e) => Math.round(Math.min(255, Math.max(0, e))).toString(16).padStart(2, "0")).join("")}`;
}
function n([e, t, n]) {
	let [r = 0, i = 0, a = 0] = [
		e,
		t,
		n
	].map((e) => {
		let t = e / 255;
		return t <= .04045 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	});
	return .2126 * r + .7152 * i + .0722 * a;
}
function r(t, r) {
	let i = e(t), a = e(r);
	if (!i || !a) return;
	let [o = 0, s = 0] = [n(i), n(a)].sort((e, t) => t - e);
	return (o + .05) / (s + .05);
}
function i(n, r, i) {
	let a = e(n), o = e(r);
	if (!a || !o) throw TypeError(`Invalid colour: ${n} / ${r}`);
	let s = Math.min(1, Math.max(0, i));
	return t([
		0,
		1,
		2
	].map((e) => (a[e] ?? 0) * (1 - s) + (o[e] ?? 0) * s));
}
function a(e) {
	return (r(e, "#ffffff") ?? 0) >= (r(e, "#000000") ?? 0) ? "#ffffff" : "#000000";
}
var o = {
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
}, s = 4.5, c = 3;
function l(e, t, n) {
	let a = e;
	for (let o = 0; o <= 20 && (a = i(e, n, o / 20), !((r(a, t) ?? 0) >= s)); o += 1);
	return a;
}
function u(t) {
	let n = t.color.trim().toLowerCase();
	if (!e(n)) throw TypeError(`Invalid brand colour: ${t.color}`);
	let u = i(n, n, 0), d = t.scheme ?? "light", f = o[d], p = d === "dark", m = i(u, f.surface, p ? .7 : .85), h = l(u, m, p ? "#ffffff" : "#000000"), g = a(u), _ = {
		"--war-color-primary": u,
		"--war-color-on-primary": g,
		"--war-color-primary-container": m,
		"--war-color-on-primary-container": h,
		"--war-color-focus-ring": u
	};
	if (t.radius !== void 0) {
		if (!/^(?:0|\d+(?:\.\d+)?(?:px|rem|em))$/.test(t.radius.trim())) throw TypeError(`Invalid radius: ${t.radius}`);
		_["--war-radius-md"] = t.radius.trim();
	}
	if (t.font !== void 0) {
		if (!/^[\w\s,'"-]+$/.test(t.font)) throw TypeError(`Invalid font: ${t.font}`);
		_["--war-font-family"] = t.font.trim();
	}
	let v = [
		[
			"on-primary on primary",
			g,
			u,
			s
		],
		[
			"on-primary-container on primary-container",
			h,
			m,
			s
		],
		[
			"primary on surface (outline, focus ring)",
			u,
			f.surface,
			c
		],
		[
			"on-surface on surface",
			f["on-surface"],
			f.surface,
			s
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
// packages/themes/dist/tokens/palettes.js
var d = {
	blues: {
		kind: "sequential",
		colorBlindSafe: !0,
		colors: [
			"#eff6ff",
			"#bfdbfe",
			"#60a5fa",
			"#2563eb",
			"#1e3a8a"
		]
	},
	"orange-blue": {
		kind: "diverging",
		colorBlindSafe: !0,
		colors: [
			"#9a3412",
			"#fb923c",
			"#f5f5f5",
			"#60a5fa",
			"#1e40af"
		]
	},
	"okabe-ito": {
		kind: "categorical",
		colorBlindSafe: !0,
		colors: [
			"#e69f00",
			"#56b4e9",
			"#009e73",
			"#f0e442",
			"#0072b2",
			"#d55e00",
			"#cc79a7",
			"#000000"
		]
	},
	brand: {
		kind: "categorical",
		colorBlindSafe: !1,
		colors: [
			"#1d4ed8",
			"#166534",
			"#854d0e",
			"#991b1b",
			"#075985",
			"#6b21a8"
		]
	}
};
function f(t, n, r = !1) {
	if (n.length === 0) throw RangeError("A palette needs colours.");
	for (let t of n) if (!e(t)) throw TypeError(`Invalid palette colour: ${t}`);
	return {
		kind: t,
		colorBlindSafe: r,
		colors: [...n]
	};
}
function p(e, t) {
	let n = typeof e == "string" ? d[e] : e;
	if (!n) throw RangeError(`Unknown palette: ${typeof e == "string" ? e : "custom"}`);
	let r = Math.max(0, Math.floor(t)), { colors: a } = n;
	return n.kind === "categorical" || a.length === 1 ? Array.from({ length: r }, (e, t) => a[t % a.length] ?? "") : r === 1 ? [a[Math.floor((a.length - 1) / 2)] ?? ""] : Array.from({ length: r }, (e, t) => {
		let n = t / (r - 1) * (a.length - 1), o = Math.floor(n), s = a[o] ?? "";
		return i(s, a[Math.min(o + 1, a.length - 1)] ?? s, n - o);
	});
}
function m(e, t) {
	return Object.fromEntries(p(e, t).map((e, t) => [`--war-palette-${t + 1}`, e]));
}
export { u as a, d as i, f as n, o, m as r, r as s, p as t };
