/** A snap point such as '50%' or '320px'. */
export type SnapPoint = string;

export interface SheetSnapOptions {
  /** Defaults to ['100%']. Snap points are sorted ascending by height. */
  snapPoints?: readonly SnapPoint[];
  /** Index into the sorted snap points, or a value from snapPoints. Defaults to the lowest. */
  defaultSnapPoint?: number | SnapPoint;
  /** Defaults to true. */
  dragToDismiss?: boolean;
  /**
   * Fraction (0 to 1) of the lowest snap height. A release projected below
   * lowest * (1 - dismissThreshold) dismisses the sheet. Defaults to 0.3.
   */
  dismissThreshold?: number;
  /** Scales release velocity. 0 ignores it. Defaults to 1. */
  velocitySensitivity?: number;
}

export interface SnapChangeDetail {
  index: number;
  value: SnapPoint;
}

export interface SheetSnapCallbacks {
  /** Mirrors the snapChange event. */
  snapChange?: (detail: SnapChangeDetail) => void;
  dismiss?: () => void;
}

export interface ResolvedSnap {
  value: SnapPoint;
  height: number;
}

export type ReleaseResult =
  | { action: 'snap'; index: number }
  | { action: 'dismiss' };

export const DEFAULT_DISMISS_THRESHOLD = 0.3;
/** How far ahead, in ms, release velocity projects the final height. */
export const VELOCITY_PROJECTION_MS = 200;

function parseSnapPoint(value: SnapPoint, containerHeight: number): number {
  const match = /^\s*(\d+(?:\.\d+)?)(%|px)\s*$/.exec(value);
  if (!match)
    throw new TypeError(
      `WarUI: invalid snap point "${value}"; use a value like "50%" or "320px".`,
    );
  const amount = Number(match[1]);
  const height = match[2] === '%' ? (containerHeight * amount) / 100 : amount;
  return Math.min(Math.max(height, 0), containerHeight);
}

/** Resolves snap points to pixel heights, sorted ascending without duplicates. */
export function resolveSnapPoints(
  points: readonly SnapPoint[],
  containerHeight: number,
): ResolvedSnap[] {
  const source = points.length > 0 ? points : ['100%'];
  const resolved = source
    .map((value) => ({ value, height: parseSnapPoint(value, containerHeight) }))
    .sort((a, b) => a.height - b.height);
  return resolved.filter(
    (snap, index) => index === 0 || snap.height !== resolved[index - 1]?.height,
  );
}

/**
 * Drag may start from the handle, or from the list only when it is scrolled
 * to the top. Otherwise the list scrolls.
 */
export function canStartDrag(source: {
  fromHandle: boolean;
  listScrollTop?: number;
}): boolean {
  return source.fromHandle || (source.listScrollTop ?? 0) <= 0;
}

/**
 * Snap and release model for the mobile sheet. Velocity is in px/ms and is
 * positive when the sheet moves up.
 */
export class SheetSnapModel {
  private snaps: ResolvedSnap[];
  private current: number;

  constructor(
    private readonly options: SheetSnapOptions = {},
    containerHeight = 0,
    private readonly callbacks: SheetSnapCallbacks = {},
  ) {
    this.snaps = resolveSnapPoints(options.snapPoints ?? [], containerHeight);
    this.current = this.initialIndex();
  }

  get index(): number {
    return this.current;
  }

  get value(): SnapPoint {
    return this.snaps[this.current]?.value ?? '100%';
  }

  /** Height in px of the current snap point. */
  get height(): number {
    return this.snaps[this.current]?.height ?? 0;
  }

  get maxHeight(): number {
    return this.snaps.at(-1)?.height ?? 0;
  }

  get snapPoints(): readonly ResolvedSnap[] {
    return this.snaps;
  }

  /** Recomputes heights after the container changed size. Does not emit. */
  resize(containerHeight: number): void {
    const value = this.value;
    this.snaps = resolveSnapPoints(
      this.options.snapPoints ?? [],
      containerHeight,
    );
    const kept = this.snaps.findIndex((snap) => snap.value === value);
    this.current =
      kept >= 0 ? kept : Math.min(this.current, this.snaps.length - 1);
  }

  /** Keeps a live drag height between fully closed and the highest snap point. */
  clamp(height: number): number {
    return Math.min(Math.max(height, 0), this.maxHeight);
  }

  /** Text for aria-valuetext on the drag handle. */
  valueText(): string {
    return `Sheet height ${this.value}, snap point ${this.current + 1} of ${this.snaps.length}`;
  }

  /**
   * ArrowUp and ArrowDown move between snap points. Returns true when the
   * snap point changed. Callers should preventDefault for both keys.
   */
  step(key: string): boolean {
    const delta = key === 'ArrowUp' ? 1 : key === 'ArrowDown' ? -1 : 0;
    return delta !== 0 && this.moveTo(this.current + delta);
  }

  /**
   * Settles after a drag. Projects the height using release velocity, then
   * either dismisses (below the threshold) or snaps to the nearest point.
   */
  release(height: number, velocity = 0): ReleaseResult {
    const sensitivity = Math.max(0, this.options.velocitySensitivity ?? 1);
    const projected = height + velocity * sensitivity * VELOCITY_PROJECTION_MS;
    const lowest = this.snaps[0]?.height ?? 0;
    const threshold = Math.min(
      1,
      Math.max(0, this.options.dismissThreshold ?? DEFAULT_DISMISS_THRESHOLD),
    );
    if (
      (this.options.dragToDismiss ?? true) &&
      projected < lowest * (1 - threshold)
    ) {
      this.callbacks.dismiss?.();
      return { action: 'dismiss' };
    }
    let nearest = 0;
    let best = Number.POSITIVE_INFINITY;
    this.snaps.forEach((snap, index) => {
      const distance = Math.abs(snap.height - projected);
      if (distance < best) {
        best = distance;
        nearest = index;
      }
    });
    this.moveTo(nearest);
    return { action: 'snap', index: nearest };
  }

  private moveTo(index: number): boolean {
    const next = Math.min(Math.max(index, 0), this.snaps.length - 1);
    if (next === this.current) return false;
    this.current = next;
    this.callbacks.snapChange?.({ index: next, value: this.value });
    return true;
  }

  private initialIndex(): number {
    const wanted = this.options.defaultSnapPoint;
    if (typeof wanted === 'number')
      return Math.min(Math.max(Math.trunc(wanted), 0), this.snaps.length - 1);
    if (typeof wanted === 'string') {
      const found = this.snaps.findIndex((snap) => snap.value === wanted);
      if (found >= 0) return found;
    }
    return 0;
  }
}