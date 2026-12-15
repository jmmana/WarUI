import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/masked-input/features/remaining.js
function n(n) {
	let r = n.remainingMessages;
	if (!r) return t;
	let i = n.segments().filter((e) => e.state !== "filled").length, a = r[new Intl.PluralRules(n.i18n.locale).select(i)] ?? r.other ?? "";
	return e`<div class="extra" part="remaining">
    ${n.pseudo(a.replace("{count}", String(i)))}
  </div>`;
}
export { n as render };
