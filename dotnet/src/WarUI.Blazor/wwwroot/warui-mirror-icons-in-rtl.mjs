import { r as e } from "./warui-lit.mjs";
import { t } from "./warui-attributes.mjs";
import { t as n } from "./warui-get-button-base.mjs";
// packages/components/dist/components/button/features/mirror-icons-in-rtl.js
var r = e`
  @layer war.components {
    :host(:dir(rtl))
      [part='base'][data-mirror-rtl]
      [part='intent-icon'][data-directional],
    [part='base'][data-dir='rtl'][data-mirror-rtl]
      [part='intent-icon'][data-directional],
    :host(:dir(rtl))
      [part='base'][data-mirror-rtl]
      [part='start']
      ::slotted([data-directional]),
    [part='base'][data-dir='rtl'][data-mirror-rtl]
      [part='start']
      ::slotted([data-directional]),
    :host(:dir(rtl))
      [part='base'][data-mirror-rtl]
      [part='end']
      ::slotted([data-directional]),
    [part='base'][data-dir='rtl'][data-mirror-rtl]
      [part='end']
      ::slotted([data-directional]) {
      transform: scaleX(-1);
    }
  }
`;
function i(e) {
	return { updated() {
		t(n(e), "data-mirror-rtl", e.mirrorIconsInRtl);
	} };
}
export { i as createController, r as styles };
