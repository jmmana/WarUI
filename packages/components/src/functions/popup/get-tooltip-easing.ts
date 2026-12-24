import type { WarTooltip } from '../../components/tooltip/war-tooltip.js';

/** The app's easing, or the shared enter or exit token while the default is in place. */
export function getTooltipEasing(host: WarTooltip, enter: boolean): string {
  if (host.easing !== 'ease-out' || host.hasAttribute('easing')) return host.easing;
  const style = host.ownerDocument.defaultView?.getComputedStyle(host);
  const token = style?.getPropertyValue(`--war-easing-${enter ? 'enter' : 'exit'}`).trim();
  return token || host.easing;
}
