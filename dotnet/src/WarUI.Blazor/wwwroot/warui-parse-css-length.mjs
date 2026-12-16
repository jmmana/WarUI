import { h as e } from "./warui-button-layout.mjs";
// packages/components/dist/functions/layout/parse-css-length.js
function t(t) {
	if (typeof t == "number") return Number.isFinite(t) ? t < 0 ? { isNegative: !0 } : {
		value: `${t}px`,
		isNegative: !1
	} : { isNegative: !1 };
	if (typeof t == "string") {
		let n = t.trim();
		if (!n) return { isNegative: !1 };
		if (/^-\s*\d/.test(n)) return { isNegative: !0 };
		if (/^\d+(?:\.\d+)?$/.test(n)) return {
			value: `${n}px`,
			isNegative: !1
		};
		if (e.test(n)) return {
			value: n,
			isNegative: !1
		};
	}
	return { isNegative: !1 };
}
export { t };
