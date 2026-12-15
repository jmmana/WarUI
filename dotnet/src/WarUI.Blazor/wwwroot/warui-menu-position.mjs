// packages/components/dist/components/chip/features/menu-position.js
function e(e) {
	let t = e.shadowRoot, n = t?.querySelector("[part=\"menu\"]"), r = t?.querySelector("[part=\"base\"]"), i = e.ownerDocument.defaultView;
	if (!n || !r || !i) return;
	let a = n.getBoundingClientRect(), o = r.getBoundingClientRect(), s = i.innerHeight - o.bottom, c = a.height > s && o.top > s, l = e.direction === "rtl" ? a.left < 0 : a.right > i.innerWidth;
	c ? n.setAttribute("data-placement", "top") : n.removeAttribute("data-placement"), l ? n.setAttribute("data-align", "end") : n.removeAttribute("data-align");
}
export { e as positionMenu };
