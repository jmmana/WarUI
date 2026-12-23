import type { WarSpeedDialBox, WarSpeedDialDirectionName } from './speed-dial-types.js';

/**
 * The preferred direction when it has `needed` pixels of room, otherwise the
 * side with the most room.
 */
export function resolveSafeDirection(
  preferred: WarSpeedDialDirectionName,
  trigger: WarSpeedDialBox,
  bounds: WarSpeedDialBox,
  needed = 200,
): WarSpeedDialDirectionName {
  const room = {
    up: trigger.top - bounds.top,
    down: bounds.bottom - trigger.bottom,
    left: trigger.left - bounds.left,
    right: bounds.right - trigger.right,
  };
  if (room[preferred] >= needed) return preferred;
  return (Object.keys(room) as WarSpeedDialDirectionName[]).reduce(
    (best, side) => (room[side] > room[best] ? side : best),
    preferred,
  );
}
