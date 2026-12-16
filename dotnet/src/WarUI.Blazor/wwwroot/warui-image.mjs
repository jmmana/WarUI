import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { i as r } from "./warui-features.mjs";
import { t as i } from "./warui-get-explicit-name.mjs";
import { t as a } from "./warui-get-raw-label-text.mjs";
// packages/components/dist/components/button/features/image.js
var o = e`
  @layer war.components {
    [part='image'] {
      flex: none;
      pointer-events: none;
      inline-size: var(--war-button-icon-size, 1em);
      block-size: var(--war-button-icon-size, 1em);
      max-inline-size: 100%;
      max-block-size: 100%;
      object-fit: contain;
    }
  }
`;
function s(e) {
	if (!e.imageSrc || e.avatarName !== void 0 || e.avatarSrc) return n;
	let r = i(e) || a(e);
	return t`<img
    part="image"
    src=${e.imageSrc}
    alt=${r ? "" : e.imageAlt ?? ""}
    draggable="false"
  />`;
}
function c(e) {
	return r(e, "label"), {};
}
export { c as createController, s as render, o as styles };
