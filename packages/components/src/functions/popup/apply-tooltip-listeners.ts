import type { WarButton } from '../../components/button/war-button.js';
import { handleTooltipOpen } from './handle-tooltip-open.js';
import { handleTooltipClose } from './handle-tooltip-close.js';
import { applyBaseListeners } from '../../components/button/button-host.js';
import { handleTooltipKeydown } from './handle-tooltip-keydown.js';

/** Opens and closes the tooltip from hover, focus and Escape on the base element. */
export function applyTooltipListeners(host: WarButton): void {
  const open = () => handleTooltipOpen(host);
  const close = () => handleTooltipClose(host);
  applyBaseListeners(host, 'tooltip', {
    mouseenter: open,
    mouseleave: close,
    focusin: open,
    focusout: close,
    keydown: (event) => handleTooltipKeydown(host, event),
  });
}
