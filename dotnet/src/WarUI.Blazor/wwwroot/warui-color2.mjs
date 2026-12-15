import { l as e, n as t, s as n, t as r } from "./warui-contrast.mjs";
// packages/components/dist/components/button/features/color.js
function i(i, a, o, s, c) {
	let l = n(a), u = a === "custom" ? i.customColor : l, d = !!(u && e(u)), f = i.contrastMode ?? "auto", p = d && u ? r(u, {
		dark: i.dark,
		inverse: s,
		labelColor: i.labelColor,
		contrastMode: f,
		variant: o,
		intent: a
	}) : void 0;
	p && (c["--_custom-base"] = p.base, c["--_custom-on"] = p.onBase, c["--_custom-soft-bg"] = p.softBg, c["--_custom-soft-fg"] = p.softFg, c["--_custom-border"] = p.border, c["--_custom-grad-from"] = p.gradientFrom, c["--_custom-grad-to"] = p.gradientTo, p.contrastWarning && o !== "gradient" && i.warn(p.contrastWarning, f));
	let m = !1;
	if (o === "gradient") {
		c["--war-button-gradient-angle"] = `${i.gradientAngle}deg`;
		let n = e(i.gradientFrom) ? i.gradientFrom.trim() : void 0, r = e(i.gradientTo) ? i.gradientTo.trim() : void 0;
		n && (c["--war-button-gradient-from"] = n), r && (c["--war-button-gradient-to"] = r);
		let o = n ?? p?.gradientFrom, l = r ?? p?.gradientTo;
		if (o && l) {
			m = o.toLowerCase() === l.toLowerCase();
			let e = t(o, l, {
				dark: i.dark,
				inverse: s,
				labelColor: i.labelColor,
				contrastMode: f,
				intent: a
			});
			e && (c["--_custom-grad-fg"] = e.labelHex, e.warning && i.warn(e.warning, f));
		} else if (n && !r && p) {
			let e = t(n, p.gradientTo, {
				dark: i.dark,
				inverse: s,
				labelColor: i.labelColor,
				contrastMode: f,
				intent: a
			});
			e && (c["--_custom-grad-fg"] = e.labelHex, e.warning && i.warn(e.warning, f));
		}
	}
	return {
		isCustomIntent: d,
		isGradientFlat: m
	};
}
export { i as derive };
