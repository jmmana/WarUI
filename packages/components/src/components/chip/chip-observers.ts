// Shared size and visibility observers: loaded with `lazy-parts` or `resize-mode`.
import { createSharedObservers } from '../../base/reliability-kit.js';
import { closeChipObservers } from './chip-runtime.js';
import { setChipObserverStats } from './chip-reliability.js';
import type { WarChipHost } from './chip-host.js';

type SharedObservers = ReturnType<typeof createSharedObservers>;

let sharedObservers: SharedObservers | undefined;

// Made on first use: a call at module level would keep this file in the first load.
const getSharedObservers = (): SharedObservers => {
  if (!sharedObservers) {
    sharedObservers = createSharedObservers();
    setChipObserverStats(sharedObservers.stats);
  }
  return sharedObservers;
};

/** Observes container size through one `ResizeObserver` shared by all `war-chip` instances. */
function handleChipSizeWatch(
  ...args: Parameters<SharedObservers['observeSize']>
): () => void {
  return getSharedObservers().observeSize(...args);
}

/** Observes visibility through one `IntersectionObserver` shared by all `war-chip` instances. */
function handleChipVisibilityWatch(
  ...args: Parameters<SharedObservers['observeVisibility']>
): () => void {
  return getSharedObservers().observeVisibility(...args);
}

export {
  handleChipSizeWatch as observeChipSize,
  handleChipVisibilityWatch as observeChipVisibility,
};

/** Apply chip observers to a chip that is still connected. */
export function applyChipObservers(host: WarChipHost): void {
  closeChipObservers(host);
  // The chip may have left the page while this code loaded.
  if (!host.isConnected) return;
  if (host.lazyParts && !host.partsReady) {
    host.stopVisible = handleChipVisibilityWatch(host, (visible) => {
      if (visible) {
        host.partsObserved = true;
        host.partsReady = true;
        host.stopVisible?.();
        host.stopVisible = undefined;
      }
    });
    if (host.partsReady) {
      host.stopVisible?.();
      host.stopVisible = undefined;
    }
  }
  if (host.resizeMode === 'observe' || host.resizeMode === 'adapt') {
    host.stopSize = handleChipSizeWatch(host, (size) => {
      // Hidden containers report 0x0 and perform no work.
      if (size.width === 0 && size.height === 0) return;
      if (
        host.lastSize &&
        host.lastSize.width === size.width &&
        host.lastSize.height === size.height
      ) {
        return;
      }
      host.lastSize = size;
      host.compact =
        host.resizeMode === 'adapt' &&
        host.minSize > 0 &&
        size.width < host.minSize;
    });
  }
}
