import { n as e } from "./warui-panels.mjs";
// packages/components/dist/components/password-input/features/meter.js
function t(t) {
	return e(t.view(), t.value ? t.score : 0, !!t.value, t.meterStyle);
}
export { t as render };
