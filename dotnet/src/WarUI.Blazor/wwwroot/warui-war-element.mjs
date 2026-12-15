import { r as e, t } from "./warui-lit.mjs";
import { a as n, c as r, l as i, n as a, o, r as s, t as c } from "./warui-features.mjs";
// packages/components/dist/base/war-element.js
var l = class extends t {
	static styles = e`
    :host {
      box-sizing: border-box;
      color: var(--war-color-on-surface);
      font-family: var(--war-font-family);
      line-height: var(--war-line-height-normal);
    }
    *,
    *::before,
    *::after {
      box-sizing: inherit;
    }

    :host(:focus-visible),
    :focus-visible {
      outline: var(--war-focus-ring-width, var(--war-focus-width)) solid
        var(--war-focus-ring-color, var(--war-color-focus-ring));
      outline-offset: var(--war-focus-ring-offset, 2px);
    }
  `;
	static features;
	disposables = /* @__PURE__ */ new Set();
	requestUpdate(...e) {
		super.requestUpdate(...e), this.constructor.features && (e[0] === void 0 ? o(this) : n(this, e[0], e[1]));
	}
	performUpdate() {
		if (!this.constructor.features) return super.performUpdate();
		s(this), super.performUpdate(), s(this);
	}
	getUpdateComplete() {
		let e = super.getUpdateComplete();
		return this.constructor.features ? (s(this), a(this) || !this.hasUpdated ? this.featuresSettled(e) : e) : e;
	}
	async featuresSettled(e) {
		let t = await e;
		s(this);
		for (let e; e = a(this);) await e, t = await super.getUpdateComplete();
		return t;
	}
	feature(e) {
		return c(this, e);
	}
	renderFeature(e, ...t) {
		return r(this, e, t);
	}
	connectedCallback() {
		super.connectedCallback(), this.constructor.features && i(this, !0);
	}
	get direction() {
		return this.ownerDocument.defaultView?.getComputedStyle?.(this).direction === "rtl" ? "rtl" : "ltr";
	}
	emit(e, t, n = {}) {
		return this.dispatchEvent(new CustomEvent(`war-${e}`, {
			detail: t,
			bubbles: !0,
			composed: !0,
			cancelable: n.cancelable ?? !1
		}));
	}
	disconnectedCallback() {
		super.disconnectedCallback(), i(this, !1);
		let e = [...this.disposables];
		this.disposables.clear();
		let t = [];
		for (let n of e) try {
			n();
		} catch (e) {
			t.push(e);
		}
		if (t.length) throw AggregateError(t, "WarUI cleanup failed");
	}
};
export { l as t };
