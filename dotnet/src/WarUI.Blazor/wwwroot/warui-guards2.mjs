import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/modal/features/guards.js
var n = (e) => e;
async function r(e, t, r) {
	await e.guard(t) && n(e).finishDismiss(t, r);
}
async function i(e, t) {
	let r = n(e);
	r.failure = void 0, e.busy = !0;
	let i = !1;
	try {
		let n = e.onConfirm(t, e);
		i = (n instanceof Promise ? await n : n) === !1;
	} catch (e) {
		r.fail(e), i = !0;
	}
	e.busy = !1, i || r.finishDismiss("action", t);
}
function a(r) {
	let i = n(r);
	return e`${i.discarding ? e`<span part="discard" role="alert">
          ${i.text("discard")}
          <button
            type="button"
            @click=${() => {
		i.discarding = !1, i.requestUpdate();
	}}
          >
            ${i.text("keep")}
          </button>
          <button
            type="button"
            data-variant="danger"
            @click=${() => i.finishDismiss("close-button", "")}
          >
            ${i.text("discardConfirm")}
          </button>
        </span>` : t}${r.dangerLevel === "type" ? e`<label part="confirm-text"
          >${i.text("typeToConfirm", { text: r.confirmText })}
          <input
            autocomplete="off"
            .value=${i.typed}
            @input=${(e) => {
		i.typed = e.target.value, i.requestUpdate();
	}}
        /></label>` : t}${r.dontShowAgain ? e`<label part="remember"
          ><input
            type="checkbox"
            .checked=${i.never}
            @change=${(e) => {
		i.never = e.target.checked;
	}}
          />
          ${i.text("dontShow")}</label
        >` : t}`;
}
export { r as confirmDismiss, a as render, i as runConfirm };
