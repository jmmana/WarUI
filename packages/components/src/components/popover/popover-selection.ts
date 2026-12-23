/** Opens a popover next to the text selected in its parent (`anchor="selection"`). */
import type { PopoverHost } from './popover-host.js';

/** Follows the page selection; `store` receives what undoes it. */
export function setSelectionTrigger(
  host: PopoverHost,
  store: (() => void)[],
): void {
  const doc = host.ownerDocument;
  let timer: ReturnType<typeof setTimeout> | undefined;
  host.listen(store, doc, 'selectionchange', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const selection = doc.getSelection();
      const scope = host.parentElement;
      if (
        selection &&
        !selection.isCollapsed &&
        scope?.contains(selection.anchorNode)
      ) {
        host.selectionRect = selection.getRangeAt(0).getBoundingClientRect();
        if (host.open) void host.reposition();
        else void host.show('selection');
      } else if (host.open && !host.containsNode(doc.activeElement)) {
        void host.hide('blur');
      }
    }, 100);
  });
  store.push(() => clearTimeout(timer));
}
