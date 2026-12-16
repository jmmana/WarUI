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
function o(e, i, o = []) {
	let s = r(e);
	return i === "actions" ? [...e.actions.length ? e.actions : o].sort((e, t) => Number(!!e.primary) - Number(!!t.primary)).map((n) => t`<button
          type="button"
          class=${n.primary ? "primary" : ""}
          data-action=${n.id}
          ?disabled=${n.disabled || e.pending || s.expired}
          @click=${() => a(e, n)}
        >
          ${n.label}
        </button>`) : t`${e.pending ? t`<div class="state" role="status">
          ${s.text("bottomSheetPending")}
        </div>` : n}${e.error ? t`<div class="state" role="alert">
          <span>${e.error}</span>
          <button
            type="button"
            @click=${() => s.emit("retry", { reason: "retry" })}
          >
            ${s.text("bottomSheetRetry")}
          </button>
        </div>` : n}${s.confirming ? t`<div class="state" role="alertdialog" aria-label="confirm">
          <span>${s.text("bottomSheetDiscard")}</span>
          <button
            type="button"
            data-discard
            @click=${() => {
		let t = s.confirming;
		s.confirming = null, e.dirty = !1, s.request(!1, t, "user");
	}}
          >
            ${s.text("bottomSheetDiscardConfirm")}
          </button>
          <button
            type="button"
            data-keep
            @click=${() => {
		s.confirming = null, s.requestUpdate();
	}}
          >
            ${s.text("bottomSheetDiscardKeep")}
          </button>
        </div>` : n}`;
}
export { o as render, i as styles };
