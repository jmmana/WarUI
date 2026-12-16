import { n as e } from "./warui-button-content.mjs";
// packages/components/dist/functions/misc/get-button-live-region.js
function t(t, n) {
	let r = e.get(t);
	r || e.set(t, r = /* @__PURE__ */ new Map());
	let i = r.get(n);
	return i?.isConnected || (i = t.createElement("div"), i.dataset.warButtonLive = n, i.setAttribute("aria-live", n), i.setAttribute("role", n === "polite" ? "status" : "alert"), i.style.cssText = "position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap", t.body.append(i), r.set(n, i)), i;
}
export { t };
