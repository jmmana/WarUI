/** Picks the dial direction from the window width (`responsiveDirection`). */
import type { WarSpeedDial } from '../war-speed-dial.js';

export function apply(host: WarSpeedDial): void {
  const width = host.ownerDocument.defaultView?.innerWidth ?? 0;
  const rule = host.responsiveDirection?.find(
    (entry) =>
      width >= (entry.minWidth ?? 0) && width <= (entry.maxWidth ?? Infinity),
  );
  if (rule) host.dialDirection = rule.direction;
}
