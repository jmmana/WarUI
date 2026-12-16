import { t as e } from "./warui-is-button-busy.mjs";
import { t } from "./warui-is-hard-disabled.mjs";
import { t as n } from "./warui-get-raw-label-text.mjs";
// packages/components/dist/components/button/features/render-content.js
function r(r) {
	return r.renderContent?.({
		label: r.label.trim() || n(r),
		pressed: r.pressed,
		loading: e(r),
		disabled: t(r),
		badge: r.badge
	});
}
export { r as render };
