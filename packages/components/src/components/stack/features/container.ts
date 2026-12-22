import { watchContainerWidth } from '../stack-container-observer.js';
import type { StackHost } from '../stack-host.js';

/** Follows the width of the parent, for `responsive-basis="container"`. */
export function syncContainerObserver(host: StackHost): void {
  const done = host.stopObserving || host.containerWidth !== null;
  if (done || host.responsiveBasis !== 'container') return;
  const target = host.isConnected ? host.parentElement : null;
  if (!target) return;
  const measured = target.clientWidth;
  if (measured > 0) host.containerWidth = measured;
  const stop = watchContainerWidth(target, host.containerWidth, (width) => {
    host.containerWidth = width;
  });
  if (!stop) return;
  host.stopObserving = stop;
  host.disposables.add(stop);
}
