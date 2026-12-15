import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/transfer-list/features/history.js
function n(n, r) {
	return r ? e`<div class="history" part="history" role="group">
    <button
      class="history-undo"
      part="history-button history-undo"
      type="button"
      ?disabled=${!r.canUndo || r.disabled}
      aria-label=${r.undoLabel}
      @click=${() => r.undo()}
    >
      ${r.undoLabel}
    </button>
    <button
      class="history-redo"
      part="history-button history-redo"
      type="button"
      ?disabled=${!r.canRedo || r.disabled}
      aria-label=${r.redoLabel}
      @click=${() => r.redo()}
    >
      ${r.redoLabel}
    </button>
  </div>` : t;
}
export { n as render };
