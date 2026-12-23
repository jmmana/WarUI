/** Math of a released or overshooting drag; only the drag gestures need it. */
import { nearestDetent, type WarBottomSheetSettleInput } from './sheet-geometry.js';

/** Where a released gesture goes: a detent id, or `null` to dismiss. */
export function computeSettleDetent(input: WarBottomSheetSettleInput): string | null {
  const stops = input.detents.filter((detent) => !detent.disabled);
  const start =
    stops.find((detent) => detent.id === input.start) ??
    nearestDetent(stops, input.height);
  if (!start) return input.start;
  const velocity = input.velocity ?? 0;
  const travel = input.height - start.height;
  const flick = Math.abs(velocity) >= (input.velocityThreshold ?? 0.5);
  const direction = Math.sign(flick ? velocity : travel);
  if (direction === 0) return start.id;
  const index = stops.indexOf(start);
  const lowest = stops[0]!;
  if (
    direction < 0 &&
    input.dismissible !== false &&
    input.height < lowest.height * (1 - (input.dismissThreshold ?? 0.5)) &&
    (input.maxSkip ?? 1) >= index
  )
    return null;
  if (direction < 0 && index === 0 && flick && input.dismissible !== false)
    return null;
  let reached = index;
  let from = start.height;
  const limit = Math.max(1, input.maxSkip ?? 1);
  for (
    let next = index + direction;
    next >= 0 && next < stops.length && Math.abs(next - index) <= limit;
    next += direction
  ) {
    const height = stops[next]!.height;
    const cut = from + (height - from) * (input.distanceThreshold ?? 0.5);
    const passed = direction > 0 ? input.height >= cut : input.height <= cut;
    if (!passed && !(flick && reached === index)) break;
    reached = next;
    from = height;
  }
  return stops[reached]!.id;
}

/** Rubber banding: travel past `[low, high]` is damped and capped. */
export function computeResistance(
  height: number,
  low: number,
  high: number,
  factor = 0.35,
  cap = 48,
): number {
  if (height > high) return high + Math.min(cap, (height - high) * factor);
  if (height < low) return low - Math.min(cap, (low - height) * factor);
  return height;
}

/** Release velocity in px/ms from the samples inside the window. */
export function computeVelocity(
  samples: readonly { time: number; height: number }[],
  now: number,
  windowMs = 100,
): number {
  const recent = samples.filter((sample) => now - sample.time <= windowMs);
  const first = recent[0];
  const last = recent.at(-1);
  if (!first || !last || last.time === first.time) return 0;
  return (last.height - first.height) / (last.time - first.time);
}
