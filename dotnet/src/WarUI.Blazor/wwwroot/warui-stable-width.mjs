import { r as e } from "./warui-lit.mjs";
import { a as t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-attributes.mjs";
import { i as r, n as i } from "./warui-features.mjs";
import { t as a } from "./warui-get-button-base.mjs";
import { t as o } from "./warui-set-base-styles.mjs";
// packages/components/dist/components/button/features/stable-width.js
var s = e`
  @layer war.components {
    [part='label'][data-stable-candidates] {
      display: inline-grid;
      align-items: center;
    }

    [part='label'][data-stable-candidates] [part='label-slot'] {
      grid-area: 1 / 1;
      min-inline-size: 0;
      overflow: inherit;
      text-overflow: inherit;
      white-space: inherit;
    }

    [part='label-candidate'] {
      grid-area: 1 / 1;
      visibility: hidden;
      block-size: 0;
      overflow: hidden;
      white-space: nowrap;
      pointer-events: none;
    }
  }
`, c = /* @__PURE__ */ new WeakMap();
function l(e) {
	return i(e, "fullWidth")?.isFullWidth(e) ?? !1;
}
function u(e) {
	return Array.isArray(e.stableWidth) && !l(e) ? e.stableWidth.filter((e) => typeof e == "string") : [];
}
function d(e, n) {
	let r = u(e);
	return r.length ? t`<span part="label-slot">${n}</span>${r.map((e) => t`<span part="label-candidate" aria-hidden="true">${e}</span>`)}` : n;
}
function f(e) {
	c.delete(e), e.requestUpdate();
}
function p(e) {
	return r(e, "label"), {
		hostConnected() {
			e.ownerDocument.fonts?.ready?.then(() => {
				e.isConnected && f(e);
			});
		},
		willUpdate(t) {
			for (let n of [
				"size",
				"density",
				"shape",
				"iconSize",
				"stableWidth"
			]) t.has(n) && c.delete(e);
		},
		updated() {
			let t = a(e), r = l(e);
			if ((e.stableWidth === !0 || e.stableWidth === "lock") && !r && !(e.block || e.fullWidth === !0) && !c.has(e) && t) {
				let n = t.getBoundingClientRect().width;
				n > 0 && c.set(e, n);
			}
			let i = r ? void 0 : c.get(e);
			o(e, "stableWidth", { "min-inline-size": i ? `${i}px` : void 0 }), n(t?.querySelector("[part=label]"), "data-stable-candidates", u(e).length > 0);
		}
	};
}
export { p as createController, u as getCandidates, l as isFullWidthButton, d as renderCandidates, s as styles, f as updateStableWidth };
