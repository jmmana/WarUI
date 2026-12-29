/** Where a popup opens, in inline terms: `start` is the right in RTL. */
export type WarPropertyPopupPlacement =
  'start' | 'end' | 'start-top' | 'end-top' | 'start-bottom' | 'end-bottom';

/** Puts a popover by its anchor; it flips and stays inside the window. */
export function applyPlacement(
  anchor: Element,
  popup: HTMLElement,
  placement: WarPropertyPopupPlacement = 'start',
): void {
  const box = anchor.getBoundingClientRect();
  const { clientWidth, clientHeight } = popup.ownerDocument.documentElement;
  const isRtl = getComputedStyle(anchor).direction === 'rtl';
  const [side, block = 'bottom'] = placement.split('-');
  const width = popup.offsetWidth;
  const height = popup.offsetHeight;
  let isRightSide = (side === 'start') === isRtl;
  const getLeft = () => (isRightSide ? box.right - width : box.left);
  // Flips when this side does not fit and the other does.
  if (getLeft() < 0 || getLeft() + width > clientWidth) {
    isRightSide = !isRightSide;
    if (getLeft() < 0 || getLeft() + width > clientWidth)
      isRightSide = !isRightSide;
  }
  const above = box.top - height;
  const isBelowCut = clientHeight > 0 && box.bottom + height > clientHeight;
  const isAbove = block === 'top' ? above >= 0 : isBelowCut && above >= 0;
  popup.style.left = `${Math.max(0, Math.min(getLeft(), clientWidth - width))}px`;
  popup.style.top = `${isAbove ? above : box.bottom}px`;
}

/** The placement options of the grid an element is in. */
export function getPlacement(
  element: Element,
  name: 'popupPlacement' | 'tooltipPlacement',
): WarPropertyPopupPlacement | undefined {
  const root = element.getRootNode() as ShadowRoot;
  const host = root.host as
    | (Element & Partial<Record<typeof name, WarPropertyPopupPlacement>>)
    | undefined;
  return host?.[name];
}
