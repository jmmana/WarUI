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
function r(t) {
	let { rows: n, fields: r, message: i } = t, a = (e, r) => t.change(n.map((t, n) => n === e ? {
		...t,
		...r
	} : t)), o = (e) => e.currentTarget.value;
	return e`<fieldset class="builder" part="builder">
    <legend>${i("searchBoxBuilder")}</legend>
    ${n.map((s, c) => e`<div class="meta">
          <select
            aria-label=${i("searchBoxBuilderField")}
            @change=${(e) => a(c, { field: o(e) })}
          >
            ${["", ...r].map((t) => e`<option value=${t} ?selected=${t === s.field}>
                  ${t || i("searchBoxBuilderAny")}
                </option>`)}
          </select>
          <select
            aria-label=${i("searchBoxBuilderOperator")}
            @change=${(e) => a(c, { operator: o(e) })}
          >
            <option value="is" ?selected=${s.operator === "is"}>
              ${i("searchBoxBuilderIs")}
            </option>
            <option value="is-not" ?selected=${s.operator === "is-not"}>
              ${i("searchBoxBuilderIsNot")}
            </option>
          </select>
          <input
            class="builder-value"
            aria-label=${i("searchBoxBuilderValue")}
            .value=${s.value}
            @input=${(e) => a(c, { value: o(e) })}
          />
          <button
            type="button"
            aria-label=${i("searchBoxBuilderRemove")}
            @click=${() => t.change(n.filter((e, t) => t !== c))}
          >
            ×
          </button>
        </div>`)}
    <button
      type="button"
      class="builder-add"
      @click=${() => t.change([...n, {
		field: "",
		operator: "is",
		value: ""
	}])}
    >
      ${i("searchBoxBuilderAdd")}
    </button>
    <output>${t.query}</output>
  </fieldset>`;
}
export { t as conditionsToQuery, n as queryToConditions, r as renderBuilder };
