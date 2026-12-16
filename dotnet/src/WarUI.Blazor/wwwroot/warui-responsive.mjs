import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { o as n } from "./warui-variants.mjs";
import { t as r } from "./warui-emit-dev-warning.mjs";
import { t as i } from "./warui-get-button-runtime.mjs";
import { t as a } from "./warui-apply-enum-fallback.mjs";
import { _ as o, a as s, c, d as l, i as u, l as d, n as f, p, r as m } from "./warui-button-layout.mjs";
import { r as h, t as g } from "./warui-resolve-breakpoint-series.mjs";
import { t as _ } from "./warui-get-layout-value.mjs";
import { t as v } from "./warui-parse-button-size.mjs";
import { t as y } from "./warui-parse-css-length.mjs";
// packages/components/dist/functions/layout/get-named-size-vars.js
function b(e) {
	let t = p[e];
	return [
		`--_btn-size-height: ${t.height};`,
		`--_btn-size-padding-inline: ${t.paddingInline};`,
		`--_btn-size-font-size: ${t.fontSize};`,
		`--_btn-size-icon-size: ${t.iconSize};`,
		`--_btn-size-gap: ${t.gap};`
	];
}
// packages/components/dist/functions/layout/get-custom-size-vars.js
function x(e) {
	let t = p.md, n = y(e.height).value, r = y(e.paddingInline).value, i = y(e.fontSize).value, a = y(e.iconSize).value, o = y(e.gap).value, s = [
		`--_btn-size-height: ${n ?? t.height};`,
		`--_btn-size-padding-inline: ${r ?? t.paddingInline};`,
		`--_btn-size-font-size: ${i ?? t.fontSize};`,
		`--_btn-size-icon-size: ${a ?? t.iconSize};`,
		`--_btn-size-gap: ${o ?? t.gap};`
	];
	return n && s.push(`--war-button-height: ${n};`), r && s.push(`--war-button-padding-inline: ${r};`), i && s.push(`--war-button-font-size: ${i};`), a && s.push(`--war-button-icon-size: ${a};`), o && s.push(`--war-button-gap: ${o};`), s;
}
// packages/components/dist/functions/layout/render-breakpoint-block.js
function S(e) {
	let t = s[e.density], n = e.shape === "circle", r = e.fullWidth && !n, i = typeof e.size == "string" ? b(e.size) : x(e.size), a = "border-radius: var(--war-button-radius, var(--war-radius-md));";
	e.shape === "square" ? a = "border-radius: 0;" : e.shape === "rounded" ? a = "border-radius: var(--war-button-radius-rounded, var(--war-radius-lg, 0.75rem));" : e.shape === "pill" ? a = e.overflow === "wrap" ? "border-radius: calc(var(--war-button-height, var(--_btn-size-height, 2.25rem)) / 2);" : "border-radius: var(--war-radius-full, 9999px);" : e.shape === "circle" && (a = "border-radius: var(--war-radius-full, 9999px);");
	let o = e.contentAlign === "start" || e.contentAlign === "space-between" ? "flex-start" : e.contentAlign === "end" ? "flex-end" : "center", c = "";
	c = e.overflow === "ellipsis" ? "[part='label'] { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }" : e.overflow === "clip" ? "[part='label'] { min-inline-size: 0; overflow: hidden; text-overflow: clip; white-space: nowrap; }" : e.overflow === "wrap" ? "[part='label'] { white-space: normal; overflow-wrap: anywhere; overflow: visible; text-overflow: clip; }" : "[part='label'] { white-space: var(--war-button-label-white-space, normal); overflow: var(--war-button-label-overflow, visible); text-overflow: var(--war-button-label-text-overflow, clip); }";
	let l = n ? "[part='label'] { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; white-space: nowrap; clip-path: inset(50%); }" : "", u = e.contentAlign === "space-between" && e.hasEndSlot && !n ? "[part='end'] { display: inline-flex; align-items: center; margin-inline-start: auto; flex-shrink: 0; }" : "[part='end'] { display: contents; margin-inline-start: 0; }", d = r ? ":host { display: block; inline-size: 100%; }" : n ? ":host { display: inline-block; inline-size: auto; flex-shrink: 0; place-self: center; }" : ":host { display: inline-block; inline-size: auto; }", f = n ? [
		"inline-size: calc(var(--war-button-height, var(--_btn-size-height, var(--war-control-block-size))) + var(--_btn-density-height-delta, 0rem));",
		"block-size: calc(var(--war-button-height, var(--_btn-size-height, var(--war-control-block-size))) + var(--_btn-density-height-delta, 0rem));",
		"min-inline-size: 0;",
		"padding-inline: 0;",
		"padding-block: 0;",
		"flex-shrink: 0;",
		"justify-content: center;"
	] : [r ? "inline-size: 100%;" : "inline-size: auto;", `justify-content: ${o};`];
	return [
		d,
		`[part='base']:not([data-variant='link']) {
    ${i.join("\n    ")}
    --_btn-density-height-delta: ${t.heightDelta};
    --_btn-density-gap-delta: ${t.gapDelta};
    --war-button-density-scale: ${t.scale};
    padding-block: var(--war-button-padding-block, ${t.paddingBlock});
    ${a}
    ${f.join("\n    ")}
  }`,
		c,
		l,
		u
	].filter(Boolean).join("\n  ");
}
// packages/components/dist/functions/layout/render-responsive-css.js
function C(e, t, n, r, i, a) {
	let s = t === "container" && a, c = s ? r : n, l = {
		sm: c.sm ?? o.sm,
		md: c.md ?? o.md,
		lg: c.lg ?? o.lg,
		xl: c.xl ?? o.xl
	}, u = [S(e.base)], d = [
		"sm",
		"md",
		"lg",
		"xl"
	];
	if (s) {
		let t = i?.trim() ? `${i.trim().replace(/[^\w-]/g, "")} ` : "", n = d.map((n) => `@container ${t}(min-width: ${l[n]}px) {\n  ${S(e[n])}\n}`).join("\n"), r = d.map((t) => `@media (min-width: ${l[t]}px) {\n  ${S(e[t])}\n}`).join("\n");
		u.push(`@supports (container-type: inline-size) {\n${n}\n}`), u.push(`@supports not (container-type: inline-size) {\n${r}\n}`);
	} else for (let t of d) u.push(`@media (min-width: ${l[t]}px) {\n  ${S(e[t])}\n}`);
	return u.join("\n");
}
// packages/components/dist/functions/layout/get-container-ancestor.js
function w(e, t) {
	let n = e.ownerDocument.defaultView, r = e.parentElement;
	if (!r) {
		let t = e.getRootNode();
		r = t instanceof ShadowRoot ? t.host : null;
	}
	let i = t?.trim();
	for (; r;) {
		if (r instanceof HTMLElement) {
			let e = r.style.containerType, t = n?.getComputedStyle(r), a = e || t?.getPropertyValue("container-type") || "";
			if ((a.includes("inline-size") || a.includes("size")) && (!i || (r.style.containerName || t?.getPropertyValue("container-name") || "").split(/\s+/).includes(i))) return r;
		}
		if (r.parentElement) r = r.parentElement;
		else {
			let e = r.getRootNode();
			r = e instanceof ShadowRoot ? e.host : null;
		}
	}
	return null;
}
// packages/components/dist/components/button/features/responsive.js
var T = [
	[
		"size",
		"md",
		v
	],
	[
		"density",
		"comfortable",
		(e) => n(e, u, void 0)
	],
	[
		"shape",
		"default",
		(e) => n(e, l, void 0)
	],
	[
		"fullWidth",
		!1,
		(e) => typeof e == "boolean" ? e : void 0
	],
	[
		"contentAlign",
		"center",
		(e) => n(e, m, void 0)
	],
	[
		"overflow",
		"visible",
		(e) => n(e, c, void 0)
	]
];
function E(e) {
	if (e.responsive !== "container") return !1;
	let t = !!w(e, e.containerName);
	return !t && e.isConnected && r(e, {
		code: "missing-container-ancestor",
		prop: "responsive",
		value: "container",
		suggestion: "add container-type: inline-size to an ancestor",
		message: "responsive=\"container\" found no ancestor with container-type: inline-size; falling back to viewport breakpoints."
	}, `no-container:${e.containerName ?? ""}`), t;
}
function D(n) {
	let a = T.map(([e]) => _(n, e));
	if (!a.some(h)) return t;
	let o = i(n), s = T.map(([, e, t], n) => g(a[n], e, t)), c = {};
	for (let e of f) {
		let t = Object.fromEntries(T.map(([t], n) => [t, s[n][e]]));
		t.shape === "circle" && t.fullWidth && r(n, {
			code: "circle-with-full-width",
			prop: "fullWidth",
			value: "true",
			suggestion: "pill",
			message: `fullWidth is ignored when shape="circle" (breakpoint ${e}).`
		}, `circle-fw:${e}`), c[e] = {
			...t,
			hasEndSlot: !!o.hasEndSlot
		};
	}
	let l = o.provider;
	return e`<style>
    ${C(c, n.responsive, l?.breakpoints ?? {}, l?.containerBreakpoints ?? {}, n.containerName, E(n))}
  </style>`;
}
function O(e) {
	return { willUpdate(t) {
		a(e, t, "responsive", d, "viewport");
	} };
}
export { O as createController, E as hasContainer, D as render };
