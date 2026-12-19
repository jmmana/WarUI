import type { OverlayHost } from './features.js';
import type { WarColorPickerSide } from './types.js';

interface PlacementBox {
  rect: DOMRect;
  width: number;
  height: number;
  vw: number;
  vh: number;
  rtl: boolean;
}


/** Tells whether the panel fits on one side of the anchor. */
function fitsSide(h: OverlayHost, box: PlacementBox, side: WarColorPickerSide): boolean {
  const { rect, width, height, vw, vh, rtl } = box;
  return side === 'bottom'
      ? rect.bottom + h.offset + height <= vh
      : side === 'top'
        ? rect.top - h.offset - height >= 0
        : side === 'start'
          ? rtl
            ? rect.right + h.offset + width <= vw
            : rect.left - h.offset - width >= 0
          : rtl
            ? rect.left - h.offset - width >= 0
            : rect.right + h.offset + width <= vw;
}


/** Computes the left edge of the panel for a side and alignment. */
function computeLeft(
  h: OverlayHost,
  box: PlacementBox,
  side: WarColorPickerSide,
  align: string,
): number {
  const { rect, width, rtl } = box;
  return side === 'bottom' || side === 'top'
      ? align === 'start'
        ? rtl
          ? rect.right - width
          : rect.left
        : align === 'end'
          ? rtl
            ? rect.left
            : rect.right - width
          : rect.left + rect.width / 2 - width / 2
      : (side === 'start') !== rtl
        ? rect.left - h.offset - width
        : rect.right + h.offset;
}


/** Computes the top edge of the panel for a side and alignment. */
function computeTop(
  h: OverlayHost,
  box: PlacementBox,
  side: WarColorPickerSide,
  align: string,
): number {
  const { rect, height } = box;
  const vertical = side === 'top' || side === 'bottom';
  return vertical
    ? side === 'bottom'
      ? rect.bottom + h.offset
      : rect.top - h.offset - height
    : align === 'start'
      ? rect.top
      : align === 'end'
        ? rect.bottom - height
        : rect.top + rect.height / 2 - height / 2;
}


/** Computes the panel width from the display mode, size and anchor. */
function computePanelWidth(h: OverlayHost, rect: DOMRect): number {
  return h.displayMode === 'dropdown' && h.matchTriggerWidth
      ? Math.max(h.minPanelWidth, rect.width)
      : Math.max(
          h.minPanelWidth,
          h.size === 'compact' ? 180 : h.size === 'expanded' ? 320 : 240,
        );
}


/** Stores the panel geometry and placement attributes, re-rendering on change. */
function commitGeometry(
  h: OverlayHost,
  panel: HTMLElement,
  side: WarColorPickerSide,
  x: number,
  y: number,
  width: number,
): void {
  const inline = h.portalTarget === 'inline';
  const origin = inline ? h.getBoundingClientRect() : { left: 0, top: 0 };
  const geometry = { x: x - origin.left, y: y - origin.top, width };
  panel.dataset.placement = side;
  panel.dataset.portal = h.portalTarget;
  if (JSON.stringify(geometry) !== JSON.stringify(h.geometry)) {
    h.geometry = geometry;
    h.requestUpdate();
  }
}


export function position(h: OverlayHost): void {
  if (!h.isOpen || h.displayMode === 'inline' || h.modalLike) return;
  const anchor =
    h.anchorElement ??
    (h.trigger === 'custom'
      ? h.triggerElement
      : h.shadowRoot?.querySelector<HTMLElement>('.trigger'));
  const panel = h.shadowRoot?.querySelector<HTMLElement>('.overlay');
  if (!anchor || !panel) return;
  const rect = anchor.getBoundingClientRect(),
    size = panel.getBoundingClientRect();
  const viewport = h.ownerDocument.defaultView;
  const vw = viewport?.innerWidth ?? 1024,
    vh = viewport?.innerHeight ?? 768;
  const width = computePanelWidth(h, rect);
  const height = size.height;
  const rtl = viewport?.getComputedStyle(h).direction === 'rtl';
  const [rawSide, align = 'center'] = h.placement.split('-') as [
    WarColorPickerSide,
    string?,
  ];
  const box: PlacementBox = { rect, width, height, vw, vh, rtl };
  const fits = (side: WarColorPickerSide): boolean => fitsSide(h, box, side);
  const opposite = {
    top: 'bottom',
    bottom: 'top',
    start: 'end',
    end: 'start',
  } as const;
  const side =
    h.flip && !fits(rawSide) && fits(opposite[rawSide])
      ? opposite[rawSide]
      : rawSide;
  const left = computeLeft(h, box, side, align);
  const top = computeTop(h, box, side, align);
  let x = left,
    y = top;
  if (h.shift) {
    x = Math.max(8, Math.min(x, vw - width - 8));
    y = Math.max(8, Math.min(y, vh - height - 8));
  }
  commitGeometry(h, panel, side, x, y, width);
}
