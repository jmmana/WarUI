/** Gesture navigation: swipe, wheel and transition planning (CALE-A08-F16..F18). DOM-free. */

export type CalendarNavDirection = 'next' | 'prev';

/** Maps a finished swipe to a direction; `null` when it is too short, mostly vertical or at a limit. */
export function calendarSwipeDirection(dx: number, dy: number, threshold: number, rtl: boolean): CalendarNavDirection | null {
  if (Math.abs(dx) < threshold || Math.abs(dx) <= Math.abs(dy)) return null;
  const toNext = dx < 0;
  return toNext !== rtl ? 'next' : 'prev';
}

/** Resolves a threshold given in pixels, or a `%` string relative to the width. */
export function calendarSwipeThreshold(value: number | string, width: number): number {
  if (typeof value === 'string' && value.endsWith('%')) return (Number.parseFloat(value) / 100) * width;
  return Number(value);
}

export type CalendarWheelModifier = 'none' | 'ctrl' | 'shift' | 'alt';

export interface CalendarWheelOptions {
  modifier: CalendarWheelModifier;
  threshold: number;
  cooldown: number;
}

export interface CalendarWheelInput {
  deltaX: number;
  deltaY: number;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}

/** Accumulates wheel deltas and reports one navigation per cooldown window. */
export class CalendarWheelNavigator {
  private sum = 0;
  private blockedUntil = -Infinity;

  constructor(private readonly options: () => CalendarWheelOptions) {}

  /** `undefined` when the event is not ours and must scroll normally. */
  handle(e: CalendarWheelInput, now: number): CalendarNavDirection | null | undefined {
    const o = this.options();
    const held = o.modifier === 'none' || (o.modifier === 'ctrl' && e.ctrlKey) || (o.modifier === 'shift' && e.shiftKey) || (o.modifier === 'alt' && e.altKey);
    if (!held) return undefined;
    if (now < this.blockedUntil) return null;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    this.sum += delta;
    if (Math.abs(this.sum) < o.threshold) return null;
    const direction = this.sum > 0 ? 'next' : 'prev';
    this.sum = 0;
    this.blockedUntil = now + o.cooldown;
    return direction;
  }

  reset(): void {
    this.sum = 0;
    this.blockedUntil = -Infinity;
  }
}

export type CalendarNavTransition = 'none' | 'slide' | 'fade';

export interface CalendarTransitionPlan {
  kind: 'none' | 'slide' | 'fade';
  /** Translation sign of the incoming content: -1 enters from the left, 1 from the right. */
  from: -1 | 0 | 1;
  duration: number;
}

/** Chooses the transition for a navigation from `from` to `to`. */
export function calendarTransitionPlan(
  mode: CalendarNavTransition,
  duration: number,
  opts: { from: Date; to: Date; viewChanged: boolean; rtl: boolean; reducedMotion: boolean; respectReducedMotion: boolean },
): CalendarTransitionPlan {
  if (mode === 'none' || duration <= 0 || (opts.reducedMotion && opts.respectReducedMotion)) return { kind: 'none', from: 0, duration: 0 };
  if (opts.viewChanged || mode === 'fade') return { kind: 'fade', from: 0, duration };
  const forward = opts.to.getTime() >= opts.from.getTime();
  return { kind: 'slide', from: forward !== opts.rtl ? 1 : -1, duration };
}
