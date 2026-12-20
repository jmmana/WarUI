import { r as e } from "./warui-lit.mjs";
import { a as t } from "./warui-features.mjs";
import { t as n } from "./warui-emit-button-event.mjs";
import { a as r } from "./warui-button-icons.mjs";
import { t as i } from "./warui-has-button-icon.mjs";
// packages/components/dist/components/button/features/icon-loader.js
var a = e`
  @layer war.components {
    [part='icon'][data-icon-pending] {
      inline-size: var(
        --war-button-icon-size,
        var(--_btn-size-icon-size, 1.125rem)
      );
      block-size: var(
        --war-button-icon-size,
        var(--_btn-size-icon-size, 1.125rem)
      );
      display: inline-block;
      flex-shrink: 0;
    }
  }
`, o = /* @__PURE__ */ new WeakMap();
function s(e, t) {
	return !!e.iconLoader && !i(t);
}
function c(e, t) {
	if (!s(e, t)) return;
	let i = o.get(e);
	i || o.set(e, i = /* @__PURE__ */ new Set()), i.has(t) || (i.add(t), setTimeout(() => {
		e.iconLoader?.(t).then((n) => {
			r({ [t]: n }), e.requestUpdate();
		}, (r) => n(e, "icon-error", {
			name: t,
			error: r
		}));
	}, 0));
}
function l(e) {
	return t(e, "icon"), {};
}
export { l as createController, s as isIconPending, c as loadIcon, a as styles };
