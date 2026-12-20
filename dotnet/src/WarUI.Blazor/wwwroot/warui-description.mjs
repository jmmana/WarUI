import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { t as r } from "./warui-attributes.mjs";
import { a as i } from "./warui-features.mjs";
import { t as a } from "./warui-get-button-base.mjs";
import { n as o, t as s } from "./warui-sync-described-by.mjs";
// packages/components/dist/components/button/features/description.js
var c = e`
  @layer war.components {
    [part='description'] {
      font-size: var(--war-font-size-xs);
      opacity: 0.85;
    }
    :host([description-placement='below']) [part='base'] {
      block-size: auto;
    }
  }
`;
function l(e) {
	return e.descriptionPlacement !== "below" || !e.description ? n : t`<span
    part="description"
    id=${`${o(e)}-desc`}
    data-describes=${e.describeDescription ? "2" : n}
    >${e.description}</span
  >`;
}
function u(e) {
	return i(e, "label"), { updated() {
		let t = a(e);
		r(t, "aria-description", t?.localName === "a" || e.descriptionPlacement ? void 0 : e.description?.trim()), s(e);
	} };
}
export { u as createController, l as render, c as styles };
