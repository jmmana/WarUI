import "./warui-lit.mjs";
import { Dn as e, On as t } from "./warui-window.mjs";
// packages/components/dist/controllers/locale-controller.js
var n = class {
	host;
	loadTexts;
	observer;
	request = 0;
	requestedLocale;
	currentLocale = "en";
	currentDirection = "ltr";
	constructor(e, t = () => Promise.resolve()) {
		this.host = e, this.loadTexts = t, e.addController(this);
	}
	get locale() {
		return this.currentLocale;
	}
	get direction() {
		return this.currentDirection;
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
			this.loadTexts(i).then(() => {
				e === this.request && this.host.isConnected && this.host.requestUpdate();
			}, () => {});
		}
	};
};
export { n as t };
