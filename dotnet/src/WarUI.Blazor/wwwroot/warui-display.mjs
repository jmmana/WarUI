import "./warui-lit.mjs";
import { a as e } from "./warui-lit-html.mjs";
import { s as t } from "./warui-severity.mjs";
// packages/components/dist/components/alert/features/display.js
var n = /* @__PURE__ */ new WeakMap();
function r(e) {
	let r = e, a = r.isConnected && r.open && r.statusIndicator ? r.target : null;
	if (!a) {
		i(e);
		return;
	}
	let o = n.get(r);
	o || (o = a.ownerDocument.createElement("span"), o.dataset.warAlertIndicator = "", o.style.cssText = "display:inline-block;box-sizing:border-box;inline-size:.75rem;block-size:.75rem;border:1px solid currentColor;border-radius:50%;background:currentColor", n.set(r, o));
	let s = typeof r.indicatorLabel == "string" ? r.indicatorLabel.trim() : "";
	o.dataset.severity = r.effectiveSeverity, o.style.color = `var(--war-color-${t(r.effectiveSeverity).tone})`, o.style.filter = r.monochrome ? "grayscale(1)" : "", s ? (o.setAttribute("role", "img"), o.setAttribute("aria-label", s), o.removeAttribute("aria-hidden")) : (o.removeAttribute("role"), o.removeAttribute("aria-label"), o.setAttribute("aria-hidden", "true")), o.parentNode !== a && a.append(o);
}
function i(e) {
	n.get(e)?.remove(), n.delete(e);
}
function a(t, n) {
	let r = t, i = 10 + Math.max(0, r.overscan) * 2, a = Math.min(Math.max(0, r.firstMessage - r.overscan), Math.max(0, n.length - i));
	return e`<div
    part="virtual"
    tabindex="0"
    @scroll=${(e) => {
		r.firstMessage = Math.floor(e.currentTarget.scrollTop / 24);
	}}
  >
    <ul
      part="messages"
      style=${`padding-block:${a * 24}px ${Math.max(0, n.length - a - i) * 24}px;margin:0`}
    >
      ${n.slice(a, a + i).map((t, r) => e`<li
              style="block-size:24px"
              aria-setsize=${n.length}
              aria-posinset=${a + r + 1}
            >
              ${t}
            </li>`)}
    </ul>
  </div>`;
}
export { i as applyRelease, a as renderWindow, r as sync };
