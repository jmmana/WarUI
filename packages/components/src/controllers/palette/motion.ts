export type PaletteAnimation = 'none' | 'fade' | 'scale' | 'slide-down';
export type PaletteState = 'opening' | 'open' | 'closing' | 'closed';

/** Extra time after the configured duration before the fallback completes the transition. */
const FALLBACK_MS = 50;

const split = (value: string | undefined): string[] =>
  value?.split(/\s+/).filter(Boolean) ?? [];

/**
 * Pure CSS presets driven by data-state and data-animation. Override the
 * --war-palette-* custom properties to restyle them.
 */
export const paletteMotionCss = `
@keyframes war-palette-fade-in { from { opacity: 0; } }
@keyframes war-palette-fade-out { to { opacity: 0; } }
@keyframes war-palette-scale-in { from { opacity: 0; transform: scale(var(--war-palette-scale-from, 0.96)); } }
@keyframes war-palette-scale-out { to { opacity: 0; transform: scale(var(--war-palette-scale-from, 0.96)); } }
@keyframes war-palette-slide-in { from { opacity: 0; transform: translateY(var(--war-palette-slide-distance, -0.75rem)); } }
@keyframes war-palette-slide-out { to { opacity: 0; transform: translateY(var(--war-palette-slide-distance, -0.75rem)); } }
[data-animation='fade'][data-state='opening'] { animation: war-palette-fade-in var(--war-palette-duration, 150ms) var(--war-palette-easing, ease-out) both; }
[data-animation='fade'][data-state='closing'] { animation: war-palette-fade-out var(--war-palette-duration, 150ms) var(--war-palette-easing, ease-in) both; }
[data-animation='scale'][data-state='opening'] { animation: war-palette-scale-in var(--war-palette-duration, 150ms) var(--war-palette-easing, ease-out) both; }
[data-animation='scale'][data-state='closing'] { animation: war-palette-scale-out var(--war-palette-duration, 150ms) var(--war-palette-easing, ease-in) both; }
[data-animation='slide-down'][data-state='opening'] { animation: war-palette-slide-in var(--war-palette-duration, 150ms) var(--war-palette-easing, ease-out) both; }
[data-animation='slide-down'][data-state='closing'] { animation: war-palette-slide-out var(--war-palette-duration, 150ms) var(--war-palette-easing, ease-in) both; }
@media (prefers-reduced-motion: reduce) { [data-animation][data-state] { animation: none; } }
`;

/**
 * Drives data-state (opening, open, closing, closed) on an element and waits
 * for animationend or transitionend, with a timeout fallback, before settling.
 */
export class PaletteMotion {
  animation: PaletteAnimation = 'fade';
  /** Duration in milliseconds. Ignored (treated as 0) under reduced motion. */
  animationDuration = 150;
  enterClass?: string;
  exitClass?: string;
  /** Behaves as if prefers-reduced-motion were set, regardless of the OS setting. */
  forceReducedMotion = false;

  private current: PaletteState = 'closed';
  private pending?: Promise<boolean>;
  private cancel?: () => void;

  constructor(
    private readonly element: HTMLElement,
    private readonly onChange?: (state: PaletteState) => void,
  ) {
    element.setAttribute('data-state', 'closed');
  }

  get state(): PaletteState {
    return this.current;
  }

  get reducedMotion(): boolean {
    if (this.forceReducedMotion) return true;
    const view = this.element.ownerDocument.defaultView;
    return (
      typeof view?.matchMedia === 'function' &&
      view.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  /** Effective duration in milliseconds. */
  get duration(): number {
    return this.reducedMotion ? 0 : Math.max(0, this.animationDuration);
  }

  /** Resolves true when open, or false if the transition was reversed first. */
  enter(): Promise<boolean> {
    if (this.current === 'open') return Promise.resolve(true);
    if (this.current === 'opening' && this.pending) return this.pending;
    return this.play('opening', 'open', this.enterClass, this.exitClass);
  }

  /** Resolves true when closed, or false if the transition was reversed first. */
  exit(): Promise<boolean> {
    if (this.current === 'closed') return Promise.resolve(true);
    if (this.current === 'closing' && this.pending) return this.pending;
    return this.play('closing', 'closed', this.exitClass, this.enterClass);
  }

  destroy(): void {
    this.cancel?.();
    this.element.classList.remove(
      ...split(this.enterClass),
      ...split(this.exitClass),
    );
    this.element.removeAttribute('data-state');
    this.element.removeAttribute('data-animation');
  }

  private set(state: PaletteState): void {
    this.current = state;
    this.element.setAttribute('data-state', state);
    this.onChange?.(state);
  }

  private play(
    transient: PaletteState,
    settled: PaletteState,
    add: string | undefined,
    remove: string | undefined,
  ): Promise<boolean> {
    this.cancel?.();
    const element = this.element;
    const added = split(add);
    const duration = this.duration;
    element.classList.remove(...split(remove));
    element.classList.add(...added);
    element.style.setProperty('--war-palette-duration', `${duration}ms`);
    element.setAttribute('data-animation', this.animation);
    this.set(transient);
    const animated =
      duration > 0 && (this.animation !== 'none' || added.length > 0);

    const promise = new Promise<boolean>((resolve) => {
      let timer: ReturnType<typeof setTimeout> | undefined;
      const stop = (): void => {
        clearTimeout(timer);
        element.removeEventListener('animationend', onEnd);
        element.removeEventListener('transitionend', onEnd);
        this.cancel = undefined;
      };
      const complete = (): void => {
        stop();
        element.classList.remove(...added);
        this.set(settled);
        resolve(true);
      };
      const onEnd = (event: Event): void => {
        if (event.target === element) complete();
      };
      this.cancel = () => {
        stop();
        resolve(false);
      };
      if (!animated) {
        complete();
        return;
      }
      element.addEventListener('animationend', onEnd);
      element.addEventListener('transitionend', onEnd);
      // Covers display:none ancestors, where no animation event ever fires.
      timer = setTimeout(complete, duration + FALLBACK_MS);
    });
    this.pending = promise;
    return promise;
  }
}