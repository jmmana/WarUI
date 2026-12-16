import { r as e } from "./warui-lit.mjs";
import { t } from "./warui-attributes.mjs";
import { t as n } from "./warui-emit-dev-warning.mjs";
import { t as r } from "./warui-get-button-base.mjs";
import { t as i } from "./warui-set-base-styles.mjs";
import { t as a } from "./warui-parse-length-approx-px.mjs";
import { getPositiveLength as o } from "./warui-icon-size.mjs";
// packages/components/dist/components/button/features/min-width.js
var s = e`
  @layer war.components {
    :host [part='base'][data-min-width]:not([data-variant='link']) {
      min-inline-size: var(--war-button-min-width, 0px);
    }
  }
`;
function c(e) {
	return {
		willUpdate(t) {
			if (!t.has("minWidth") && !t.has("maxWidth")) return;
			let r = a(e.minWidth), i = a(e.maxWidth);
			r !== void 0 && i !== void 0 && r > i && n(e, {
				code: "min-exceeds-max",
				prop: "minWidth",
				value: String(e.minWidth),
				suggestion: String(e.maxWidth),
				message: `minWidth (${String(e.minWidth)}) exceeds maxWidth (${String(e.maxWidth)}); minWidth takes precedence.`
			}, `min-max:${r}:${i}`);
		},
		updated() {
			let n = o(e.minWidth);
			t(r(e), "data-min-width", !!n), i(e, "minWidth", {
				"--war-button-min-width": n,
				"--war-button-max-width": o(e.maxWidth)
			});
		}
	};
}
export { c as createController, s as styles };
