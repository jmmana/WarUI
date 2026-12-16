import { r as e } from "./warui-lit.mjs";
import { t } from "./warui-attributes.mjs";
import { i as n } from "./warui-features.mjs";
import { i as r } from "./warui-variants.mjs";
import { t as i } from "./warui-get-registered-intent.mjs";
import { t as a } from "./warui-get-closest-option.mjs";
import { n as o, o as s, t as c } from "./warui-button-colors-base.mjs";
import { t as l } from "./warui-emit-dev-warning.mjs";
import { t as u } from "./warui-get-button-base.mjs";
import { t as d } from "./warui-apply-enum-fallback.mjs";
import { t as f } from "./warui-button-tone-styles.mjs";
// packages/components/dist/components/button/features/intent.js
var p = e`
  @layer war.components {
    ${f}
    [part='base'][data-intent='secondary'] {
      --_btn-color: var(--war-color-secondary);
      --_btn-on: var(--war-color-on-secondary);
      --_btn-soft-bg: var(
        --war-color-secondary-container,
        color-mix(
          in srgb,
          var(--war-color-secondary) 14%,
          var(--war-color-surface)
        )
      );
      --_btn-soft-fg: var(
        --war-color-on-secondary-container,
        var(--war-color-secondary)
      );
    }

    [part='base'][data-intent='neutral'] {
      --_btn-color: var(--war-color-neutral);
      --_btn-on: var(--war-color-on-neutral);
      --_btn-soft-bg: var(--war-color-neutral-container);
      --_btn-soft-fg: var(--war-color-on-neutral-container);
    }

    [part='base'][data-intent='success'] {
      --_btn-color: var(--war-color-success);
      --_btn-on: var(--war-color-on-success);
      --_btn-soft-bg: var(--war-color-success-container);
      --_btn-soft-fg: var(--war-color-on-success-container);
    }

    [part='base'][data-intent='warning'] {
      --_btn-color: var(--war-color-warning);
      --_btn-on: var(--war-color-on-warning);
      --_btn-soft-bg: var(--war-color-warning-container);
      --_btn-soft-fg: var(--war-color-on-warning-container);
    }

    [part='base'][data-intent='danger'] {
      --_btn-color: var(--war-color-danger);
      --_btn-on: var(--war-color-on-danger);
      --_btn-soft-bg: var(--war-color-danger-container);
      --_btn-soft-fg: var(--war-color-on-danger-container);
    }

    [part='base'][data-intent='info'] {
      --_btn-color: var(--war-color-info);
      --_btn-on: var(--war-color-on-info);
      --_btn-soft-bg: var(--war-color-info-container);
      --_btn-soft-fg: var(--war-color-on-info-container);
    }
  }
`;
function m(e) {
	return c.includes(e);
}
function h(e) {
	let { intent: t, tone: n, variant: r } = e;
	return t === void 0 ? n !== void 0 && m(n) ? n : r === "secondary" || r === "danger" ? r : "primary" : m(t) || i(t) !== void 0 ? t : t === "custom" ? s(e.customColor) ? "custom" : "neutral" : "primary";
}
function g(e) {
	let f = () => e.requestUpdate();
	return {
		hostConnected() {
			o.addEventListener("change", f);
		},
		hostDisconnected() {
			o.removeEventListener("change", f);
		},
		willUpdate(t) {
			d(e, t, "tone", r, void 0);
			let n = e.intent;
			if (t.has("intent") && n !== void 0 && !m(n) && n !== "custom" && i(n) === void 0) {
				let t = a(n, c) ?? "primary";
				l(e, {
					code: "invalid-intent",
					prop: "intent",
					value: n,
					suggestion: t,
					message: `unknown intent "${n}", falling back to "primary". Did you mean "${t}"?`
				});
			}
			(t.has("intent") || t.has("customColor")) && n === "custom" && !s(e.customColor) && l(e, {
				code: "missing-custom-color",
				prop: "customColor",
				value: String(e.customColor ?? ""),
				suggestion: "neutral",
				message: "intent=\"custom\" requires a valid custom-color; falling back to \"neutral\"."
			});
		},
		updated() {
			let r = h(e);
			t(u(e), "data-intent", r), (r === "custom" || i(r) !== void 0) && n(e, "color");
		}
	};
}
export { g as createController, m as isBuiltinIntent, h as resolveIntent, p as styles };
