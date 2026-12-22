/** Fade of a changed title or description, for `animate-content`. */
import type { EmptyStateHost } from '../empty-state-host.js';

/** Animates the fields that changed, or cancels the animations when they are off. */
export function applyFeedAnimation(
  host: EmptyStateHost,
  changed: Map<PropertyKey, unknown>,
): void {
  if (!host.animateContent || host.paused || host.motion === 'reduce') {
    host.clearFeedAnimations();
  } else if (
    host.isConnected &&
    host.ownerDocument.visibilityState !== 'hidden' &&
    (host.motion === 'full' ||
      !host.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      ).matches)
  ) {
    for (const field of ['title', 'description']) {
      if (
        !host.hasUpdated ||
        !changed.has(field) ||
        changed.get(field) === undefined
      )
        continue;
      const element = host.renderRoot.querySelector(`[part="${field}"]`);
      if (!element?.animate) continue;
      host.feedAnimations.get(element)?.cancel();
      const animation = element.animate(
        [{ opacity: 0.65 }, { opacity: 1 }],
        120,
      );
      host.feedAnimations.set(element, animation);
      void animation.finished.then(
        () => {
          if (host.feedAnimations.get(element) === animation)
            host.feedAnimations.delete(element);
        },
        () => {},
      );
    }
  }
}

/** Resets enumerated layout and appearance properties that hold unsupported values. */
