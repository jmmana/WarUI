import { r as e } from "./warui-lit.mjs";
import { t } from "./warui-attributes.mjs";
import { n } from "./warui-dev-warn.mjs";
import { n as r } from "./warui-features.mjs";
import { a as i } from "./warui-variants.mjs";
import { i as a } from "./warui-button-options.mjs";
import { t as o } from "./warui-emit-button-event.mjs";
import { t as s } from "./warui-emit-dev-warning.mjs";
import { t as c } from "./warui-get-button-base.mjs";
import { t as l } from "./warui-apply-enum-fallback.mjs";
import { t as u } from "./warui-is-button-development.mjs";
import { t as d } from "./warui-set-base-styles.mjs";
import { i as f, n as p, r as m, t as h } from "./warui-button-gradient-contrast.mjs";
import { t as g } from "./warui-get-registered-intent.mjs";
import { o as _ } from "./warui-button-colors-base.mjs";
// packages/components/dist/components/button/features/color.js
var v = e`
  @layer war.components {
    [part='base'][data-custom-intent] {
      --_btn-color: var(--_custom-base, var(--war-color-neutral));
      --_btn-on: var(--_custom-on, var(--war-color-on-neutral));
      --_btn-soft-bg: var(--_custom-soft-bg, var(--war-color-neutral-container));
      --_btn-soft-fg: var(
        --_custom-soft-fg,
        var(--war-color-on-neutral-container)
      );
      --_btn-custom-border: var(--_custom-border, var(--_btn-color));
    }
  }
`;
function y(e, t, n, r, i) {
	i["--_custom-base"] = t.base, i["--_custom-on"] = t.onBase, i["--_custom-soft-bg"] = t.softBg, i["--_custom-soft-fg"] = t.softFg, i["--_custom-border"] = t.border, i["--_custom-grad-from"] = t.gradientFrom, i["--_custom-grad-to"] = t.gradientTo, t.contrastWarning && n !== "gradient" && e.warn(t.contrastWarning, r);
}
function b(e, t, n, r) {
	let i = h(t[0], t[1], {
		dark: e.dark,
		inverse: n.inverse,
		labelColor: e.labelColor,
		contrastMode: n.contrastMode,
		intent: n.intent
	});
	i && (r["--_custom-grad-fg"] = i.labelHex, i.warning && e.warn(i.warning, n.contrastMode));
}
function x(e, t, n, r) {
	let i = !1;
	r["--war-button-gradient-angle"] = `${e.gradientAngle}deg`;
	let a = _(e.gradientFrom) ? e.gradientFrom.trim() : void 0, o = _(e.gradientTo) ? e.gradientTo.trim() : void 0;
	a && (r["--war-button-gradient-from"] = a), o && (r["--war-button-gradient-to"] = o);
	let s = a ?? n?.gradientFrom, c = o ?? n?.gradientTo;
	return s && c ? (i = s.toLowerCase() === c.toLowerCase(), b(e, [s, c], t, r)) : a && !o && n && b(e, [a, n.gradientTo], t, r), i;
}
function S(e, t, n, r, i) {
	let a = g(t), o = t === "custom" ? e.customColor : a, s = !!(o && _(o)), c = e.contrastMode ?? "auto", l = s && o ? m(o, {
		dark: e.dark,
		inverse: r,
		labelColor: e.labelColor,
		contrastMode: c,
		variant: n,
		intent: t
	}) : void 0;
	return l && y(e, l, n, c, i), {
		isCustomIntent: s,
		isGradientFlat: n === "gradient" && x(e, {
			inverse: r,
			intent: t,
			contrastMode: c
		}, l, i)
	};
}
var C = /* @__PURE__ */ new WeakMap();
function w(e, t, r) {
	let i = `${t.variant}:${t.intent}:${t.foreground}:${t.background}:${t.ratio}:${r}`;
	if (i === C.get(e)) return;
	C.set(e, i);
	let a = u(e);
	(r !== "off" || a) && (n("war-button", `contrast ratio ${t.ratio}:1 is below ${t.required}:1 for ${t.tokens.join(", ")}.`, r === "off" || a), e.onContrastWarning?.(t), o(e, "button-contrast-warning", t));
}
function T(e, t) {
	for (let [n, r] of [["gradientFrom", "gradient-from"], ["gradientTo", "gradient-to"]]) {
		let i = e[n];
		t.has(n) && i && !_(i) && s(e, {
			code: `invalid-${r}`,
			prop: n,
			value: i,
			suggestion: "",
			message: `invalid ${r} color "${i}", falling back to the intent default.`
		});
	}
}
function E(e) {
	let n = {}, i = S({
		dark: r(e, "theme")?.isDarkTheme(e) ?? !!e.ownerDocument.defaultView?.matchMedia?.("(prefers-color-scheme: dark)")?.matches,
		customColor: e.customColor,
		labelColor: e.labelColor,
		contrastMode: e.contrastMode,
		gradientFrom: e.gradientFrom,
		gradientTo: e.gradientTo,
		gradientAngle: e.gradientAngle,
		warn: (t, n) => w(e, t, n)
	}, e.resolvedIntent, e.resolvedVariant, r(e, "inverse")?.isInverse(e) ?? !1, n), a = c(e);
	t(a, "data-custom-intent", i.isCustomIntent), t(a, "data-gradient-flat", i.isGradientFlat), d(e, "color", n);
}
function D(e) {
	return {
		willUpdate(t) {
			l(e, t, "contrastMode", a, "auto"), t.has("gradientAngle") && (e.gradientAngle = i(e.gradientAngle, -360, 360, 135)), T(e, t);
		},
		updated() {
			E(e);
		}
	};
}
export { h as computeGradientContrast, m as computeIntentPalette, D as createController, f as deriveIntentPalette, w as emitContrastWarning, p as evaluateGradientContrast, S as getColorMarks, v as styles };
