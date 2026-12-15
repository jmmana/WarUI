import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
// packages/components/dist/components/text-box/features/autofill.js
var r = e`
  input:-webkit-autofill {
    animation: war-autofill-start 1ms;
    box-shadow: 0 0 0 100vmax var(--war-textbox-autofill-bg, Field) inset;
  }
  input:not(:-webkit-autofill) {
    animation: war-autofill-end 1ms;
  }
  @keyframes war-autofill-start {
    from {
      opacity: 1;
    }
  }
  @keyframes war-autofill-end {
    from {
      opacity: 1;
    }
  }
  :host([data-autofilled]) .field {
    background: var(--war-textbox-autofill-bg, Field);
    border-inline-start-width: 4px;
  }
`;
function i(e, t) {
	if (!e.detectAutofill) return;
	let n = e, r = t.animationName === "war-autofill-start";
	if (!r && t.animationName !== "war-autofill-end" || (n.autofilled = r, e.toggleAttribute("data-autofilled", r), !r)) return;
	let i = e.inputElement;
	i && i.value !== n.text && n.edit(i), n.showErrors = !0, n.emit("autofill", { value: n.text });
}
function a(e) {
	return e.autofilled && e.announceAutofill ? t`<span class="hidden" role="status"
        >${e.label} filled automatically</span
      >` : n;
}
export { a as render, i as start, r as styles };
