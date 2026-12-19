import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
// packages/components/dist/components/bottom-sheet/features/actions.js
var r = (e) => e, i = e`
  footer button,
  .state button {
    min-block-size: 44px;
    padding-inline: 1rem;
    border: 1px solid var(--war-color-border-subtle, currentColor);
    border-radius: 0.5rem;
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  footer button.primary {
    background: var(--war-sheet-accent, var(--war-color-on-surface));
    color: var(--war-color-surface);
    font-weight: 600;
  }
  footer button:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .state {
    flex: none;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
  }
`;
function a(e, t) {
	let n = r(e);
	t.disabled || e.pending || n.expired || (t.form && e.ownerDocument.getElementById(t.form)?.requestSubmit(), n.emit("action", { id: t.id }));
}
function o(e, r) {
	return r.confirming ? t`<div class="state" role="alertdialog" aria-label="confirm">
          <span>${r.getText("bottomSheetDiscard")}</span>
          <button
            type="button"
            data-discard
            @click=${() => {
		let t = r.confirming;
		r.confirming = null, e.dirty = !1, r.handleValue(!1, t, "user");
	}}
          >
            ${r.getText("bottomSheetDiscardConfirm")}
          </button>
          <button
            type="button"
            data-keep
            @click=${() => {
		r.confirming = null, r.requestUpdate();
	}}
          >
            ${r.getText("bottomSheetDiscardKeep")}
          </button>
        </div>` : n;
}
function s(e, r) {
	return t`${e.pending ? t`<div class="state" role="status">
          ${r.getText("bottomSheetPending")}
        </div>` : n}${e.error ? t`<div class="state" role="alert">
          <span>${e.error}</span>
          <button
            type="button"
            @click=${() => r.emit("retry", { reason: "retry" })}
          >
            ${r.getText("bottomSheetRetry")}
          </button>
        </div>` : n}${o(e, r)}`;
}
function c(e, n, i = []) {
	let o = r(e);
	return n === "actions" ? [...e.actions.length ? e.actions : i].sort((e, t) => Number(!!e.primary) - Number(!!t.primary)).map((n) => t`<button
          type="button"
          class=${n.primary ? "primary" : ""}
          data-action=${n.id}
          ?disabled=${n.disabled || e.pending || o.expired}
          @click=${() => a(e, n)}
        >
          ${n.label}
        </button>`) : s(e, o);
}
export { c as render, i as styles };
