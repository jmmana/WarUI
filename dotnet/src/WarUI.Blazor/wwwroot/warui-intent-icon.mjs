import { r as e } from "./warui-lit.mjs";
import { t } from "./warui-lit-html.mjs";
import { n } from "./warui-features.mjs";
import { n as r, t as i } from "./warui-has-slotted-child.mjs";
import { t as a } from "./warui-apply-listeners.mjs";
// packages/components/dist/components/button/features/intent-icon.js
var o = e`
  @layer war.components {
    [part='intent-icon'] {
      inline-size: var(
        --war-button-icon-size,
        var(--_btn-size-icon-size, 1.125rem)
      );
      block-size: var(
        --war-button-icon-size,
        var(--_btn-size-icon-size, 1.125rem)
      );
      font-size: var(
        --war-button-icon-size,
        var(--_btn-size-icon-size, 1.125rem)
      );
      line-height: 1;
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
  }
`;
function s(e) {
	return !e.intentIcon || n(e, "icon") || i(e, "start") || e.avatarName !== void 0 || e.avatarSrc || e.imageSrc || e.iconSprite ? t : r(void 0, !0, e.resolvedIntent);
}
function c(e) {
	return { updated() {
		let t = e.renderRoot.querySelector("slot[name=start]");
		t && a(t, "intent-icon", { slotchange: () => e.requestUpdate() });
	} };
}
export { c as createController, s as render, o as styles };
