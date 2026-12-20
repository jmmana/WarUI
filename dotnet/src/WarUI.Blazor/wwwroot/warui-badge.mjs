import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { a as r } from "./warui-features.mjs";
import { n as i } from "./warui-button-intl.mjs";
import { t as a } from "./warui-get-canonical-locale.mjs";
import { t as o } from "./warui-get-explicit-name.mjs";
import { t as s } from "./warui-get-button-string.mjs";
// packages/components/dist/functions/intl/get-button-number-format.js
function c(e, t = {}) {
	let n = `${e ?? ""}|${JSON.stringify(t)}`, r = i.get(n);
	return r || (r = new Intl.NumberFormat(e || void 0, t), i.set(n, r)), r;
}
// packages/components/dist/functions/misc/format-button-badge.js
function l(e, t, n, r, i) {
	let a = (e, t) => c(r, {
		...t,
		...i ? { numberingSystem: i } : {}
	}).format(e), o = a(e);
	return t !== void 0 && Number.isFinite(t) && e > t ? {
		visible: `${a(t)}+`,
		exact: o
	} : {
		visible: n ? a(e, { notation: "compact" }) : o,
		exact: o
	};
}
// packages/components/dist/components/button/features/badge.js
var u = e`
  @layer war.components {
    [part='badge'] {
      flex: none;
      pointer-events: none;
      min-inline-size: 1.5em;
      padding-inline: 0.375em;
      font-size: var(--war-font-size-xs);
      line-height: 1.5;
      border: 1px solid currentcolor;
      border-radius: 999px;
      font-variant-numeric: tabular-nums;
    }
    [part='badge'][data-placement='corner'] {
      position: absolute;
      inset-block-start: -0.5em;
      inset-inline-end: -0.5em;
      background: var(--war-color-surface);
      color: var(--war-color-on-surface);
      z-index: 1;
    }
    :host([theme='high-contrast']) [part='badge'] {
      background: Canvas;
      color: CanvasText;
      border-color: CanvasText;
    }
    @media (forced-colors: active) {
      [part='badge'] {
        border-color: CanvasText;
      }
    }
  }
`;
function d(e) {
	let { badge: t } = e;
	if (t === void 0 || !Number.isFinite(t) || t === 0 && e.hideWhenZero) return;
	let { visible: n, exact: r } = l(t, e.badgeMax, e.badgeFormat === "compact", a(e.locale), e.numberingSystem), i = s(e, "badgeCount", { count: t }, !0);
	return {
		visible: n,
		spoken: e.badgeLabel?.replace("{count}", r) ?? i ?? r
	};
}
function f(e) {
	let r = d(e);
	return r ? t`<span
      part="badge"
      aria-hidden="true"
      data-placement=${e.badgePlacement ?? "inline"}
      >${r.visible}</span
    >${o(e) ? n : t`<span class="sr-only">${r.spoken}</span>`}` : n;
}
function p(e) {
	return r(e, "label"), {};
}
export { p as createController, d as getBadgeText, f as render, u as styles };
