import { clamp } from '../../base/variants.js';

/** How a scroll ended. `canceled` and `unavailable` never started a motion. */
export const WAR_BACK_TO_TOP_STATUSES = [
  'completed',
  'interrupted',
  'superseded',
  'removed',
  'canceled',
  'unavailable',
] as const;
export type WarBackToTopScrollStatus =
  (typeof WAR_BACK_TO_TOP_STATUSES)[number];

export const DEFAULT_EASING = 'ease-in-out';

/** Named curves are plain cubic-bezier data; `cubic-bezier(x1, y1, x2, y2)` is accepted too. */
const PRESETS: Readonly<Record<string, readonly number[]>> = {
  linear: [0, 0, 1, 1],
  'ease-in': [0.42, 0, 1, 1],
  'ease-out': [0, 0, 0.58, 1],
  'ease-in-out': [0.42, 0, 0.58, 1],
};

const NUMBER = '(-?(?:\\d+\\.?\\d*|\\.\\d+))';
const BEZIER = new RegExp(
  `^cubic-bezier\\(\\s*${NUMBER}\\s*,\\s*${NUMBER}\\s*,\\s*${NUMBER}\\s*,\\s*${NUMBER}\\s*\\)$`,
  'i',
);

function points(value: unknown): readonly number[] | undefined {
  if (typeof value !== 'string') return undefined;
  const text = value.trim().toLowerCase();
  const preset = PRESETS[text];
  if (preset) return preset;
  const match = BEZIER.exec(text);
  if (!match) return undefined;
  const p = match.slice(1).map(Number);
  // x coordinates must stay in 0-1 so the curve is a function of time.
  if (p.some((n) => !Number.isFinite(n)) || p[0]! < 0 || p[0]! > 1) {
    return undefined;
  }
  return p[2]! < 0 || p[2]! > 1 ? undefined : p;
}

/** Returns the value when it is a valid easing, otherwise the default. */
export function normalizeEasing(value: unknown): string {
  return points(value) ? String(value).trim() : DEFAULT_EASING;
}

/** Progress (0-1) to eased progress. Invalid input uses the default curve. */
export function easingFunction(value: unknown): (t: number) => number {
  const [x1, y1, x2, y2] = points(value) ?? PRESETS[DEFAULT_EASING]!;
  const axis = (a: number, b: number, t: number): number =>
    3 * a * (1 - t) ** 2 * t + 3 * b * (1 - t) * t ** 2 + t ** 3;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let low = 0;
    let high = 1;
    for (let i = 0; i < 32; i++) {
      const mid = (low + high) / 2;
      if (axis(x1!, x2!, mid) < x) low = mid;
      else high = mid;
    }
    return axis(y1!, y2!, (low + high) / 2);
  };
}

/**
 * Explicit rule: `distance / speed`, never below `min` or above `max`
 * (milliseconds). Invalid numbers use the defaults 2 px/ms, 200 ms, 1000 ms.
 */
export function adaptiveDuration(
  distance: number,
  speedPxPerMs: number,
  minMs: number,
  maxMs: number,
): number {
  const speed = clamp(speedPxPerMs, 0.01, 1000, 2);
  const min = clamp(minMs, 0, 10_000, 200);
  const max = Math.max(min, clamp(maxMs, 0, 10_000, 1000));
  return clamp(Math.abs(distance) / speed, min, max);
}

export interface MotionScroller {
  read(): number;
  write(top: number, behavior: ScrollBehavior): void;
  /** Destination; read again every frame when the motion follows growing content. */
  target(): number;
}

export type MotionMode =
  | { kind: 'native' }
  | {
      kind: 'animate';
      durationMs: number;
      ease: (t: number) => number;
      follow: boolean;
    };

export interface Motion {
  done: Promise<WarBackToTopScrollStatus>;
  stop(status: WarBackToTopScrollStatus): void;
}

const SCROLL_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'PageUp',
  'PageDown',
  'Home',
  'End',
  ' ',
  'Spacebar',
]);
const INTERRUPT_EVENTS = ['wheel', 'touchstart', 'keydown'] as const;
/** A native smooth scroll that does not move for this long has ended. */
const STALL_MS = 150;
const ARRIVED_PX = 1;

