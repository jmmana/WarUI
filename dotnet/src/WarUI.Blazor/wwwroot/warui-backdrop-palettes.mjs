// packages/components/dist/components/backdrop/backdrop-tokens.js
var e = {
	"--war-backdrop-color": "var(--war-color-scrim)",
	"--war-backdrop-foreground": "var(--war-color-surface)",
	"--war-backdrop-track": "var(--war-color-surface-variant)",
	"--war-backdrop-spinner-size": "2rem",
	"--war-backdrop-spinner-color": "currentColor",
	"--war-backdrop-gap": "var(--war-space-sm)",
	"--war-backdrop-padding": "var(--war-space-md)",
	"--war-backdrop-radius": "var(--war-radius-md)",
	"--war-backdrop-border-width": "var(--war-border-width)",
	"--war-backdrop-card-background": "var(--war-color-surface)",
	"--war-backdrop-card-foreground": "var(--war-color-on-surface)",
	"--war-backdrop-shadow": "var(--war-elevation-none)",
	"--war-backdrop-font-family": "var(--war-font-family)",
	"--war-backdrop-font-size": "var(--war-font-size-md)",
	"--war-backdrop-font-weight": "var(--war-font-weight-normal)",
	"--war-backdrop-number-variant": "tabular-nums",
	"--war-backdrop-progress-size": "0.5rem",
	"--war-backdrop-pattern-size": "8px"
}, t = /* @__PURE__ */ "base.dim.content.status.spinner.message.detail.progress.progress-fill.steps.skeleton.success.error.retry.cancel.close.hint.tour.tour-title.tour-text.tour-count.tour-actions.tour-back.tour-next.live.text-alt".split("."), n = [
	"data-state",
	"data-scope",
	"data-loading",
	"data-failed",
	"data-succeeded",
	"data-modal",
	"data-empty",
	"data-hovered",
	"data-focused"
], r = [
	"auto",
	"light",
	"dark",
	"high-contrast"
], i = /^[^;{}<>"'\\]{1,200}$/, a = /^[a-zA-Z0-9\s:.,#[\]="'_-]{1,120}$/;
function o(e) {
	let t = e?.trim();
	return t && i.test(t) ? t : void 0;
}
function s(e) {
	let t = e.trim().toLowerCase(), n = (/* @__PURE__ */ RegExp("^#([\\da-f]{3}|[\\da-f]{6})$")).exec(t);
	if (n) {
		let e = n[1], t = e.length === 3 ? [...e].map((e) => e + e).join("") : e;
		return [
			0,
			2,
			4
		].map((e) => parseInt(t.slice(e, e + 2), 16));
	}
	let r = /^rgba?\(\s*(\d+(?:\.\d+)?)[,\s]+(\d+(?:\.\d+)?)[,\s]+(\d+(?:\.\d+)?)/.exec(t);
	return r ? [
		Number(r[1]),
		Number(r[2]),
		Number(r[3])
	] : void 0;
}
function c([e, t, n]) {
	let r = (e) => {
		let t = e / 255;
		return t <= .03928 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	};
	return .2126 * r(e) + .7152 * r(t) + .0722 * r(n);
}
function l(e, t) {
	let [n, r] = [c(e), c(t)].sort((e, t) => t - e);
	return (n + .05) / (r + .05);
}
// packages/components/dist/components/backdrop/backdrop-palettes.js
var u = [
	255,
	255,
	255
], d = [
	0,
	0,
	0
];
function f(t) {
	let n = o(t.color) ?? e["--war-backdrop-color"], r = t.selector && a.test(t.selector.trim()) ? t.selector.trim() : ":root", i = s(n), c = "foreground on the dim layer", f = [], p = e["--war-backdrop-foreground"];
	if (i) {
		let e = l(i, u), t = l(i, d), n = e >= t, r = n ? e : t;
		p = n ? "var(--war-color-surface)" : "var(--war-color-on-surface)", f.push({
			pair: c,
			ratio: r,
			passes: r >= 4.5
		});
	} else f.push({
		pair: c,
		passes: !1
	});
	let m = {
		"--war-backdrop-color": n,
		"--war-backdrop-foreground": p
	}, h = o(t.radius);
	h && (m["--war-backdrop-radius"] = h);
	let g = o(t.fontFamily);
	g && (m["--war-backdrop-font-family"] = g);
	let _ = o(t.shadow);
	return _ && (m["--war-backdrop-shadow"] = _), {
		tokens: m,
		css: `${r} {\n${Object.entries(m).map(([e, t]) => `  ${e}: ${t};`).join("\n")}\n}`,
		contrast: f,
		failing: f.filter((e) => !e.passes).map((e) => e.pair)
	};
}
var p = {
	categorical: [
		{
			label: "A",
			tone: "primary",
			marker: "1"
		},
		{
			label: "B",
			tone: "success",
			marker: "2"
		},
		{
			label: "C",
			tone: "warning",
			marker: "3"
		},
		{
			label: "D",
			tone: "danger",
			marker: "4"
		},
		{
			label: "E",
			tone: "info",
			marker: "5"
		}
	],
	sequential: [
		{
			label: "Low",
			tone: "neutral",
			marker: "."
		},
		{
			label: "Mid",
			tone: "info",
			marker: ":"
		},
		{
			label: "High",
			tone: "primary",
			marker: "|"
		}
	],
	diverging: [
		{
			label: "Below",
			tone: "danger",
			marker: "-"
		},
		{
			label: "Middle",
			tone: "neutral",
			marker: "="
		},
		{
			label: "Above",
			tone: "success",
			marker: "+"
		}
	]
};
function m(e, t) {
	return t?.length ? [...t] : e in p ? p[e] : p.categorical;
}
function h(e) {
	return `var(--war-color-${e.tone})`;
}
function g(e, t) {
	let n = e ?? null, r = /* @__PURE__ */ new Set();
	for (; n && !r.has(n);) {
		r.add(n);
		let e = n.getAttribute("data-war-theme") ?? n.getAttribute("data-theme");
		if (e === "light" || e === "dark" || e === "high-contrast") return e;
		let i = n.getRootNode();
		n = n.parentElement ?? (i instanceof ShadowRoot ? i.host : null) ?? (t && !r.has(t) ? t : null);
	}
}
function _(e, t, n = {}) {
	let r = e.getAttribute("data-war-theme"), i = /* @__PURE__ */ new Map();
	e.setAttribute("data-war-theme", t);
	for (let [t, r] of Object.entries(n)) {
		let n = o(r);
		t.startsWith("--war-backdrop-") && n && (i.set(t, e.style.getPropertyValue(t)), e.style.setProperty(t, n));
	}
	return () => {
		r === null ? e.removeAttribute("data-war-theme") : e.setAttribute("data-war-theme", r);
		for (let [t, n] of i) n ? e.style.setProperty(t, n) : e.style.removeProperty(t);
	};
}
function v(t = {}) {
	let n = { ...e };
	for (let [e, r] of Object.entries(t.overrides ?? {})) {
		let t = o(r);
		e.startsWith("--war-backdrop-") && t && (n[e] = t);
	}
	return t.format === "json" ? JSON.stringify({
		component: "war-backdrop",
		tokens: n
	}, null, 2) : `/* WarBackdrop tokens */\n${t.selector && a.test(t.selector.trim()) ? t.selector.trim() : ":root"} {\n${Object.entries(n).map(([e, t]) => `  ${e}: ${t};`).join("\n")}\n}`;
}
function y(e, t = {}) {
	let n = t.target ?? document, r = n.nodeType === 9, i = (r ? n : n.ownerDocument ?? document).createElement("style");
	return i.setAttribute("data-war-backdrop-theme", ""), t.nonce && i.setAttribute("nonce", t.nonce), i.textContent = e, (r ? n.head : n).append(i), () => i.remove();
}
export { v as a, g as c, n as d, r as f, f as i, e as l, s as m, _ as n, m as o, l as p, y as r, h as s, p as t, t as u };
