/** Result of releasing the drag handle. */
export type SheetRelease = { snap: number } | { dismiss: true };

/** Sorts and clamps snap points to fractions of the viewport height. */
export function cleanSnaps(points: readonly number[]): number[] {
  const out = points
    .filter((p) => Number.isFinite(p) && p > 0)
    .map((p) => Math.min(1, p))
    .sort((a, b) => a - b);
  return out.length ? [...new Set(out)] : [0.5];
}

/**
 * Where a released sheet settles. A fast swipe moves one snap point in its direction;
 * otherwise the nearest point wins. Dropping below half of the lowest point dismisses.
 */
export function releaseSheet(
  points: readonly number[],
  fraction: number,
  velocity: number,
  dismissOnSwipe: boolean,
): SheetRelease {
  const snaps = cleanSnaps(points);
  const lowest = snaps[0]!;
  if (
    dismissOnSwipe &&
    (fraction < lowest / 2 || (velocity < -0.8 && fraction < lowest))
  )
    return { dismiss: true };
  let nearest = 0;
  snaps.forEach((p, i) => {
    if (Math.abs(p - fraction) < Math.abs(snaps[nearest]! - fraction))
      nearest = i;
  });
  if (velocity > 0.8)
    nearest = Math.min(
      snaps.length - 1,
      Math.max(
        nearest,
        snaps.findIndex((p) => p >= fraction),
      ),
    );
  if (velocity < -0.8)
    nearest = Math.max(
      0,
      Math.min(nearest, snaps.findIndex((p) => p >= fraction) - 1),
    );
  return { snap: snaps[Math.max(0, nearest)]! };
}

/** Tracks one drag of the sheet handle. Velocity is in viewport heights per second, up positive. */
export class SheetDrag {
  private startY = 0;
  private startFraction = 0;
  private lastY = 0;
  private lastTime = 0;
  velocity = 0;
  fraction = 0;

  constructor(private readonly viewport: () => number) {}

  start(y: number, fraction: number, time: number): void {
    this.startY = y;
    this.lastY = y;
    this.lastTime = time;
    this.startFraction = fraction;
    this.fraction = fraction;
    this.velocity = 0;
  }

  move(y: number, time: number): number {
    const height = Math.max(1, this.viewport());
    this.fraction = Math.max(
      0,
      Math.min(1, this.startFraction + (this.startY - y) / height),
    );
    const dt = Math.max(1, time - this.lastTime);
    this.velocity = (this.lastY - y) / height / (dt / 1000);
    this.lastY = y;
    this.lastTime = time;
    return this.fraction;
  }
}
