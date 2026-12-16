import { r as e } from "./warui-lit.mjs";
import { t } from "./warui-attributes.mjs";
import { i as n } from "./warui-features.mjs";
import { t as r } from "./warui-get-button-base.mjs";
import { t as i } from "./warui-is-hard-disabled.mjs";
// packages/components/dist/components/button/features/disabled.js
var a = e`
  @layer war.components {
    @media (forced-colors: active) {
      [part='base'][data-state='disabled'] {
        color: GrayText;
        border-color: GrayText;
      }

      [part='base'][data-state='soft-disabled'] {
        color: GrayText;
        border-style: dashed;
      }
    }
  }
`;
function o(e) {
	return n(e, "state"), { updated() {
		let n = r(e);
		n?.localName === "button" && t(n, "disabled", i(e));
	} };
}
export { o as createController, a as styles };
