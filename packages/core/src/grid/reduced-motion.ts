const QUERY = '(prefers-reduced-motion: reduce)';

/** True when the user asked for less motion. Safe on the server (returns false). */
export function prefersReducedMotion(
  win: Pick<Window, 'matchMedia'> | undefined = typeof window === 'undefined'
    ? undefined
    : window,
): boolean {
  return win?.matchMedia?.(QUERY).matches ?? false;
}

/** Subscribes to changes of the preference. Returns an unsubscribe function. */
export function onReducedMotionChange(
  listener: (reduced: boolean) => void,
  win: Pick<Window, 'matchMedia'> | undefined = typeof window === 'undefined'
    ? undefined
    : window,
): () => void {
  const query = win?.matchMedia?.(QUERY);
  if (!query) return () => undefined;
  const handler = (event: MediaQueryListEvent) => listener(event.matches);
  query.addEventListener('change', handler);
  return () => query.removeEventListener('change', handler);
}

/** Scroll behaviour to pass to scrollTo: smooth only when motion is allowed. */
export function resolveScrollBehavior(
  requested: 'smooth' | 'instant' | 'auto' = 'auto',
  reduced = prefersReducedMotion(),
): 'smooth' | 'instant' {
  return requested === 'smooth' && !reduced ? 'smooth' : 'instant';
}

/** Duration for a transition: 0 when motion is reduced. */
export function motionDuration(
  ms: number,
  reduced = prefersReducedMotion(),
): number {
  return reduced ? 0 : Math.max(0, ms);
}

/** Flash animation helpers fall back to a static outline when motion is reduced. */
export function flashStyle(
  reduced = prefersReducedMotion(),
): 'animation' | 'outline' {
  return reduced ? 'outline' : 'animation';
}
