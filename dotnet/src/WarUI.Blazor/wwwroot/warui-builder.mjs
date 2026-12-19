import "./warui-lit.mjs";
import { a as e } from "./warui-lit-html.mjs";
// packages/components/dist/components/search-box/builder.js
function t(e) {
	return e.filter((e) => e.value.trim()).map((e) => {
		let t = e.value.trim(), n = /\s/.test(t) ? `"${t}"` : t;
		return `${e.operator === "is-not" ? "-" : ""}${e.field ? `${e.field}:` : ""}${n}`;
	}).join(" ");
}
function n(e) {
	let t = [];
	for (let n of e.matchAll(/(-)?(?:([\p{L}_]+):)?(?:"([^"]*)"|(\S+))/gu)) t.push({
		field: n[2] ?? "",
		operator: n[1] ? "is-not" : "is",
		value: n[3] ?? n[4] ?? ""
	});
	return t;
}
function r(t, n, r, i, a, o, s) {
	return e`<div class="meta">
          <select
            aria-label=${i("searchBoxBuilderField")}
            @change=${(e) => a(n, { field: o(e) })}
          >
            ${["", ...r].map((n) => e`<option value=${n} ?selected=${n === t.field}>
                  ${n || i("searchBoxBuilderAny")}
                </option>`)}
          </select>
          <select
            aria-label=${i("searchBoxBuilderOperator")}
            @change=${(e) => a(n, { operator: o(e) })}
          >
            <option value="is" ?selected=${t.operator === "is"}>
              ${i("searchBoxBuilderIs")}
            </option>
            <option value="is-not" ?selected=${t.operator === "is-not"}>
              ${i("searchBoxBuilderIsNot")}
            </option>
          </select>
          <input
            class="builder-value"
            aria-label=${i("searchBoxBuilderValue")}
            .value=${t.value}
            @input=${(e) => a(n, { value: o(e) })}
          />
          <button
            type="button"
            aria-label=${i("searchBoxBuilderRemove")}
            @click=${() => s(n)}
          >
            ×
          </button>
        </div>`;
}
function i(t) {
	let { rows: n, fields: i, message: a } = t, o = (e, r) => t.change(n.map((t, n) => n === e ? {
		...t,
		...r
	} : t)), s = (e) => e.currentTarget.value;
	return e`<fieldset class="builder" part="builder">
    <legend>${a("searchBoxBuilder")}</legend>
    ${n.map((e, c) => r(e, c, i, a, o, s, (e) => t.change(n.filter((t, n) => n !== e))))}
    <button
      type="button"
      class="builder-add"
      @click=${() => t.change([...n, {
		field: "",
		operator: "is",
		value: ""
	}])}
    >
      ${a("searchBoxBuilderAdd")}
    </button>
    <output>${t.query}</output>
  </fieldset>`;
}
export { t as conditionsToQuery, n as queryToConditions, i as renderBuilder };
