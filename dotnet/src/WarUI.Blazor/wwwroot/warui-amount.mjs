import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-pin-input-i18n.mjs";
// packages/components/dist/components/pin-input/features/amount.js
function r(r) {
	if (r.amount === void 0 || !Number.isFinite(r.amount)) return t;
	let i = r.currency ? {
		style: "currency",
		currency: r.currency
	} : r.unit ? {
		style: "unit",
		unit: r.unit
	} : {};
	return e`<bdi part="amount"
    >${n(r.amount, r.localize.locale, i)}</bdi
  >`;
}
export { r as render };
