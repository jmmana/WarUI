import { t as e } from "./warui-lit-html.mjs";
import { n as t, t as n } from "./warui-directive.mjs";
import { r } from "./warui-directive-helpers.mjs";
// ../button-shell/node_modules/.pnpm/lit-html@3.3.3/node_modules/lit-html/directives/keyed.js
var i = n(class extends t {
	constructor() {
		super(...arguments), this.key = e;
	}
	render(e, t) {
		return this.key = e, t;
	}
	update(e, [t, n]) {
		return t !== this.key && (r(e), this.key = t), n;
	}
});
export { i as t };
