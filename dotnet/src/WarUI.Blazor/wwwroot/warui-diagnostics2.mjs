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
var i = [
	["[part=\"shortcut\"]", "shortcut hint on surface"],
	["[part=\"group-label\"]", "group label on surface"],
	["[data-item-tone=\"danger\"]", "destructive item on surface"]
];
function a(e) {
	let t = e.shadowRoot, n = t?.querySelector("[part=\"panel\"]");
	if (!n) return [];
	let a = (e) => e ? getComputedStyle(e) : void 0, o = a(n)?.backgroundColor ?? "", s = a(e.ownerDocument.body)?.backgroundColor ?? "rgb(255,255,255)", c = [r("item label on surface", a(t?.querySelector("[part~=\"item\"]"))?.color ?? "", o, 4.5)];
	for (let [e, n] of i) {
		let i = t?.querySelector(e);
		i && c.push(r(n, a(i)?.color ?? "", o, 4.5));
	}
	c.push(r("border on page", a(n)?.borderTopColor ?? "", s, 3));
	let l = t?.querySelector("[role=\"separator\"]");
	return l && c.push(r("divider on surface", a(l)?.borderTopColor ?? "", o, 3)), c.filter((e) => !!e);
}
function o(e) {
	let t = [], n = /* @__PURE__ */ new Set(), r = (e) => {
		for (let i of e) {
			let e = i;
			!e || typeof e != "object" || !e.id ? t.push("item without an id was ignored") : (n.has(e.id) && t.push(`duplicate id "${e.id}"`), n.add(e.id), e.type !== "separator" && !e.label && t.push(`item "${e.id}" has no label`), e.children && r(e.children));
		}
	};
	return r(e.items ?? []), t;
}
export { a as contrastReport, a as getContrastReport, o as validate };
