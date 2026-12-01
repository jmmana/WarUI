import { type PresentationMode } from './presentation-policy.js';

export type TransitionKind = 'none' | 'fade' | 'scale' | 'slide';
export type TransitionPhase = 'enter' | 'exit';
export type TransitionState = 'closed' | 'opening' | 'open' | 'closing';

export interface TransitionOptions {
  /** Defaults to 'fade'. */
  transition?: TransitionKind;
  /** Milliseconds. Defaults to 160. 0 behaves like 'none'. */
  transitionDuration?: number;
  /** Defaults to true. */
  respectReducedMotion?: boolean;
  /** Called when the enter animation completes. */
  afterOpen?: () => void;
  /** Called after the exit animation completed and the node was removed. */
  afterClose?: () => void;
}

export interface ResolvedTransition {
  kind: TransitionKind;
  duration: number;
}

export const DEFAULT_TRANSITION_DURATION = 160;
/** Extra time before the timeout fallback forces the end state. */
const FALLBACK_GRACE_MS = 50;
const REDUCED_MOTION_MAX_MS = 1;

/**
 * Applies reduced motion. Slide and scale become a fade of at most 1ms, so no
 * transform animation runs. Duration 0 and 'none' both resolve to 'none'.
 */
export function resolveTransition(
  options: TransitionOptions,
  prefersReducedMotion: boolean,
): ResolvedTransition {
  let kind = options.transition ?? 'fade';
  const requested = options.transitionDuration ?? DEFAULT_TRANSITION_DURATION;
  let duration = Number.isFinite(requested)
    ? Math.max(0, requested)
    : DEFAULT_TRANSITION_DURATION;
  if ((options.respectReducedMotion ?? true) && prefersReducedMotion) {
    if (kind === 'slide' || kind === 'scale') kind = 'fade';
    duration = Math.min(duration, REDUCED_MOTION_MAX_MS);
  }
  if (kind === 'none' || duration <= 0) return { kind: 'none', duration: 0 };
  return { kind, duration };
}

function slideOffset(mode: PresentationMode): string {
  if (mode === 'sheet') return 'translateY(100%)';
  if (mode === 'drawer') return 'translateX(100%)';
  return 'translateY(-8px)';
}

/** Keyframes for one phase. Only 'scale' and 'slide' use transforms. */
export function transitionKeyframes(
  kind: TransitionKind,
  phase: TransitionPhase,
  mode: PresentationMode,
): Keyframe[] {
  if (kind === 'none') return [];
  const hidden: Keyframe =
    kind === 'fade'
      ? { opacity: 0 }
      : kind === 'scale'
        ? { opacity: 0, transform: 'scale(0.96)' }
        : { transform: slideOffset(mode) };
  const shown: Keyframe =
    kind === 'fade'
      ? { opacity: 1 }
      : kind === 'scale'
        ? { opacity: 1, transform: 'none' }
        : { transform: 'none' };
  return phase === 'enter' ? [hidden, shown] : [shown, hidden];
}

export interface TransitionHooks {
  /** The element that is animated. */
  target: () => Pick<HTMLElement, 'animate'> | undefined;
  /**
   * Adds the node. Called synchronously at the start of the open animation, so
   * move focus here and not in afterOpen.
   */
  mount: () => void;
  /** Removes the node after the exit animation. */
  unmount: () => void;
  options: () => TransitionOptions;
  mode?: () => PresentationMode;
  prefersReducedMotion?: () => boolean;
}

function systemPrefersReducedMotion(): boolean {
  return (
    typeof globalThis.matchMedia === 'function' &&
    globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Runs enter and exit animations. Reopening during an exit (or closing during
 * an enter) reverses the running animation, so the node is never duplicated.
 * A timeout guarantees the end state when the tab is hidden mid-animation.
 */
export class TransitionController {
  private current: TransitionState = 'closed';
  private animation?: Animation;
  private timer?: ReturnType<typeof setTimeout>;
  private token = 0;

  constructor(private readonly hooks: TransitionHooks) {}

  get state(): TransitionState {
    return this.current;
  }

  open(): void {
    if (this.current === 'open' || this.current === 'opening') return;
    if (this.current === 'closing') {
      this.retarget('enter');
      return;
    }
    this.hooks.mount();
    this.start('enter');
  }

  close(): void {
    if (this.current === 'closed' || this.current === 'closing') return;
    if (this.current === 'opening') {
      this.retarget('exit');
      return;
    }
    this.start('exit');
  }

  /** Stops timers and animations without calling any hooks. */
  dispose(): void {
    this.token++;
    clearTimeout(this.timer);
    this.timer = undefined;
    if (this.animation) {
      this.animation.onfinish = null;
      this.animation.cancel();
      this.animation = undefined;
    }
  }

  private resolved(): ResolvedTransition {
    return resolveTransition(
      this.hooks.options(),
      (this.hooks.prefersReducedMotion ?? systemPrefersReducedMotion)(),
    );
  }

  private start(phase: TransitionPhase): void {
    this.current = phase === 'enter' ? 'opening' : 'closing';
    const { kind, duration } = this.resolved();
    const element = this.hooks.target();
    if (kind === 'none' || !element || typeof element.animate !== 'function') {
      this.complete(phase);
      return;
    }
    const animation = element.animate(
      transitionKeyframes(kind, phase, this.hooks.mode?.() ?? 'modal'),
      { duration, easing: 'ease-out', fill: 'both' },
    );
    this.animation = animation;
    this.watch(phase, animation, duration);
  }

  private retarget(phase: TransitionPhase): void {
    const animation = this.animation;
    if (!animation) {
      this.start(phase);
      return;
    }
    this.current = phase === 'enter' ? 'opening' : 'closing';
    animation.reverse();
    this.watch(phase, animation, this.resolved().duration);
  }

  private watch(
    phase: TransitionPhase,
    animation: Animation,
    duration: number,
  ): void {
    clearTimeout(this.timer);
    const token = ++this.token;
    const done = (): void => {
      if (token === this.token) this.complete(phase);
    };
    animation.onfinish = done;
    this.timer = setTimeout(done, duration + FALLBACK_GRACE_MS);
  }

  private complete(phase: TransitionPhase): void {
    this.dispose();
    if (phase === 'enter') {
      this.current = 'open';
      this.hooks.options().afterOpen?.();
    } else {
      this.hooks.unmount();
      this.current = 'closed';
      this.hooks.options().afterClose?.();
    }
  }
}