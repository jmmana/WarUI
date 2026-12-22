/** Places the suggestion list at the caret and tells assistive technology. */
import { getBridge } from './code-editor-shared.js';
import type { CodeEditorHost } from './code-editor-bridge.js';
import type { CompleteState } from './code-editor-complete-render.js';

/** Below the caret, or above it when there is no room. */
function applyPopupPosition(host: CodeEditorHost, popup: HTMLElement): void {
  const caret = getBridge(host).caretRect?.();
  const view = popup.ownerDocument.defaultView;
  if (!caret || !view) return;
  if (popup.isConnected && !popup.matches(':popover-open'))
    popup.showPopover?.();
  const width = popup.offsetWidth;
  const height = popup.offsetHeight;
  const below = caret.bottom + 2;
  const top =
    below + height > view.innerHeight && caret.top > height
      ? caret.top - height - 2
      : below;
  const left = Math.max(4, Math.min(caret.left, view.innerWidth - width - 4));
  popup.style.top = `${top}px`;
  popup.style.left = `${left}px`;
}

/** Keeps the list in place, the active option visible and announced. */
export function syncPopup(host: CodeEditorHost, state: CompleteState): void {
  const input = getBridge(host).input();
  if (!input) return;
  const popup = host.renderRoot.querySelector<HTMLElement>('.popup');
  const isOpen = !!popup && state.status === 'open';
  input.setAttribute('aria-autocomplete', 'list');
  if (isOpen) {
    input.setAttribute('aria-controls', 'completions');
    input.setAttribute('aria-activedescendant', `completion-${state.active}`);
  } else {
    input.removeAttribute('aria-controls');
    input.removeAttribute('aria-activedescendant');
  }
  if (!popup) return;
  applyPopupPosition(host, popup);
  popup
    .querySelector('[aria-selected="true"]')
    ?.scrollIntoView?.({ block: 'nearest' });
}
