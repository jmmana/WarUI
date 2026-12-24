import type { WarDockManager } from '../war-dock-manager.js';
import { getShares, getSplitId, getSplits } from './model.js';
import { syncPolicies } from './policy.js';
import { getResizeHost } from './session.js';

/** Sends `war-container-resize` when the dock changes size, once per frame. */
export function syncContainer(host: WarDockManager): () => void {
  const view = host.ownerDocument.defaultView;
  if (!view?.ResizeObserver) return () => undefined;
  const measure = (): string => {
    const rect = host.getBoundingClientRect();
    return rect.width || rect.height ? `${rect.width}x${rect.height}` : '';
  };
  // The size now is the one a later change is compared with.
  let size = measure();
  let frame = 0;
  const apply = syncPolicies(host);
  const emit = (): void => {
    frame = 0;
    const rect = host.getBoundingClientRect();
    const next = measure();
    if (next === size) return;
    const first = size === '';
    size = next;
    apply();
    if (first) return;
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
  };
  const observer = new view.ResizeObserver(() => {
    frame ||= view.requestAnimationFrame(emit);
  });
  observer.observe(host);
  return () => {
    observer.disconnect();
    view.cancelAnimationFrame(frame);
  };
}
