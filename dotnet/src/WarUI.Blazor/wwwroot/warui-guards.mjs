import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { t as r } from "./warui-alert-dialog-i18n.mjs";
// packages/components/dist/components/alert-dialog/features/guards.js
var i = (e) => e, a = e`
  .entry,
  .check,
  fieldset {
    margin: 0 0 var(--_gap);
  }
  fieldset {
    padding: 0.5rem;
    border: 1px solid var(--war-color-border);
  }
  .entry {
    display: grid;
    gap: 0.25rem;
  }
  .check {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-block-size: 2.75rem;
  }
  .field {
    box-sizing: border-box;
    inline-size: 100%;
    min-block-size: 2.75rem;
    padding-inline: 0.5rem;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    font: inherit;
  }
`;
function o(e, a) {
	let o = i(e);
	return e.checklist.length ? t`<fieldset class="checklist">
    <legend>
      ${r(o.language, o.getResult("api").selected.length, a.item, a.items)}
    </legend>
    ${e.checklist.map((e) => t`<label class="check"
          ><input
            type="checkbox"
            .checked=${!o.excluded.has(e)}
            @change=${(t) => {
		t.target.checked ? o.excluded.delete(e) : o.excluded.add(e), o.requestUpdate();
	}}
          /><bdi>${e}</bdi></label
        >`)}
  </fieldset>` : n;
}
function s(e, r) {
	let a = i(e);
	if (!e.confirmText) return n;
	let [o, s] = r.type.split("{text}");
	return t`<label class="entry"
    ><span
      >${o}<bdi><strong>${e.confirmText}</strong></bdi
      >${s}</span
    ><input
      class="field"
      data-guard="text"
      autocomplete="off"
      spellcheck="false"
      .value=${a.typed}
      @paste=${(t) => {
		e.preventPaste && t.preventDefault();
	}}
      @drop=${(t) => {
		e.preventPaste && t.preventDefault();
	}}
      @input=${(e) => {
		a.typed = e.target.value, a.requestUpdate();
	}}
  /></label>`;
}
function c(e) {
	return e.promptLabel ? t`<label class="entry"
    ><span>${e.promptLabel}</span
    ><input
      class="field"
      data-guard="prompt"
      type=${e.promptType === "text" ? "text" : "password"}
      inputmode=${e.promptType === "pin" ? "numeric" : "text"}
      autocomplete=${e.promptType === "password" ? "current-password" : e.promptType === "pin" ? "one-time-code" : "off"}
      .value=${e.value}
      @input=${(t) => {
		let n = t.target;
		e.promptType === "pin" && (n.value = n.value.replace(/\D/g, "")), e.value = n.value;
	}}
  /></label>` : n;
}
function l(e) {
	let r = i(e);
	return t`${e.requireCheckbox ? t`<label class="check"
          ><input
            type="checkbox"
            data-guard="ack"
            .checked=${r.isTicked}
            @change=${(e) => {
		r.isTicked = e.target.checked, r.requestUpdate();
	}}
          />${e.requireCheckbox}</label
        >` : n}
    ${e.rememberLabel ? t`<label class="check"
            ><input
              type="checkbox"
              data-guard="remember"
              .checked=${r.isRemember}
              @change=${(e) => {
		r.isRemember = e.target.checked;
	}}
            />${e.rememberLabel}</label
          >` : n}`;
}
function u(e, n) {
	return t`
    ${o(e, n)} ${s(e, n)}
    ${c(e)} ${l(e)}
  `;
}
export { u as render, a as styles };
