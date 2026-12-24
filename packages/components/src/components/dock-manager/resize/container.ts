import type { WarDockManager } from '../war-dock-manager.js';
import { getShares, getSplitId, getSplits } from './model.js';
import { syncPolicies } from './policy.js';
import { getResizeHost } from './session.js';

/** Tells the app the new size of the dock and the shares of its splits. */
function emitContainerResize(host: WarDockManager, rect: DOMRect): void {
  const splits = getSplits(getResizeHost(host).current);
  host.dispatchEvent(
    new CustomEvent('war-container-resize', {
      bubbles: true,
      composed: true,
      detail: {
        source: 'container',
        width: rect.width,
        height: rect.height,
        splits: splits.map((node, order) => ({
          splitId: getSplitId(node, order),
          sizes: getShares(node),
        })),
      },
    }),
  );
}

/** What the controller asks of the container watcher. */
export interface ContainerWatch {
  /** After an update: keeps the sizes that resize policies start from. */
  record(): void;
  stop(): void;
}

/** Sends `war-container-resize` when the dock changes size, once per frame. */
export function syncContainer(host: WarDockManager): ContainerWatch {
  const view = host.ownerDocument.defaultView;
  if (!view?.ResizeObserver)
    return { record: () => undefined, stop: () => undefined };
  const measure = (): string => {
    const rect = host.getBoundingClientRect();
    return rect.width || rect.height ? `${rect.width}x${rect.height}` : '';
  };
  // The size now is the one a later change is compared with.
  let size = measure();
  let frame = 0;
  const policies = syncPolicies(host);
  const emit = (): void => {
    frame = 0;
    const rect = host.getBoundingClientRect();
    const next = measure();
    if (next === size) return;
    const first = size === '';
    size = next;
    policies.apply();
    if (!first) emitContainerResize(host, rect);
  };
  const observer = new view.ResizeObserver(() => {
    frame ||= view.requestAnimationFrame(emit);
  });
  observer.observe(host);
  return {
    record() {
      // A change not seen yet must still be compared with the old sizes.
      if (measure() === size) policies.record();
    },
    stop() {
      observer.disconnect();
      view.cancelAnimationFrame(frame);
    },
  };
}
