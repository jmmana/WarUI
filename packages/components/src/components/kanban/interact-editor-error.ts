/** An editor whose change was refused stays open and says why. */
import type { KanbanHost } from './kanban-host.js';
import { getBoardUi, type EditingState } from './board-state.js';
import { getDataText } from './data-text.js';
import { setAnnouncement } from './interact-session.js';

const ERROR_ID = 'war-kanban-editor-error';

/** The editor with the refused text and the reason it was refused. */
export type RefusedEditing = EditingState & {
  readonly refused?: string;
};

/** Opens the editor again with what was typed, the reason shown and focus. */
export async function openRefusedEditor(
  host: KanbanHost,
  editing: EditingState,
  value: string,
  reason: string,
): Promise<void> {
  const ui = getBoardUi(host);
  ui.editing = { ...editing, refused: value } as RefusedEditing;
  host.requestUpdate();
  await host.updateComplete;
  const input =
    host.renderRoot.querySelector<HTMLInputElement>('[data-editor]');
  if (!input) return;
  input.value = value;
  setEditorError(input, reason);
  input.focus();
  input.select();
  setAnnouncement(host, getDataText(host, 'kanbanChangeRefused', { reason }));
}

/** Shows the reason under an editor, linked to it; none removes it. */
export function setEditorError(input: HTMLInputElement, reason?: string): void {
  const root = input.getRootNode() as ShadowRoot;
  root.getElementById(ERROR_ID)?.remove();
  input.removeAttribute('aria-invalid');
  input.removeAttribute('aria-describedby');
  if (reason === undefined) return;
  const error = input.ownerDocument.createElement('span');
  error.id = ERROR_ID;
  error.textContent = reason;
  error.style.cssText = 'display:block; color:var(--war-color-danger, #b3261e)';
  input.after(error);
  input.setAttribute('aria-invalid', 'true');
  input.setAttribute('aria-describedby', ERROR_ID);
}
