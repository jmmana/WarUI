import { r as e, t } from "./warui-lit.mjs";
import { t as n } from "./warui-feature-hooks.mjs";
// packages/components/dist/base/war-element.js
var r = class extends t {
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
		if (super.requestUpdate(...e), !this.constructor.features) return;
		let t = n.run;
		e[0] === void 0 ? t.noteUnloadedFeatures(this) : t.noteFeature(this, e[0], e[1]);
	}
	performUpdate() {
		if (!this.constructor.features) return super.performUpdate();
		let e = n.run;
		e.flushFeatures(this), super.performUpdate(), e.flushFeatures(this);
	}
	getUpdateComplete() {
		let e = super.getUpdateComplete();
		if (!this.constructor.features) return e;
		let t = n.run;
		return t.flushFeatures(this), t.featuresLoading(this) || !this.hasUpdated ? this.featuresSettled(e) : e;
	}
	async featuresSettled(e) {
		let t = n.run, r = await e;
		t.flushFeatures(this);
		for (let e; e = t.featuresLoading(this);) await e, r = await super.getUpdateComplete();
		return r;
	}
	feature(e) {
		return n.run.featureModule(this, e);
	}
	renderFeature(e, ...t) {
		return n.run.renderFeature(this, e, t);
	}
	connectedCallback() {
		super.connectedCallback(), this.constructor.features && n.run.trackFeatureHost(this, !0);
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
		super.disconnectedCallback(), n.run?.trackFeatureHost(this, !1);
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
export { r as t };
