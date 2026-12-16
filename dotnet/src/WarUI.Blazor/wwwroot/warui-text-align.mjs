import { r as e } from "./warui-lit.mjs";
import { t } from "./warui-attributes.mjs";
import { t as n } from "./warui-get-button-base.mjs";
import { t as r } from "./warui-apply-enum-fallback.mjs";
import { m as i } from "./warui-button-layout.mjs";
// packages/components/dist/components/button/features/text-align.js
var a = e`
  @layer war.components {
    [part='base'][data-text-align='start'] [part='label'] {
      text-align: start;
    }

    [part='base'][data-text-align='center'] [part='label'] {
      text-align: center;
    }

    [part='base'][data-text-align='end'] [part='label'] {
      text-align: end;
    }
  }
`;
function o(e) {
	return {
		willUpdate(t) {
			r(e, t, "textAlign", i, void 0);
		},
		updated() {
			t(n(e), "data-text-align", e.textAlign);
		}
	};
}
export { o as createController, a as styles };
