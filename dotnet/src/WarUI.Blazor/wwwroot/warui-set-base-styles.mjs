import { t as e } from "./warui-button-host.mjs";
import { t } from "./warui-get-button-base.mjs";
// packages/components/dist/functions/dom/set-base-styles.js
function n(n, r, i) {
	let a = e.get(n);
	a || e.set(n, a = /* @__PURE__ */ new Map()), a.set(r, i);
	let o = Object.keys(n.constructor.features), s = {};
	for (let e of [...a.keys()].sort((e, t) => o.indexOf(e) - o.indexOf(t))) for (let [t, n] of Object.entries(a.get(e) ?? {})) n && (s[t] = n);
	let c = Object.entries(s).map(([e, t]) => `${e}:${t};`).join(""), l = t(n);
	l && (c ? l.getAttribute("style") !== c && l.setAttribute("style", c) : l.removeAttribute("style"));
}
export { n as t };
