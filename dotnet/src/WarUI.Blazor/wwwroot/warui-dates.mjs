import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-live.mjs";
import { c as r, r as i, s as a } from "./warui-extras.mjs";
// packages/components/dist/components/search-box/features/dates.js
function o(o) {
	if (!o.dateParsing) return t;
	let s = o.dateRange, c = o.localize.locale, l = (t) => e`<input
      type="date"
      aria-label=${o.msg(t === "from" ? "searchBoxDateFrom" : "searchBoxDateTo")}
      .value=${n(s?.[t] ?? "")}
      @change=${(e) => {
		let n = e.currentTarget.value;
		o.setRange({
			from: s?.from ?? n,
			to: s?.to ?? n,
			[t]: n
		});
	}}
    />`;
	return e`<div class="meta" part="dates">
    ${i.map((t) => e`<button
          type="button"
          class="preset"
          @click=${() => o.setRange(r(t, o.clock.now()))}
        >
          ${a(t, c)}
        </button>`)}
    ${l("from")} ${l("to")}
    ${s ? e`<output>${s.from} – ${s.to}</output>` : t}
  </div>`;
}
export { o as render };
