/** Pure detent and gesture math. It has no DOM access, so any renderer can use it. */

export interface WarBottomSheetSnapPoint {
  id: string;
  /** Pixels (number or `"300px"`), a share of the host (`"50%"`) or `"content"`. */
  size: number | string;
  /** Spoken name, used by `aria-valuetext` and live announcements. */
  label?: string;
  /** Skipped by gestures and keys; direct requests fail with `disabled`. */
  disabled?: boolean;
}

export interface WarBottomSheetDetent {
  id: string;
  height: number;
  label?: string;
  disabled: boolean;
}

export interface WarBottomSheetBounds {
  available: number;
  content?: number;
  min?: number;
  max?: number;
}

export interface WarBottomSheetSettleInput {
  getDetents: readonly WarBottomSheetDetent[];
  /** Id of the committed detent when the gesture began. */
  start: string;
  /** Visible height at release. */
  height: number;
  /** Release velocity in px/ms; positive means the sheet is growing. */
  velocity?: number;
  velocityThreshold?: number;
  /** Share of the way to a neighbor that commits to it (ties commit). */
  distanceThreshold?: number;
  /** Most detents one gesture may travel. */
  maxSkip?: number;
  /** Share of the lowest detent that must be dragged away to dismiss. */
  dismissThreshold?: number;
  dismissible?: boolean;
}

/** `"peek:120px,half:50%,content"`, `"25%,50%"`, numbers or objects. */
export function parseSnapPoints(
  input:
    | string
    | readonly (string | number | WarBottomSheetSnapPoint)[]
    | null
    | undefined,
): WarBottomSheetSnapPoint[] {
  if (!input) return [];
  const list =
    typeof input === 'string'
      ? input
          .split(',')
          .map((part) => part.trim())
          .filter(Boolean)
      : input;
  return list.map((entry) => {
    if (typeof entry === 'object') return entry;
    const text = String(entry);
    const colon = text.indexOf(':');
    const id = colon > 0 ? text.slice(0, colon).trim() : text;
    const size = colon > 0 ? text.slice(colon + 1).trim() : entry;
    return { id, size };
  });
}

function pixels(size: number | string, bounds: WarBottomSheetBounds): number {
  // A number up to 1 is a share of the host; a larger one is pixels.
  if (typeof size === 'number')
    return size <= 1 ? size * bounds.available : size;
  if (size === 'content') return bounds.content ?? bounds.available;
  const value = Number.parseFloat(size);
  if (size.trim().endsWith('%')) return (value / 100) * bounds.available;
  return value <= 1 && !size.endsWith('px') ? value * bounds.available : value;
}

/**
 * Resolves snap points to sorted, clamped heights. Invalid and duplicate heights
 * are dropped; with nothing left, the sheet sizes itself to its content.
 */
export function resolveDetents(
  points: readonly WarBottomSheetSnapPoint[],
  bounds: WarBottomSheetBounds,
): WarBottomSheetDetent[] {
  const max = Math.max(
    0,
    Math.min(bounds.max ?? bounds.available, bounds.available),
  );
  const min = Math.min(Math.max(0, bounds.min ?? 0), max);
  const clamp = (value: number) =>
    Math.round(Math.min(max, Math.max(min, value)));
  const seen = new Set<number>();
  const out: WarBottomSheetDetent[] = [];
  for (const point of points) {
    const raw = pixels(point.size, bounds);
    if (!Number.isFinite(raw) || raw <= 0) continue;
    const height = clamp(raw);
    if (seen.has(height)) continue;
    seen.add(height);
    out.push({
      id: point.id,
      height,
      label: point.label,
      disabled: point.disabled === true,
    });
  }
  if (out.length === 0)
    out.push({
      id: 'content',
      height: clamp(bounds.content ?? bounds.available),
      disabled: false,
    });
  return out.sort((a, b) => a.height - b.height);
}

export function nearestDetent(
  detents: readonly WarBottomSheetDetent[],
  height: number,
): WarBottomSheetDetent | undefined {
  let best: WarBottomSheetDetent | undefined;
  for (const detent of detents) {
    if (detent.disabled) continue;
    if (
      !best ||
      Math.abs(detent.height - height) < Math.abs(best.height - height)
    )
      best = detent;
  }
  return best;
}

/** Where a released gesture goes: a detent id, or `null` to dismiss. */
export function settleDetent(input: WarBottomSheetSettleInput): string | null {
  const stops = input.getDetents.filter((detent) => !detent.disabled);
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
export function resist(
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
export function velocityOf(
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
