import { r as e } from "./warui-lit.mjs";
import { t } from "./warui-attributes.mjs";
import { o as n } from "./warui-variants.mjs";
import { t as r } from "./warui-get-button-base.mjs";
import { i } from "./warui-button-layout.mjs";
import { t as a } from "./warui-apply-layout-fallback.mjs";
import { t as o } from "./warui-get-base-layout-value.mjs";
import { t as s } from "./warui-get-layout-value.mjs";
// packages/components/dist/components/button/features/density.js
var c = e`
  @layer war.components {
    [part='base'][data-density='compact'] {
      --_btn-density-height-delta: -0.25rem;
      --_btn-density-gap-delta: -0.125rem;
      --war-button-density-scale: 0.88;
      padding-block: var(--war-button-padding-block, 0.0625rem);
    }

    [part='base'][data-density='spacious'] {
      --_btn-density-height-delta: 0.375rem;
      --_btn-density-gap-delta: 0.125rem;
      --war-button-density-scale: 1.15;
      padding-block: var(--war-button-padding-block, var(--war-space-xs));
    }
  }
`;
function l(e) {
	return {
		willUpdate(t) {
			a(e, t, "density", i, "comfortable", !0);
		},
		updated() {
			t(r(e), "data-density", o(e, s(e, "density"), "comfortable", (e) => n(e, i, void 0)));
		}
	};
}
export { l as createController, c as styles };
