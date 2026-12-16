// packages/components/dist/functions/intl/get-canonical-locale.js
function e(e) {
	if (e) try {
		return Intl.getCanonicalLocales(e)[0];
	} catch {
		return;
	}
}
export { e as t };
