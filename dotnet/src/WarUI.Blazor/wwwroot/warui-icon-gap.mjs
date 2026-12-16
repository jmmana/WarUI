import { t as e } from "./warui-set-base-styles.mjs";
import { getPositiveLength as t } from "./warui-icon-size.mjs";
// packages/components/dist/components/button/features/icon-gap.js
function n(n) {
	return { updated() {
		e(n, "iconGap", { "--war-button-gap": t(n.iconGap) });
	} };
}
export { n as createController };
