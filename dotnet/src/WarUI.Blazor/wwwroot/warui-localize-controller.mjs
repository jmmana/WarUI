import "./warui-lit.mjs";
import { a as e, o as t, t as n } from "./warui-catalog.mjs";
// packages/components/dist/controllers/localize-controller.js
var r = new n(), i = class {
	host;
	messages;
	observer;
	request = 0;
	requestedLocale;
	currentLocale = "en";
	currentDirection = "ltr";
	constructor(e, t = r) {
		this.host = e, this.messages = t, e.addController(this);
	}
	get locale() {
		return this.currentLocale;
	}
	get direction() {
		return this.currentDirection;
	}
	message(e, t) {
		return this.messages.format(e, this.locale, t);
	}
	hostConnected() {
		let e = this.host.ownerDocument.defaultView;
		if (e) {
			this.observer = new e.MutationObserver(() => {
				this.refresh(), this.host.requestUpdate();
			});
			let t = {
				attributes: !0,
				attributeFilter: ["lang", "dir"]
			};
			this.observer.observe(this.host, t), this.observer.observe(this.host.ownerDocument.documentElement, t);
		}
		this.refresh();
	}
	hostDisconnected() {
		this.observer?.disconnect(), this.observer = void 0, this.requestedLocale = void 0, this.request++;
	}
	refresh = () => {
		let n = this.host.ownerDocument, r = n.documentElement, i = t(this.host.getAttribute("lang"), r.lang, n.defaultView?.navigator.languages), a = e(i, this.host.getAttribute("dir"), r.dir);
		if ((i !== this.currentLocale || a !== this.currentDirection) && (this.currentLocale = i, this.currentDirection = a, this.host.requestUpdate()), i !== this.requestedLocale) {
			this.requestedLocale = i;
			let e = ++this.request;
			this.messages.load(i).then(() => {
				e === this.request && this.host.isConnected && this.host.requestUpdate();
			}, () => {});
		}
	};
};
function a(e, t) {
	return r.register(e, t);
}
export { a as n, i as t };
