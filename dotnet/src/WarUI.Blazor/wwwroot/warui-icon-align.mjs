import { r as e } from "./warui-lit.mjs";
import { t } from "./warui-attributes.mjs";
import { t as n } from "./warui-get-button-base.mjs";
import { t as r } from "./warui-apply-enum-fallback.mjs";
import { s as i } from "./warui-button-layout.mjs";
// packages/components/dist/components/button/features/icon-align.js
var a = e`
  @layer war.components {
    [part='base'][data-icon-align='top'] {
      align-items: flex-start;
    }
  }
`;
function o(e) {
	return {
		willUpdate(t) {
			r(e, t, "iconAlign", i, "center");
		},
		updated() {
			t(n(e), "data-icon-align", e.iconAlign === "center" ? void 0 : e.iconAlign);
		}
	};
}
export { o as createController, a as styles };
