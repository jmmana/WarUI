import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { t as r } from "./warui-attributes.mjs";
import { a as i, n as a } from "./warui-features.mjs";
import { t as o } from "./warui-get-button-live-region.mjs";
import { t as s } from "./warui-get-button-base.mjs";
import { t as c } from "./warui-get-button-runtime.mjs";
import { t as l } from "./warui-is-button-busy.mjs";
import { t as u } from "./warui-is-label-hidden.mjs";
import { t as d } from "./warui-set-base-styles.mjs";
import { n as f, t as p } from "./warui-get-button-string.mjs";
import { emitStateChange as m } from "./warui-state.mjs";
// packages/components/dist/components/button/features/loading.js
var h = e`
  @layer war.components {
    [part='base'][aria-busy='true'] {
      cursor: progress;
    }

    [part='spinner'] {
      flex-shrink: 0;
      border: var(--war-border-width) solid currentColor;
      border-inline-end-style: dotted;
      border-radius: var(--war-radius-lg);
      animation: spin var(--war-duration-slow) linear infinite;
    }

    [part='base'][data-locked] {
      box-sizing: border-box;
    }

    [part='base'][data-locked] [part='label'] {
      min-inline-size: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    @keyframes spin {
      to {
        transform: rotate(1turn);
      }
    }

    [part='base'][data-spinner-placement='end'] [part='spinner'] {
      order: 1;
    }

    [part='base'][data-spinner-placement='center'] [part='spinner'] {
      position: absolute;
      inset-inline-start: calc(50% - 0.5em);
    }

    [part='base'][data-spinner-placement='center'][data-spinner-visible]
      > :not([part='spinner']) {
      opacity: 0;
    }

    [part='base'][data-spinner-placement='replace'][data-spinner-visible]
      [part='start'] {
      display: none;
    }

    @media (prefers-reduced-motion: reduce) {
      [part='spinner'] {
        animation: none;
      }
    }
  }
`, g = /* @__PURE__ */ new WeakMap(), _ = /* @__PURE__ */ new WeakMap();
function v(e) {
	return c(e).spinnerShown ? t`<span part="spinner" aria-hidden="true"></span>` : n;
}
function y(e) {
	clearTimeout(g.get(e)), g.delete(e);
}
function b(e) {
	y(e);
	let t = c(e), n = () => {
		t.spinnerShown = !0, _.set(e, Date.now());
		let n = o(e.ownerDocument, "polite");
		n.lang = f(e) ?? "", n.textContent = e.loadingText || p(e, "loading") || "", e.requestUpdate();
	}, r = () => {
		t.spinnerShown = !1, e.requestUpdate();
	};
	if (l(e)) {
		if (t.spinnerShown) return;
		e.spinnerDelay > 0 ? g.set(e, setTimeout(n, e.spinnerDelay)) : n();
		return;
	}
	if (!t.spinnerShown) return;
	let i = e.spinnerMinDuration - (Date.now() - (_.get(e) ?? 0));
	i > 0 ? g.set(e, setTimeout(r, i)) : r();
}
function x(e) {
	let t = c(e);
	if (!l(e) || !e.preserveWidth) t.lockedWidth = void 0;
	else if (t.lockedWidth === void 0 && e.hasUpdated) {
		let n = s(e)?.getBoundingClientRect().width;
		n && (t.lockedWidth = n);
	}
}
function S(e) {
	return i(e, "state"), {
		willUpdate(t) {
			t.has("loading") && (t.get("loading") !== void 0 || e.loading) && (m(e, e.loading ? "loading" : "idle", "prop") ? e.loading && a(e, "feedback")?.closeFeedback(e) : e.loading = !!t.get("loading")), (t.has("loading") || t.has("isPending")) && b(e), (t.has("loading") || t.has("isPending") || t.has("preserveWidth")) && x(e);
		},
		updated() {
			let t = s(e), n = c(e), i = n.lockedWidth;
			r(t, "data-loading", l(e)), r(t, "data-spinner-visible", n.spinnerShown), r(t, "data-spinner-placement", e.spinnerPlacement ?? "start"), r(t, "data-locked", i !== void 0), d(e, "loading", { "inline-size": i === void 0 ? void 0 : `${i}px` }), r(t?.querySelector("[part=label]"), "data-hidden", u(e));
		},
		hostDisconnected() {
			y(e);
		}
	};
}
export { y as closeSpinnerTimer, S as createController, v as render, h as styles, b as syncSpinner, x as updateLockedWidth };
