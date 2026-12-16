import { t as e } from "./warui-resolve-button-string.mjs";
import { t } from "./warui-get-canonical-locale.mjs";
import { t as n } from "./warui-get-context-locale.mjs";
// packages/components/dist/functions/intl/resolve-host-locale.js
function r(e) {
	return t(e.locale) ?? n(e);
}
// packages/components/dist/functions/intl/get-button-string.js
function i(t, n, i, a) {
	return e({
		key: n,
		params: i,
		noDefault: a,
		locale: r(t),
		labels: t.labels,
		provider: t.i18nProvider,
		host: t
	});
}
export { r as n, i as t };
