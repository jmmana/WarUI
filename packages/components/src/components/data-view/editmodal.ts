/** What makes the popup editor modal: focus goes in, stays in and goes back. */
import { deepActive, tabbables } from '../bottom-sheet/sheet-focus.js';

/** The element with the focus, through shadow roots; nothing when it is the page. */
export function getReturnFocus(doc: Document): HTMLElement | undefined {
  const active = deepActive({ ownerDocument: doc } as never) as HTMLElement | null;
  return active && active !== doc.body ? active : undefined;
}

/** Puts the focus in the popup when nothing in it took it. */
export function focusPopup(panel: HTMLElement): void {
  if (panel.matches(':focus-within')) return;
  (tabbables({ surface: panel } as never)[0] ?? panel).focus();
}

/** Turns Tab and Shift+Tab around inside the popup. */
export function handlePopupTab(panel: HTMLElement, event: KeyboardEvent): void {
  const all = tabbables({ surface: panel } as never);
  const at = all.indexOf(deepActive({ ownerDocument: panel.ownerDocument } as never) as HTMLElement);
  const next = at < 0 ? (event.shiftKey ? -1 : 0) : at + (event.shiftKey ? -1 : 1);
  event.preventDefault();
  (all.at(next % all.length) ?? panel).focus();
}
