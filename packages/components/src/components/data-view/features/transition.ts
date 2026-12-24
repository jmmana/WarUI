/** Row animation between layouts and orders: loaded with `transition`. */
import type { DataViewHost } from '../data-view-host.js';

/** Notes where the rows are, before an update moves them. */
export function setFlip(host: DataViewHost): void {
  if (!isFlipEnabled(host)) return;
  const bounds = host.getBoundingClientRect();
  const first = new Map<Element, DOMRect>();
  for (const row of host.renderRoot.querySelectorAll(
    '.items > [data-war-row]',
  )) {
    if (first.size >= host.transitionMaxItems) break;
    const rect = row.getBoundingClientRect();
    if (rect.bottom >= bounds.top && rect.top <= bounds.bottom + 4000)
      first.set(row, rect);
  }
  host.flipFirst = first;
}
/** Returns whether rows move with an animation. */
function isFlipEnabled(host: DataViewHost): boolean {
  return (
    !host.testMode &&
    host.transition !== 'none' &&
    host.transitionDuration > 0 &&
    !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
}
/** Animates the rows from where they were to where they are. */
export function applyFlip(host: DataViewHost): void {
  const first = host.flipFirst;
  host.flipFirst = undefined;
  for (const run of host.flipRuns.splice(0)) run.cancel();
  if (!first?.size) return;
  const runs: Animation[] = [];
  for (const [row, before] of first) {
    if (!(row instanceof HTMLElement) || typeof row.animate !== 'function')
      continue;
    const after = row.getBoundingClientRect();
    const keyframes: Keyframe[] =
      host.transition === 'fade'
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [
            {
              transform: `translate(${before.left - after.left}px, ${before.top - after.top}px)`,
            },
            { transform: 'none' },
          ];
    runs.push(
      row.animate(keyframes, {
        duration: host.transitionDuration,
        easing: host.transitionEasing,
      }),
    );
  }
  if (!runs.length) return;
  host.flipRuns = runs;
  host.onTransitionStart?.();
  host.emit('transition-start', {});
  void Promise.allSettled(runs.map((run) => run.finished)).then(() => {
    if (host.flipRuns !== runs) return;
    host.flipRuns = [];
    host.onTransitionEnd?.();
    host.emit('transition-end', {});
  });
}
