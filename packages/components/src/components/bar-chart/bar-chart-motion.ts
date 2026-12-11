/** Motion helpers: Web Animations with a clock that tests and SSR can drive by hand. */
export interface ManualClock {
  /** Milliseconds ticked so far. */
  readonly time: number;
  /** Advances time and every animation bound to this clock. */
  tick(ms: number): void;
  /** Jumps to the end of every animation bound to this clock. */
  flush(): void;
  /** Animations and tweens that have not finished. */
  readonly pending: number;
  /** @internal */
  bind(task: ClockTask): void;
}

interface ClockTask {
  start: number;
  total: number;
  apply(elapsed: number): void;
  end(): void;
}

export function createManualClock(): ManualClock {
  let time = 0;
  const tasks = new Set<ClockTask>();
  const run = () => {
    for (const task of [...tasks]) {
      const elapsed = time - task.start;
      task.apply(Math.min(elapsed, task.total));
      if (elapsed >= task.total) {
        tasks.delete(task);
        task.end();
      }
    }
  };
  return {
    get time() {
      return time;
    },
    get pending() {
      return tasks.size;
    },
    tick(ms) {
      time += Math.max(0, ms);
      run();
    },
    flush() {
      const last = Math.max(0, ...[...tasks].map((t) => t.start + t.total));
      time = Math.max(time, last);
      run();
    },
    bind(task) {
      task.start = time;
      tasks.add(task);
      task.apply(0);
    },
  };
}

export interface MotionHost {
  clock(): ManualClock | undefined;
  reduced(): boolean;
}

export class Motion {
  constructor(private host: MotionHost) {}

  /**
   * Plays keyframes on `el`. Returns undefined when motion is off or the
   * element cannot animate. With a manual clock the animation is paused and
   * follows the clock.
   */
  play(
    el: Element,
    frames: Keyframe[],
    options: KeyframeAnimationOptions,
  ): Animation | undefined {
    if (this.host.reduced() || typeof el.animate !== 'function')
      return undefined;
    const clock = this.host.clock();
    const total = (options.delay ?? 0) + Number(options.duration ?? 0);
    if (!clock) return el.animate(frames, options);
    const animation = el.animate(frames, { ...options, fill: 'both' });
    animation.pause();
    clock.bind({
      start: 0,
      total,
      apply: (elapsed) => void (animation.currentTime = elapsed),
      end: () => animation.finish(),
    });
    return animation;
  }

  /** Calls `step(0..1)` over `ms`; instant when motion is off. */
  tween(ms: number, step: (progress: number) => void): void {
    if (this.host.reduced() || ms <= 0) {
      step(1);
      return;
    }
    const clock = this.host.clock();
    if (clock) {
      clock.bind({
        start: 0,
        total: ms,
        apply: (elapsed) => step(elapsed / ms),
        end: () => step(1),
      });
      return;
    }
    const begin = globalThis.performance?.now() ?? 0;
    const frame = () => {
      const progress = Math.min(
        1,
        ((globalThis.performance?.now() ?? 0) - begin) / ms,
      );
      step(progress);
      if (progress < 1) globalThis.requestAnimationFrame?.(frame);
    };
    if (globalThis.requestAnimationFrame)
      globalThis.requestAnimationFrame(frame);
    else step(1);
  }
}

export type ExitType = 'shrink' | 'fade' | 'shrinkFade' | 'slide' | 'none';

/** Keyframes of a bar that leaves; `horizontal` bars grow along x. */
export function exitFrames(
  type: ExitType,
  horizontal: boolean,
  shift = 0,
): Keyframe[] {
  const flat = horizontal ? 'scale(0, 1)' : 'scale(1, 0)';
  if (type === 'fade') return [{ opacity: 1 }, { opacity: 0 }];
  if (type === 'shrink') return [{ transform: 'none' }, { transform: flat }];
  if (type === 'slide')
    return [
      { transform: 'none', opacity: 1 },
      {
        transform: horizontal
          ? `translateY(${-shift}px)`
          : `translateX(${-shift}px)`,
        opacity: 0,
      },
    ];
  return [
    { transform: 'none', opacity: 1 },
    { transform: flat, opacity: 0 },
  ];
}

/** Value shown mid-count; integers stay integers while the target is one. */
export function countAt(from: number, to: number, progress: number): number {
  const value = from + (to - from) * progress;
  return Number.isInteger(from) && Number.isInteger(to)
    ? Math.round(value)
    : value;
}
