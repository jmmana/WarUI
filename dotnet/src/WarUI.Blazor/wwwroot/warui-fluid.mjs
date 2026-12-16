import { r as e } from "./warui-lit.mjs";
import { t } from "./warui-attributes.mjs";
import { t as n } from "./warui-get-button-base.mjs";
// packages/components/dist/components/button/features/fluid.js
var r = e`
  @layer war.components {
    :host([fluid]:not([data-shape='circle'])),
    :host([data-fluid]:not([data-shape='circle'])) {
      flex: 1 1 0;
      min-inline-size: var(--war-button-min-width, 0px);
      max-inline-size: var(--war-button-max-width, 100%);
      justify-self: stretch;
      align-self: stretch;
    }

    :host([fluid]:not([data-shape='circle'])) [part='base'],
    :host([data-fluid]:not([data-shape='circle'])) [part='base'] {
      inline-size: 100%;
      block-size: 100%;
      min-inline-size: var(--war-button-min-width, 0px);
    }
  }
`;
function i(e) {
	return { updated() {
		t(e, "data-fluid", e.fluid && n(e)?.dataset.shape !== "circle");
	} };
}
export { i as createController, r as styles };
