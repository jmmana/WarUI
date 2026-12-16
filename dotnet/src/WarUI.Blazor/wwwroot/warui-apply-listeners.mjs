import { n as e } from "./warui-button-host.mjs";
// packages/components/dist/functions/dom/apply-listeners.js
function t(t, n, r) {
	if (!t) return;
	let i = e.get(t);
	if (i || e.set(t, i = /* @__PURE__ */ new Set()), !i.has(n)) {
		i.add(n);
		for (let [e, n] of Object.entries(r)) t.addEventListener(e, n);
	}
}
export { t };
