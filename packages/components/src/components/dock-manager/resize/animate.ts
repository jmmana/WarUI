/** How a change of sizes moves, all optional. */
export interface AnimateOptions {
  animate?: boolean;
  duration?: number;
  easing?: string;
  /** Skip the movement for people who ask for less motion. On by default. */
  respectReducedMotion?: boolean;
}

/** The changes still moving, by split element, so a new one replaces them. */
const running = new WeakMap<HTMLElement, () => void>();

function isStill(view: Window, options: AnimateOptions): boolean {
  if (!options.animate || options.duration === 0) return true;
  return (
    options.respectReducedMotion !== false &&
    view.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
  );
}

/** True while the panes of a split are moving. */
export function isAnimating(split: HTMLElement | null): boolean {
  return !!split && running.has(split);
}

/** Ends a movement where it stands: a drag takes over from there. */
export function handleAnimationEnd(split: HTMLElement | null): boolean {
  const stop = split && running.get(split);
  stop?.();
  return !!stop;
}

/**
 * Makes the change that follows move its panes, and resolves when they stop.
 */
export function handleAnimation(
  split: HTMLElement | null,
  cells: readonly HTMLElement[],
  options: AnimateOptions,
  change: () => unknown,
): Promise<void> {
  const view = split?.ownerDocument.defaultView;
  handleAnimationEnd(split);
  if (!split || !view || isStill(view, options)) {
    change();
    return Promise.resolve();
  }
  const duration = options.duration ?? 200;
  const transition = `flex ${duration}ms ${options.easing ?? 'ease'}`;
  return new Promise((resolve) => {
    const stop = (): void => {
      view.clearTimeout(timer);
      running.delete(split);
      for (const cell of cells) {
        // WebKit keeps a transition running after its property is taken away.
        cell.getAnimations?.().forEach((animation) => animation.cancel());
        cell.style.transition = '';
      }
      resolve();
    };
    const timer = view.setTimeout(stop, duration);
    running.set(split, stop);
    for (const cell of cells) cell.style.transition = transition;
    change();
  });
}
