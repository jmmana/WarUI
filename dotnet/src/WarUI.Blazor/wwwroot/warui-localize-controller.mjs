import { t as e } from "./warui-catalog.mjs";
import { t } from "./warui-locale-controller.mjs";
// packages/components/dist/controllers/localize-controller.js
var n = new e(), r = class extends t {
	messages;
	constructor(e, t = n) {
		super(e, (e) => t.load(e)), this.messages = t;
	}
	message(e, t) {
		return this.messages.format(e, this.locale, t);
	}
};
function i(e, t) {
	return n.register(e, t);
}
export { i as n, r as t };
