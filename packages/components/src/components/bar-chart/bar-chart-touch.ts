/** Touch gestures of `war-bar-chart`: tap, long press and scrub, kept apart from scrolling. */
export interface WarBarChartTouch {
  /** `hoverThenClick`: the first tap shows the tooltip, the second clicks. `click`: a tap clicks. */
  tapMode?: 'hoverThenClick' | 'click';
  /** Hold time that shows the tooltip in `longPress` mode. Default 400. */
  longPressMs?: number;
  /** Finger travel in px that turns a tap into a scroll. Default 10. */
  scrollTolerancePx?: number;
  /** `tap` shows the tooltip on tap, `longPress` on hold, `scrub` follows the finger. */
  mode?: 'tap' | 'longPress' | 'scrub';
  /** Smallest touch target in px; thin bars are picked within this reach. Default 0. */
  minHitSize?: number;
  /** Stops the page from scrolling while scrubbing. Default true. */
  preventScrollWhileScrubbing?: boolean;
}

export type TouchAction =
  | {
      type: 'hover';
      x: number;
      y: number;
      reason: 'tap' | 'longpress' | 'scrub';
    }
  | { type: 'click'; x: number; y: number }
  | { type: 'clear' };

export interface TouchHost {
  /** Id of the bar under a point, or undefined. */
  pick(x: number, y: number): string | undefined;
  act(action: TouchAction): void;
}

/** One finger at a time; other pointer types are left to the mouse handlers. */
export class TouchGesture {
  private start:
    { x: number; y: number; at: number; bar: string | undefined } | undefined;
  private moved = false;
  private longPressed = false;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private armed: string | undefined;

  constructor(
    private host: TouchHost,
    private config: () => WarBarChartTouch,
  ) {}

  private get tolerance(): number {
    return this.config().scrollTolerancePx ?? 10;
  }

  /** Whether the page must not scroll while this gesture runs. */
  get blocksScroll(): boolean {
    const c = this.config();
    return c.mode === 'scrub' && c.preventScrollWhileScrubbing !== false;
  }

  down(x: number, y: number, now = Date.now()): void {
    this.cancel();
    const bar = this.host.pick(x, y);
    this.start = { x, y, at: now, bar };
    this.moved = false;
    this.longPressed = false;
    const c = this.config();
    if (c.mode === 'longPress')
      this.timer = setTimeout(() => {
        if (!this.moved && this.start) {
          this.longPressed = true;
          this.armed = this.start.bar;
          this.host.act({ type: 'hover', x, y, reason: 'longpress' });
        }
      }, c.longPressMs ?? 400);
    if (c.mode === 'scrub')
      this.host.act({ type: 'hover', x, y, reason: 'scrub' });
  }

  move(x: number, y: number): void {
    const s = this.start;
    if (!s) return;
    if (this.config().mode === 'scrub') {
      this.moved = true;
      this.host.act({ type: 'hover', x, y, reason: 'scrub' });
      return;
    }
    if (Math.hypot(x - s.x, y - s.y) > this.tolerance) {
      this.moved = true;
      clearTimeout(this.timer);
    }
  }

  up(x: number, y: number, now = Date.now()): void {
    const s = this.start;
    this.start = undefined;
    clearTimeout(this.timer);
    if (!s) return;
    const c = this.config();
    if (c.mode === 'scrub') {
      this.host.act({ type: 'clear' });
      return;
    }
    if (this.moved || this.longPressed) return;
    const held = now - s.at;
    if (c.mode === 'longPress' && held < (c.longPressMs ?? 400)) {
      // A short press is a tap: it clicks.
      if (s.bar) this.host.act({ type: 'click', x, y });
      return;
    }
    if (!s.bar) {
      this.armed = undefined;
      this.host.act({ type: 'clear' });
      return;
    }
    if (c.tapMode === 'click') {
      this.host.act({ type: 'click', x, y });
      return;
    }
    if (this.armed === s.bar) {
      this.armed = undefined;
      this.host.act({ type: 'click', x, y });
    } else {
      this.armed = s.bar;
      this.host.act({ type: 'hover', x, y, reason: 'tap' });
    }
  }

  cancel(): void {
    clearTimeout(this.timer);
    this.start = undefined;
  }

  reset(): void {
    this.cancel();
    this.armed = undefined;
  }
}

/** Nearest bar rectangle within `reach` px of a point, for targets smaller than the minimum. */
export function nearestBar<
  T extends { x: number; y: number; width: number; height: number },
>(
  shapes: readonly T[],
  x: number,
  y: number,
  minHitSize: number,
): T | undefined {
  let best: T | undefined;
  let bestDistance = Infinity;
  for (const s of shapes) {
    const padX = Math.max(0, (minHitSize - s.width) / 2);
    const padY = Math.max(0, (minHitSize - s.height) / 2);
    const dx = Math.max(s.x - padX - x, 0, x - (s.x + s.width + padX));
    const dy = Math.max(s.y - padY - y, 0, y - (s.y + s.height + padY));
    if (dx || dy) continue;
    const distance = Math.hypot(
      x - (s.x + s.width / 2),
      y - (s.y + s.height / 2),
    );
    if (distance < bestDistance) {
      best = s;
      bestDistance = distance;
    }
  }
  return best;
}
