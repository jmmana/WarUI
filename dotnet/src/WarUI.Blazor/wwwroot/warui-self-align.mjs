import { r as e } from "./warui-lit.mjs";
import { t } from "./warui-attributes.mjs";
import { t as n } from "./warui-apply-enum-fallback.mjs";
import { u as r } from "./warui-button-layout.mjs";
// packages/components/dist/components/button/features/self-align.js
var i = e`
  @layer war.components {
    :host([data-self-align='stretch']:not([data-shape='circle'])) {
      place-self: stretch;
    }

    :host([data-self-align='start']:not([data-shape='circle'])) {
      place-self: start;
    }

    :host([data-self-align='center']:not([data-shape='circle'])) {
      place-self: center;
    }

    :host([data-self-align='end']:not([data-shape='circle'])) {
      place-self: end;
    }
  }
`;
function a(e) {
	return {
		willUpdate(t) {
			n(e, t, "selfAlign", r, void 0);
		},
		updated() {
			t(e, "data-self-align", e.selfAlign);
		}
	};
}
export { a as createController, i as styles };
