import { n as e } from "./warui-lit.mjs";
import { c as t, r as n, s as r } from "./warui-directive-helpers.mjs";
// node_modules/.pnpm/lit-html@3.3.3/node_modules/lit-html/directives/keyed.js
var i = r(class extends t {
	constructor() {
		super(...arguments), this.key = e;
	}
	render(e, t) {
		return this.key = e, t;
	}
	update(e, [t, r]) {
		return t !== this.key && (n(e), this.key = t), r;
	}
});
export { i as t };
