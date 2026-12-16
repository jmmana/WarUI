import { r as e } from "./warui-lit.mjs";
import { t } from "./warui-attributes.mjs";
import { t as n } from "./warui-emit-dev-warning.mjs";
import { t as r } from "./warui-get-button-base.mjs";
import { r as i } from "./warui-resolve-breakpoint-series.mjs";
import { t as a } from "./warui-get-base-layout-value.mjs";
import { t as o } from "./warui-get-layout-value.mjs";
// packages/components/dist/components/button/features/full-width.js
var s = e`
  @layer war.components {
    :host([full-width]),
    :host([block]),
    :host([data-full-width]) {
      display: block;
      inline-size: 100%;
      max-inline-size: var(--war-button-max-width, 100%);
    }

    :host([full-width]) [part='base'],
    :host([block]) [part='base'],
    :host([data-full-width]) [part='base'] {
      inline-size: 100%;
    }
  }
`;
function c(e) {
	let t = o(e, "fullWidth"), s = a(e, t, !1, (e) => typeof e == "boolean" ? e : void 0);
	return r(e)?.dataset.shape === "circle" ? (s && !i(t) && n(e, {
		code: "circle-with-full-width",
		prop: "fullWidth",
		value: "true",
		suggestion: "pill",
		message: "fullWidth is ignored when shape=\"circle\"."
	}, "circle-fw"), !1) : s;
}
function l(e) {
	return { updated() {
		let n = c(e);
		t(r(e), "data-full-width", n), t(e, "data-full-width", n);
	} };
}
export { l as createController, c as isFullWidth, s as styles };
