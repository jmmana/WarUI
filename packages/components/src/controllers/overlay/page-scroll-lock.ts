/** The parts of Document the lock needs. Keeps the helper testable. */
export type ScrollLockDocument = Pick<
  Document,
  'documentElement' | 'body' | 'defaultView'
>;

export interface PageScrollLockOptions {
  /**
   * Pads the body by the width of the scrollbar that disappears, so content
   * does not shift sideways. Defaults to true. The first lock on a document
   * decides; later nested locks reuse its setting.
   */
  preserveScrollbarGap?: boolean;
}

/** Set on the root element while a gap is preserved, for fixed-position elements. */
export const SCROLLBAR_GAP_PROPERTY = '--war-scrollbar-gap';

interface Held {
  count: number;
  overflow: string;
  paddingInlineEnd: string;
  gap: string;
}

const held = new WeakMap<object, Held>();

/**
 * Locks page scrolling with reference counting. Returns an idempotent release
 * function. Styles are restored when the last holder releases.
 *
 * It sets overflow:hidden on the root element and never switches the body to
 * position:fixed, so fixed headers and the scroll position are untouched.
 */
export function acquirePageScrollLock(
  document: ScrollLockDocument,
  options: PageScrollLockOptions = {},
): () => void {
  let state = held.get(document);
  if (!state) {
    const root = document.documentElement;
    const body = document.body;
    const view = document.defaultView;
    // Measure before overflow is hidden, otherwise the scrollbar is already gone.
    const gap =
      options.preserveScrollbarGap === false
        ? 0
        : Math.max(0, (view?.innerWidth ?? root.clientWidth) - root.clientWidth);
    state = {
      count: 0,
      overflow: root.style.overflow,
      paddingInlineEnd: body.style.paddingInlineEnd,
      gap: root.style.getPropertyValue(SCROLLBAR_GAP_PROPERTY),
    };
    if (gap > 0) {
      const base =
        Number.parseFloat(view?.getComputedStyle(body).paddingInlineEnd ?? '') ||
        0;
      body.style.paddingInlineEnd = `${base + gap}px`;
      root.style.setProperty(SCROLLBAR_GAP_PROPERTY, `${gap}px`);
    }
    root.style.overflow = 'hidden';
    held.set(document, state);
  }
  state.count++;

  let released = false;
  return () => {
    if (released) return;
    released = true;
    const current = held.get(document);
    if (!current || --current.count > 0) return;
    held.delete(document);
    document.documentElement.style.overflow = current.overflow;
    document.body.style.paddingInlineEnd = current.paddingInlineEnd;
    if (current.gap === '')
      document.documentElement.style.removeProperty(SCROLLBAR_GAP_PROPERTY);
    else
      document.documentElement.style.setProperty(
        SCROLLBAR_GAP_PROPERTY,
        current.gap,
      );
  };
}

/** Number of active holders. */
export function scrollLockCount(document: ScrollLockDocument): number {
  return held.get(document)?.count ?? 0;
}