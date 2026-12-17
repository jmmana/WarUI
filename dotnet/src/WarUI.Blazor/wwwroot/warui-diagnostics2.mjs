import { t as e } from "./warui-color.mjs";
// packages/components/dist/components/context-menu/context-menu-contrast.js
var t = (e) => Math.max(0, Math.min(255, Math.round(e))).toString(16).padStart(2, "0");
function n(e) {
	let n = e.trim();
	if (/^#[0-9a-f]{6}$/i.test(n)) return n.toLowerCase();
	let r = /^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/i.exec(n);
	if (r) return `#${t(+r[1])}${t(+r[2])}${t(+r[3])}`;
	let i = /^color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/i.exec(n);
	if (i) return `#${t(i[1] * 255)}${t(i[2] * 255)}${t(i[3] * 255)}`;
}
function r(t, r, i, a) {
	let o = n(r), s = n(i);
	if (!o || !s) return;
	let c = Math.round((e(o, s) ?? 0) * 100) / 100;
	return {
		name: t,
		foreground: o,
		background: s,
		ratio: c,
		required: a,
		pass: c >= a
	};
}
// packages/components/dist/components/context-menu/features/diagnostics.js
function i(e) {
	let t = e.shadowRoot, n = t?.querySelector("[part=\"panel\"]");
	if (!n) return [];
	let i = (e) => e ? getComputedStyle(e) : void 0, a = i(n)?.backgroundColor ?? "", o = i(e.ownerDocument.body)?.backgroundColor ?? "rgb(255,255,255)", s = [], c = t?.querySelector("[part~=\"item\"]");
	s.push(r("item label on surface", i(c)?.color ?? "", a, 4.5));
	let l = t?.querySelector("[part=\"shortcut\"]");
	l && s.push(r("shortcut hint on surface", i(l)?.color ?? "", a, 4.5));
	let u = t?.querySelector("[part=\"group-label\"]");
	u && s.push(r("group label on surface", i(u)?.color ?? "", a, 4.5));
	let d = t?.querySelector("[data-item-tone=\"danger\"]");
	d && s.push(r("destructive item on surface", i(d)?.color ?? "", a, 4.5)), s.push(r("border on page", i(n)?.borderTopColor ?? "", o, 3));
	let f = t?.querySelector("[role=\"separator\"]");
	return f && s.push(r("divider on surface", i(f)?.borderTopColor ?? "", a, 3)), s.filter((e) => !!e);
}
function a(e) {
	let t = [], n = /* @__PURE__ */ new Set(), r = (e) => {
		for (let i of e) {
			let e = i;
			!e || typeof e != "object" || !e.id ? t.push("item without an id was ignored") : (n.has(e.id) && t.push(`duplicate id "${e.id}"`), n.add(e.id), e.type !== "separator" && !e.label && t.push(`item "${e.id}" has no label`), e.children && r(e.children));
		}
	};
	return r(e.items ?? []), t;
}
export { i as contrastReport, a as validate };
