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
function a(n) {
	return n.discarding ? e`<span part="discard" role="alert">
        ${n.text("discard")}
        <button
          type="button"
          @click=${() => {
		n.discarding = !1, n.requestUpdate();
	}}
        >
          ${n.text("keep")}
        </button>
        <button
          type="button"
          data-variant="danger"
          @click=${() => n.finishDismiss("close-button", "")}
        >
          ${n.text("discardConfirm")}
        </button>
      </span>` : t;
}
function o(r) {
	let i = n(r);
	return e`${a(i)}${r.dangerLevel === "type" ? e`<label part="confirm-text"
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
export { r as confirmDismiss, o as render, i as runConfirm };
