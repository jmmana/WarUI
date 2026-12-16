import { t as e } from "./warui-attributes.mjs";
import { n as t } from "./warui-dev-warn.mjs";
import { t as n } from "./warui-emit-button-event.mjs";
import { t as r } from "./warui-get-button-base.mjs";
import { t as i } from "./warui-get-canonical-locale.mjs";
import { t as a } from "./warui-get-context-locale.mjs";
// packages/components/dist/components/button/features/locale.js
function o(e) {
	return i(e.locale) ?? a(e);
}
function s(s) {
	let c;
	return { updated(l) {
		if (l.has("locale")) {
			let { locale: e } = s;
			e && !i(e) && c !== e && (c = e, t("war-button", `Invalid locale "${e}".`, !0)), l.get("locale") !== e && n(s, "locale-change", { locale: o(s) });
		}
		let u = i(s.locale);
		e(r(s), "lang", u === a(s) ? void 0 : u);
	} };
}
export { s as createController, o as resolveLocale };
