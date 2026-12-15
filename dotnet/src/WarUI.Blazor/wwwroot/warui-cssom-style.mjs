import "./warui-lit.mjs";
import { r as e } from "./warui-lit-html.mjs";
import { n as t, r as n, t as r } from "./warui-directive.mjs";
// packages/components/dist/base/cssom-style.js
var i = (e) => Object.entries(e).filter(([, e]) => e != null).map(([e, t]) => `${e}:${String(t)}`).join(";"), a = r(class extends t {
	applied = /* @__PURE__ */ new Set();
	constructor(e) {
		if (super(e), e.type !== n.ATTRIBUTE || e.name !== "style") throw Error("cssomStyle only works in the style attribute");
	}
	render(e) {
		return i(e);
	}
	update(t, [n]) {
		let r = t.element.style;
		for (let e of this.applied) (n[e] === void 0 || n[e] === null) && (r.removeProperty(e), this.applied.delete(e));
		for (let [e, t] of Object.entries(n)) t != null && (this.applied.add(e), r.setProperty(e, String(t)));
		return e;
	}
});
function o(e) {
	let t = {}, n = 0, r = "", i = () => {
		let e = r.indexOf(":");
		e > 0 && (t[r.slice(0, e).trim()] = r.slice(e + 1).trim()), r = "";
	};
	for (let t of e) t === "(" && n++, t === ")" && n--, t === ";" && n === 0 ? i() : r += t;
	return i(), t;
}
var s = (e) => a(o(e));
export { s as n, a as t };
