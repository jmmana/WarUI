import { t as e } from "./warui-attributes.mjs";
import { t } from "./warui-inherited-direction.mjs";
import { t as n } from "./warui-emit-button-event.mjs";
import { t as r } from "./warui-get-button-base.mjs";
import { t as i } from "./warui-get-button-runtime.mjs";
import { t as a } from "./warui-create-ancestor-observer.mjs";
import { t as o } from "./warui-get-canonical-locale.mjs";
import { t as s } from "./warui-button-intl.mjs";
// packages/components/dist/functions/intl/get-locale-direction.js
function c(e) {
	let t = new Intl.Locale(e).maximize().script ?? "";
	return s.has(t) ? "rtl" : "ltr";
}
// packages/components/dist/functions/intl/get-first-strong-direction.js
function l(e) {
	let t = /\p{L}/u.exec(e)?.[0];
	return t && /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Thaana}\p{Script=Syriac}\p{Script=Nko}\p{Script=Adlam}]/u.test(t) ? "rtl" : "ltr";
}
// packages/components/dist/components/button/features/dir.js
function u(e) {
	let n = e.getAttribute("dir")?.trim().toLowerCase(), r = o(e.locale);
	return n === "rtl" || n === "ltr" ? n : n === "auto" ? l(e.label.trim() || e.textContent?.trim() || "") : e.autoDirFromLocale && r ? c(r) : t(e) ?? "ltr";
}
function d(e) {
	let t = i(e), r = u(e);
	r !== (t.resolvedDir ?? "ltr") && (t.resolvedDir = r, e.hasUpdated && n(e, "direction-change", { dir: r }));
}
function f(t) {
	let n;
	return {
		hostConnected() {
			n = a(t, ["dir"], () => {
				let e = i(t);
				u(t) !== (e.resolvedDir ?? "ltr") && t.requestUpdate();
			});
		},
		hostDisconnected() {
			n?.();
		},
		willUpdate() {
			d(t);
		},
		updated() {
			let n = r(t), a = i(t).resolvedDir ?? "ltr";
			e(n, "data-dir", a), e(n, "dir", t.getAttribute("dir") || t.autoDirFromLocale && o(t.locale) ? a : void 0);
		}
	};
}
export { f as createController, u as resolveDirection, d as syncDirection };
