import type { WarTooltip } from '../../components/tooltip/war-tooltip.js';
import { parseFiniteNumber } from '../../components/tooltip/tooltip-placement.js';
import { getMotionDuration } from './get-motion-duration.js';

/** The app's duration, or the shared token while the default of 140 is in place. */
export function getTooltipDuration(host: WarTooltip): number {
  const own = parseFiniteNumber(host.duration, 140, 0, 5000);
  if (own !== 140 || host.hasAttribute('duration')) return own;
  return getMotionDuration(host, own);
}
