import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { t as r } from "./warui-if-defined.mjs";
import { n as i } from "./warui-features.mjs";
import { n as a, t as o } from "./warui-has-slotted-child.mjs";
// packages/components/dist/components/button/features/icon.js
var s = e`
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

    [part='icon'] {
      flex: none;
      pointer-events: none;
      inline-size: var(--war-button-icon-size, 1em);
      block-size: var(--war-button-icon-size, 1em);
    }
    [part='base'][data-dir='rtl'] [data-icon-mirror] {
      transform: scaleX(-1);
    }
  }
`;
function c(e) {
	return !!(e.avatarName !== void 0 || e.avatarSrc || e.imageSrc || e.iconSprite);
}
function l(e, t) {
	let n = e.iconPosition === "end";
	return t === "end" ? e.iconEnd ?? (n ? e.icon : void 0) : i(e, "iconStates")?.getStateIcon(e) ?? e.iconStart ?? e.startIcon ?? (n ? void 0 : e.icon);
}
function u(e, s) {
	if (s === "start" && (c(e) || o(e, "start"))) return n;
	let u = l(e, s), d = i(e, "iconLoader"), f = !!(u && d?.isIconPending(e, u));
	u && d?.loadIcon(e, u);
	let p = a(f ? void 0 : u, s === "start" && e.intentIcon && !f, e.resolvedIntent);
	if (!u || p === n && !f) return p;
	let m = e.iconDecorative;
	return t`<span
    part="icon"
    data-icon=${u}
    ?data-icon-pending=${f}
    ?data-icon-mirror=${e.iconMirror}
    role=${r(m ? void 0 : "img")}
    aria-label=${r(m ? void 0 : e.iconLabel)}
    aria-hidden=${r(m ? "true" : void 0)}
    >${p}</span
  >`;
}
function d() {
	return {};
}
export { d as createController, l as getIconName, c as hasStartMedia, u as render, s as styles };
