import type { WarPopover } from '../../components/popover/war-popover.js';
import { getMotionDuration } from './get-motion-duration.js';

const applied = new WeakMap<WarPopover, number>();

/** Puts the shared duration token in \`duration\` while the app has set none. */
export function applyPopoverDuration(host: WarPopover): void {
  if (host.hasAttribute('duration') || host.duration !== (applied.get(host) ?? 150)) return;
  const duration = getMotionDuration(host, 150);
  applied.set(host, duration);
  host.duration = duration;
}
