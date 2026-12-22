/** The tooltip box and its position; loaded with the first active point. */
import { html, nothing } from 'lit';
import type { SparklineHost } from '../sparkline-host.js';

/** Renders the tooltip of the active point. */
export function render(host: SparklineHost) {
  return host.tip
    ? html`<div part="tooltip" role="tooltip">
        <span class="tip">${host.tip.text}</span><slot name="tooltip"></slot>
      </div>`
    : nothing;
}

/** Keeps the rendered tooltip inside the viewport or the boundary element. */
export function setTipPosition(host: SparklineHost): void {
  const box = host.renderRoot.querySelector<HTMLElement>('[part="tooltip"]');
  if (!box || !host.tip) return;
  const view = host.ownerDocument.defaultView!;
  const bounds = host.tooltipBoundary?.getBoundingClientRect() ?? {
    left: 0,
    top: 0,
    right: view.innerWidth,
    bottom: view.innerHeight,
  };
  const { width, height } = box.getBoundingClientRect();
  const { x, y } = host.tip;
  let side = host.tooltipPlacement;
  if (side === 'auto') side = 'top';
  if (host.direction === 'rtl' && (side === 'start' || side === 'end'))
    side = side === 'start' ? 'end' : 'start';
  let left = x - width / 2;
  let top = y - height - 8;
  if (side === 'bottom') top = y + 8;
  if (side === 'start' || side === 'end') {
    top = y - height / 2;
    left = side === 'start' ? x - width - 8 : x + 8;
    if (left < bounds.left) left = x + 8;
    if (left + width > bounds.right) left = x - width - 8;
  }
  if (side === 'top' && top < bounds.top) {
    side = 'bottom';
    top = y + 8;
  } else if (side === 'bottom' && top + height > bounds.bottom) {
    side = 'top';
    top = y - height - 8;
  }
  left = Math.max(bounds.left, Math.min(left, bounds.right - width));
  // A transformed ancestor moves the origin of fixed positioning.
  box.style.left = '0px';
  box.style.top = '0px';
  const origin = box.getBoundingClientRect();
  box.style.left = `${left - origin.left}px`;
  box.style.top = `${top - origin.top}px`;
  box.dataset['side'] = side;
}

export { setTipPosition as fitTip };
