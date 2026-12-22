/** Compact layout below `min-size`, for `resize-mode="compact"`. */
import { clamp } from '../../../base/variants.js';
import { observeEmptyStateSize } from '../reliability-resize.js';
import type { EmptyStateHost } from '../empty-state-host.js';

/** Observes the width of a connected host that asks for the compact layout. */
export function handleCompactResize(host: EmptyStateHost): void {
  if (host.resizeMode !== 'compact' || !host.isConnected) return;
  const threshold = clamp(host.minSize ?? 320, 1, 2000, 320);
  host.stopResize = observeEmptyStateSize(host, (entry) => {
    if (entry.contentRect.width > 0 && entry.contentRect.height > 0) {
      host.compact = entry.contentRect.width < threshold;
    }
  });
}
