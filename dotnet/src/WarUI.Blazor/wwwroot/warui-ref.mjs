import { t as e } from "./warui-lit-html.mjs";
import { t } from "./warui-async-directive.mjs";
import { t as n } from "./warui-directive.mjs";
// ../button-shell/node_modules/.pnpm/lit-html@3.3.3/node_modules/lit-html/directives/ref.js
var r = /* @__PURE__ */ new WeakMap(), i = n(class extends t {
	render(t) {
		return e;
	}
	update(t, [n]) {
		let r = n !== this.G;
		return r && this.rt(void 0), (r || this.lt !== this.ct) && (this.G = n, this.ht = t.options?.host, this.rt(this.ct = t.element)), e;
	}
	rt(e) {
		if (this.G !== void 0) {
			if (this.isConnected || (e = void 0), typeof this.G == "function") {
				let t = this.ht ?? globalThis, n = r.get(t);
				n === void 0 && (n = /* @__PURE__ */ new WeakMap(), r.set(t, n)), n.get(this.G) !== void 0 && this.G.call(this.ht, void 0), n.set(this.G, e), e !== void 0 && this.G.call(this.ht, e);
			} else this.G.value = e;
		}
	}
	get lt() {
		return typeof this.G == "function" ? r.get(this.ht ?? globalThis)?.get(this.G) : this.G?.value;
	}
	disconnected() {
		this.lt === this.ct && this.rt(void 0);
	}
	reconnected() {
		this.rt(this.ct);
	}
});
export { i as t };
