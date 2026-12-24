/** The More menu in the top layer: where it opens and what dismisses it. */
import { placePopup } from '@warlockcode/warui-core/grid/click-popups';

/** Puts the open menu under its button, over any clipping or transform. */
export function setMenuPlace(root: ParentNode, isRtl: boolean): void {
  const menu = root.querySelector<HTMLElement>('.toolbar-menu');
  const more = root.querySelector<HTMLElement>('.more');
  if (!menu || !more) return;
  if (!menu.matches('[data-open]')) menu.showPopover?.();
  menu.toggleAttribute('data-open', true);
  const { left, top } = placePopup(
    more.getBoundingClientRect(),
    { width: menu.offsetWidth, height: menu.offsetHeight },
    { width: window.innerWidth, height: window.innerHeight },
    !isRtl,
  );
  menu.style.left = `${left}px`;
  menu.style.top = `${top}px`;
}

/**
 * Calls `dismiss` on a press outside the menu and its button, on a scroll
 * outside the menu and on a resize. Returns what stops listening.
 */
export function handleMenuDismiss(
  host: Element,
  dismiss: () => void,
): () => void {
  const listening = new AbortController();
  const options = { capture: true, signal: listening.signal };
  const check = (event: Event): void => {
    const isInside = event
      .composedPath()
      .some((part) =>
        (part as Element).matches?.('.toolbar-menu, .toolbar .more'),
      );
    if (!isInside) dismiss();
  };
  window.addEventListener('pointerdown', check, options);
  window.addEventListener('resize', dismiss, options);
  window.addEventListener('scroll', check, options);
  // A scroll inside a shadow tree does not reach the window.
  let root = host.getRootNode();
  while (root instanceof ShadowRoot) {
    root.addEventListener('scroll', check, options);
    root = root.host.getRootNode();
  }
  return () => listening.abort();
}
