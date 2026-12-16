import { r as e } from "./warui-lit.mjs";
import { t } from "./warui-get-button-runtime.mjs";
import { t as n } from "./warui-is-soft-disabled.mjs";
import { t as r } from "./warui-apply-base-listeners.mjs";
// packages/components/dist/functions/popup/handle-tooltip-open.js
function i(e) {
	let r = t(e);
	(e.truncateTooltip && r.isLabelTruncated || n(e) && e.disabledReason) && !r.tooltipDismissed && (r.tooltipOpen = !0, e.requestUpdate());
}
// packages/components/dist/functions/popup/handle-tooltip-close.js
function a(e) {
	let n = t(e);
	n.tooltipOpen = !1, n.tooltipDismissed = !1, e.requestUpdate();
}
// packages/components/dist/functions/popup/handle-tooltip-keydown.js
function o(e, n) {
	let r = t(e);
	n.key === "Escape" && r.tooltipOpen && (r.tooltipOpen = !1, r.tooltipDismissed = !0, n.stopPropagation(), e.requestUpdate());
}
// packages/components/dist/functions/popup/apply-tooltip-listeners.js
function s(e) {
	let t = () => i(e), n = () => a(e);
	r(e, "tooltip", {
		mouseenter: t,
		mouseleave: n,
		focusin: t,
		focusout: n,
		keydown: (t) => o(e, t)
	});
}
// packages/components/dist/components/button/button-tooltip.js
var c = e`
  @layer war.components {
    /* Truncation tooltip */
    [part='tooltip'] {
      position: absolute;
      inset-block-end: calc(100% + var(--war-space-xs));
      inset-inline-start: 50%;
      transform: translateX(-50%);
      z-index: var(--war-z-tooltip, 300);
      max-inline-size: min(20rem, 80vw);
      padding-block: var(--war-space-2xs);
      padding-inline: var(--war-space-sm);
      border-radius: var(--war-radius-sm);
      background-color: var(--war-color-on-surface);
      color: var(--war-color-surface);
      font-size: var(--war-font-size-xs);
      font-weight: var(--war-font-weight-normal);
      line-height: var(--war-line-height-normal);
      white-space: normal;
      pointer-events: none;
      box-shadow: var(--war-elevation-sm);
    }

    [part='tooltip'][hidden] {
      display: none;
    }
  }
`;
export { s as n, c as t };
