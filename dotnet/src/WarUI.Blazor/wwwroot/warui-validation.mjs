import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { r, t as i } from "./warui-text-box-validation.mjs";
// packages/components/dist/components/text-box/features/validation.js
var a = e`
  .note[data-severity='warning'] {
    color: var(--war-textbox-warning-color, var(--war-color-warning, Mark));
  }
  .note[data-severity='success'] {
    color: var(
      --war-textbox-success-color,
      var(--war-color-success, CanvasText)
    );
  }
  .note[data-severity='info'] {
    color: var(--war-textbox-info-color, var(--war-color-on-surface-muted));
  }
  :host([data-validation-state='warning']) .field {
    border-color: var(
      --war-textbox-warning-border-color,
      var(--war-color-warning, Mark)
    );
  }
  :host([data-validation-state='success']) .field {
    border-color: var(
      --war-textbox-valid-border-color,
      var(--war-color-success, GrayText)
    );
  }
`, o = /* @__PURE__ */ new WeakMap();
function s(e) {
	let t = o.get(e);
	if (!t) {
		let n = e;
		t = new i(() => {
			n.sync(), n.requestUpdate();
		}), o.set(e, t);
	}
	return t;
}
function c(e, t) {
	return (e.form ?? e.getRootNode()).querySelector(`[name="${t}"]`)?.value ?? "";
}
function l(e) {
	return r(e.rules ?? [], e.text, (t) => c(e, t));
}
function u(e) {
	return o.get(e)?.error ?? "";
}
function d(e) {
	return o.get(e)?.pending ?? !1;
}
function f(e, t) {
	s(e).update(e.text, e.asyncValidator, e.testMode ? 0 : e.asyncDebounce, t);
}
function p(e) {
	o.get(e)?.cancel();
}
function m(e) {
	return t`${l(e).filter((e) => e.severity !== "error").map((e) => t`<div
          class="note"
          part=${`message message-${e.severity}`}
          data-severity=${e.severity}
          role="status"
        >
          ${e.message}
        </div>`)}${d(e) ? t`<div class="note" part="pending" role="status">Checking…</div>` : n}`;
}
export { p as cancel, u as error, l as messages, d as pending, m as render, a as styles, f as update };
