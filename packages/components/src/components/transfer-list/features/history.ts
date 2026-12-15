/** History: the undo and redo buttons shown when `history` is on. */
import { html, nothing } from 'lit';

export interface HistoryView {
  canUndo: boolean;
  canRedo: boolean;
  disabled: boolean;
  undoLabel: string;
  redoLabel: string;
  undo(): void;
  redo(): void;
}

export function render(_host: unknown, v: HistoryView): unknown {
  if (!v) return nothing;
  return html`<div class="history" part="history" role="group">
    <button
      class="history-undo"
      part="history-button history-undo"
      type="button"
      ?disabled=${!v.canUndo || v.disabled}
      aria-label=${v.undoLabel}
      @click=${() => v.undo()}
    >
      ${v.undoLabel}
    </button>
    <button
      class="history-redo"
      part="history-button history-redo"
      type="button"
      ?disabled=${!v.canRedo || v.disabled}
      aria-label=${v.redoLabel}
      @click=${() => v.redo()}
    >
      ${v.redoLabel}
    </button>
  </div>`;
}
