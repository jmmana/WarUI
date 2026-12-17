// ../gemini-lote3/packages/core/dist/i18n/digits.js
var e = [
	1632,
	1776,
	1984,
	2406,
	2534,
	2662,
	2790,
	2918,
	3046,
	3174,
	3302,
	3430,
	3664,
	3792,
	3872,
	4160,
	6112,
	6160,
	65296
];
function t(t) {
	return t.replace(/\p{Nd}/gu, (t) => {
		let n = t.codePointAt(0) ?? 0;
		for (let t of e) if (n >= t && n < t + 10) return String(n - t);
		return t;
	});
}
export { t };
