import { t as e, u as t } from "./warui-lit.mjs";
// packages/components/dist/base/war-element.js
var n = class extends e {
	static styles = t`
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
	disposables = /* @__PURE__ */ new Set();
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
		super.disconnectedCallback();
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
// packages/components/dist/base/registration.js
function r(e, t, n = {}) {
	let r = `${n.prefix ?? "war"}-${e}`, i = n.registry ?? globalThis.customElements;
	if (!i) return r;
	let a = i.get(r);
	if (a && a !== t) throw Error(`Custom element ${r} is already registered`);
	return a || i.define(r, t), r;
}
export { n, r as t };
