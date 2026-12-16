import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
// packages/components/dist/functions/misc/render-button-svg-sprite.js
function r(e) {
	return t`<svg part="icon" aria-hidden="true" focusable="false">
    <use href=${e}></use>
  </svg>`;
}
// packages/components/dist/components/button/features/icon-sprite.js
var i = e`
  @layer war.components {
    svg[part='icon'] {
      flex: none;
      pointer-events: none;
      inline-size: var(--war-button-icon-size, 1em);
      block-size: var(--war-button-icon-size, 1em);
    }
  }
`;
function a(e) {
	return e.iconSprite && e.avatarName === void 0 && !e.avatarSrc && !e.imageSrc ? r(e.iconSprite) : n;
}
export { a as render, i as styles };
