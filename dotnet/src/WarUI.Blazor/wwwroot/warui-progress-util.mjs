import { t as e } from "./warui-ref.mjs";
// packages/components/dist/components/progress-bar/progress-util.js
var t = (e, t) => typeof e == "number" && Number.isFinite(e) ? e : t, n = (e) => Array.isArray(e) ? e.filter((e) => e != null) : [], r = (t) => e((e) => {
	let n = e?.style;
	if (n) {
		e?.removeAttribute("style");
		for (let [e, r] of Object.entries(t)) n.setProperty(e, r);
	}
});
export { n, r, t };
