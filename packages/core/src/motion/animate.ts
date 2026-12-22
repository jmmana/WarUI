import {
  onReducedMotionChange,
  prefersReducedMotion,
} from './reduced-motion.js';
import {
  resolveMotionDuration,
  resolveMotionEasing,
  type MotionDuration,
  type MotionEasing,
} from './tokens.js';

export interface AnimateOptions {
  from: number;
  to: number;
  onUpdate: (value: number, progress: number) => void;
  /** Default `normal`. */
  duration?: MotionDuration;
  /** Default `standard`. */
  easing?: MotionEasing;
  /** Milliseconds before the first value. */
  delay?: number;
  /** Starts again from `from` until cancelled. */
  repeat?: boolean;
  /** Aborting it cancels the animation. */
  signal?: AbortSignal;
  /** Where the motion tokens are read; default the document root. */
  element?: Element;
  /** Forces reduced or full motion; default follows the system setting. */
  reducedMotion?: boolean;
}

export interface AnimationHandle {
  /** True when the end value was reached, false when cancelled. */
  readonly finished: Promise<boolean>;
  cancel(): void;
  pause(): void;
  play(): void;
  /** Playback rate, 1 by default. */
  speed: number;
}

interface Run {
  options: AnimateOptions;
  duration: number;
  ease(progress: number): number;
  elapsed: number;
  last: number | undefined;
  frame: number;
  paused: boolean;
  done: boolean;
  speed: number;
  cleanups: (() => void)[];
  resolve(completed: boolean): void;
  reject(error: unknown): void;
}

/** Stops the frame loop and removes every listener, once. */
function release(run: Run): boolean {
  if (run.done) return false;
  run.done = true;
  if (run.frame) cancelAnimationFrame(run.frame);
  for (const cleanup of run.cleanups) cleanup();
  return true;
}

/** Sends one value to the caller; a throwing callback rejects the animation. */
function emit(run: Run, progress: number): boolean {
  const { from, to, onUpdate } = run.options;
  const eased = progress >= 1 ? 1 : run.ease(progress);
  const value = progress >= 1 ? to : from + (to - from) * eased;
  try {
    onUpdate(value, progress);
    return true;
  } catch (error) {
    if (release(run)) run.reject(error);
    return false;
  }
}

/** Jumps to the end value and resolves. */
function complete(run: Run): void {
  if (!run.done && emit(run, 1) && release(run)) run.resolve(true);
}

/** Advances one frame and asks for the next one. */
function tick(run: Run, now: number): void {
  run.frame = 0;
  if (run.done || run.paused) return;
  if (run.last !== undefined) run.elapsed += (now - run.last) * run.speed;
  run.last = now;
  if (run.elapsed >= run.duration && !run.options.repeat) return complete(run);
  if (run.elapsed >= 0) {
    const progress = (run.elapsed % run.duration) / run.duration;
    if (!emit(run, progress)) return;
  }
  schedule(run);
}

/** Requests the next frame unless one is pending or the run is over. */
function schedule(run: Run): void {
  if (run.done || run.paused || run.frame) return;
  run.frame = requestAnimationFrame((now) => tick(run, now));
}

/** Connects the abort signal and the reduced-motion setting to the run. */
function watch(run: Run): void {
  const { signal, reducedMotion } = run.options;
  if (signal) {
    const abort = () => release(run) && run.resolve(false);
    signal.addEventListener('abort', abort);
    run.cleanups.push(() => signal.removeEventListener('abort', abort));
  }
  if (reducedMotion === undefined)
    run.cleanups.push(
      onReducedMotionChange((reduced) => reduced && complete(run)),
    );
}

/** Starts the run, or ends it at once when nothing should move. */
function start(run: Run): void {
  if (run.options.signal?.aborted) {
    if (release(run)) run.resolve(false);
    return;
  }
  const reduced = run.options.reducedMotion ?? prefersReducedMotion();
  const still = reduced || !run.duration;
  if (still || typeof requestAnimationFrame !== 'function') {
    complete(run);
    return;
  }
  watch(run);
  schedule(run);
}

/** The controls handed to the caller. */
function controls(run: Run, finished: Promise<boolean>): AnimationHandle {
  return {
    finished,
    cancel: () => {
      if (release(run)) run.resolve(false);
    },
    pause: () => {
      run.paused = true;
      if (run.frame) cancelAnimationFrame(run.frame);
      run.frame = 0;
      run.last = undefined;
    },
    play: () => {
      run.paused = false;
      schedule(run);
    },
    get speed() {
      return run.speed;
    },
    set speed(value: number) {
      run.speed = Math.max(0, value || 0);
    },
  };
}

/** Tweens a number with the motion tokens; reduced motion jumps to the end. */
export function animate(options: AnimateOptions): AnimationHandle {
  let resolve!: (completed: boolean) => void;
  let reject!: (error: unknown) => void;
  const finished = new Promise<boolean>((yes, no) => {
    resolve = yes;
    reject = no;
  });
  const run: Run = {
    options,
    duration: resolveMotionDuration(options.duration, options.element),
    ease: resolveMotionEasing(options.easing, options.element),
    elapsed: -Math.max(0, options.delay ?? 0),
    last: undefined,
    frame: 0,
    paused: false,
    done: false,
    speed: 1,
    cleanups: [],
    resolve,
    reject,
  };
  start(run);
  return controls(run, finished);
}
