import { r as e } from "./warui-lit.mjs";
import { t } from "./warui-attributes.mjs";
import { o as n } from "./warui-variants.mjs";
import { t as r } from "./warui-apply-listeners.mjs";
import { t as i } from "./warui-emit-button-event.mjs";
import { t as a } from "./warui-get-button-base.mjs";
import { t as o } from "./warui-get-button-runtime.mjs";
import { t as s } from "./warui-set-base-styles.mjs";
import { c } from "./warui-button-layout.mjs";
import { t as l } from "./warui-apply-layout-fallback.mjs";
import { t as u } from "./warui-get-base-layout-value.mjs";
import { t as d } from "./warui-get-layout-value.mjs";
// packages/components/dist/components/button/features/overflow.js
var f = e`
  @layer war.components {
    :host [part='base'][data-overflow='wrap']:not([data-variant='link']) {
      block-size: auto;
    }

    [part='base'][data-overflow='ellipsis'] [part='label'] {
      min-inline-size: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    [part='base'][data-overflow='clip'] [part='label'] {
      min-inline-size: 0;
      overflow: hidden;
      text-overflow: clip;
      white-space: nowrap;
    }

    [part='base'][data-overflow='wrap'] [part='label'] {
      white-space: normal;
      overflow-wrap: anywhere;
      word-break: normal;
      line-height: max(1.2, var(--war-button-line-height, 1.35));
    }

    [part='base'][data-overflow='wrap'][data-max-lines='1'] [part='label'] {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    [part='base'][data-overflow='wrap'][data-clamped] [part='label'] {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: var(--_btn-max-lines, 2);
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }
`;
function p(e) {
	let t = e.renderRoot?.querySelector("[part=label]");
	if (!t) return;
	let n = o(e), r = a(e)?.dataset.overflow ?? "visible", s = r === "wrap" && e.maxLines !== void 0 && e.maxLines >= 1, c = r === "ellipsis" || r === "clip" || s ? t.scrollWidth > t.clientWidth + .5 || s && t.scrollHeight > t.clientHeight + .5 : !1, l = !1;
	c !== !!n.isLabelTruncated && (l = !0, n.isLabelTruncated = c, c || (n.tooltipOpen = n.tooltipDismissed = !1), e.onOverflowChange?.(c), i(e, "button-overflow-change", { truncated: c }));
	let u = !1;
	if (r === "wrap" && !s) {
		let n = Number.parseFloat(e.ownerDocument.defaultView?.getComputedStyle(t).lineHeight ?? "");
		u = n > 0 && t.getBoundingClientRect().height > n * 1.5;
	}
	u !== !!n.isMultiline && (l = !0, n.isMultiline = u), l && e.requestUpdate();
}
function m(e) {
	let r = a(e), i = u(e, d(e, "overflow"), "visible", (e) => n(e, c, void 0)), l = e.maxLines ?? e.labelLines, f = i === "wrap" && l !== void 0 && Number.isFinite(l) && l > 1 ? String(Math.round(l)) : void 0;
	t(r, "data-overflow", i), t(r, "data-max-lines", e.maxLines === void 0 ? void 0 : String(e.maxLines)), t(r, "data-clamped", f !== void 0), t(r, "data-multiline", !!o(e).isMultiline), s(e, "overflow", { "--_btn-max-lines": f });
}
function h(e) {
	let t, n = () => p(e);
	return {
		hostConnected() {
			typeof ResizeObserver < "u" && (t = new ResizeObserver(n), t.observe(e)), e.ownerDocument.fonts?.ready?.then(() => {
				e.isConnected && n();
			});
		},
		hostDisconnected() {
			t?.disconnect(), t = void 0;
		},
		willUpdate(t) {
			l(e, t, "overflow", c, "visible");
		},
		updated() {
			m(e), r(e.renderRoot?.querySelector("[part=label] slot:not([name])"), "overflow", { slotchange: () => queueMicrotask(n) }), n();
		}
	};
}
export { h as createController, p as measureLabelOverflow, f as styles };