function editable(event: Event): boolean {
  const origin = event.composedPath()[0];
  return (
    origin instanceof HTMLElement &&
    (origin.isContentEditable ||
      /^(input|textarea|select)$/i.test(origin.localName))
  );
}

/** Timing and stop control shared by the two motion strategies. */
interface MotionLoop {
  now(): number;
  next(tick: () => void): void;
  stop(status: WarBackToTopScrollStatus): void;
  isFinished(): boolean;
}

/** Drives the scrollers to their targets over the given duration. */
function applyAnimatedMotion(
  loop: MotionLoop,
  scrollers: readonly MotionScroller[],
  mode: Extract<MotionMode, { kind: 'animate' }>,
  started: number,
): void {
  const from = scrollers.map((s) => s.read());
  const fixed = scrollers.map((s) => s.target());
  const tick = (): void => {
    if (loop.isFinished()) return;
    const progress = clamp(
      (loop.now() - started) / Math.max(1, mode.durationMs),
      0,
      1,
    );
    const eased = mode.ease(progress);
    scrollers.forEach((scroller, i) => {
      const to = mode.follow ? scroller.target() : fixed[i]!;
      scroller.write(
        Math.max(0, from[i]! + (to - from[i]!) * (progress >= 1 ? 1 : eased)),
        'instant',
      );
    });
    if (progress >= 1) loop.stop('completed');
    else loop.next(tick);
  };
  loop.next(tick);
}

/** Watches a native smooth scroll until it arrives or stalls. */
function syncNativeMotion(
  loop: MotionLoop,
  scrollers: readonly MotionScroller[],
  started: number,
): void {
  let last = scrollers.map((s) => s.read());
  let movedAt = started;
  const tick = (): void => {
    if (loop.isFinished()) return;
    const current = scrollers.map((s) => s.read());
    const arrived = scrollers.every(
      (s, i) => Math.abs(current[i]! - s.target()) <= ARRIVED_PX,
    );
    if (arrived) return loop.stop('completed');
    if (current.some((value, i) => value !== last[i])) movedAt = loop.now();
    last = current;
    if (loop.now() - movedAt > STALL_MS) return loop.stop('interrupted');
    loop.next(tick);
  };
  loop.next(tick);
}

/**
 * Drives (`animate`) or watches (`native`) a scroll until it arrives, is
 * interrupted by the reader (wheel, touch, scroll keys) or is stopped.
 */
export function createMotion(
  view: Window,
  scrollers: readonly MotionScroller[],
  mode: MotionMode,
  interruptible: boolean,
): Motion {
  const now = (): number => view.performance?.now?.() ?? Date.now();
  const useFrames = typeof view.requestAnimationFrame === 'function';
  let finished = false;
  let handle: number | undefined;
  let settle!: (status: WarBackToTopScrollStatus) => void;
  const done = new Promise<WarBackToTopScrollStatus>((resolve) => {
    settle = resolve;
  });

  const onInput = (event: Event): void => {
    if (event.type === 'keydown') {
      const key = (event as KeyboardEvent).key;
      if (!SCROLL_KEYS.has(key) || editable(event)) return;
    }
    stop('interrupted');
  };
  const stop = (status: WarBackToTopScrollStatus): void => {
    if (finished) return;
    finished = true;
    if (handle !== undefined) {
      if (useFrames) view.cancelAnimationFrame?.(handle);
      else clearTimeout(handle);
    }
    for (const name of INTERRUPT_EVENTS)
      view.removeEventListener(name, onInput, true);
    settle(status);
  };
  const next = (tick: () => void): void => {
    handle = useFrames
      ? view.requestAnimationFrame(tick)
      : setTimeout(tick, 16);
  };
  const loop: MotionLoop = { now, next, stop, isFinished: () => finished };

  if (interruptible) {
    for (const name of INTERRUPT_EVENTS)
      view.addEventListener(name, onInput, { capture: true, passive: true });
  }

  const started = now();
  if (mode.kind === 'animate') applyAnimatedMotion(loop, scrollers, mode, started);
  else syncNativeMotion(loop, scrollers, started);
  return { done, stop };
}

export { createMotion as startMotion };
