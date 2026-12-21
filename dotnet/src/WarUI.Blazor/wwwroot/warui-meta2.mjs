import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { n } from "./warui-result-page-text.mjs";
// packages/components/dist/components/result-page/features/meta.js
function r(e, t) {
	if (typeof t != "number") return n(t);
	try {
		return new Intl.NumberFormat(e.resolvedLocale).format(t);
	} catch {
		return String(t);
	}
}
function i(n, i) {
	return i.length ? e`<dl part="meta">
    ${i.map((t) => e`<dt dir="auto">${t.label}</dt>
          <dd dir="auto">${r(n, t.value)}</dd>`)}
  </dl>` : t;
}
export { r as formatMetaValue, i as render };
