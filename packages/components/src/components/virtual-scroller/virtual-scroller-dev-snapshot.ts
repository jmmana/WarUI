import * as devKit from './virtual-scroller-dev.js';
import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import { getView } from './virtual-scroller-viewport-metrics.js';
import { setScroll } from './virtual-scroller-scroll-tracking.js';

/** Executes exportDebugSnapshot for WarVirtualScroller. */
export function formatExportDebugSnapshot(host: VirtualScrollerHost, options: { includeItems?: boolean } = {},): devKit.WarDebugSnapshot {
  const range = host.getVisibleRange();
  return {
    snapshotVersion: 1,
    count: host.totalItems,
    itemSize: host.itemSize,
    overscan: host.overscan,
    height: host.height,
    scrollOffset: host.scrollOffset,
    orientation: host.orientation,
    range: { start: range.start, end: range.end },
    sizes: [...host.measured],
    ...(options.includeItems ? { items: [...(host.items ?? [])] } : {}),
  };
}

/** Executes copyDiagnostics for WarVirtualScroller. */
export async function handleCopyDiagnostics(host: VirtualScrollerHost): Promise<string> {
  const text = JSON.stringify(
    {
      tag: 'war-virtual-scroller',
      capabilities: host.getCapabilities(),
      target: host.targetKind,
      renderMode: host.renderMode,
      orientation: host.orientationNow || null,
      items: host.totalItems,
      metrics: host.getMetrics(),
    },
    null,
    2,
  );
  try {
    await getView(host).navigator?.clipboard?.writeText(text);
  } catch {
    /* the text is returned either way */
  }
  return text;
}

/** Executes importDebugSnapshot for WarVirtualScroller. */
export function handleImportDebugSnapshot(host: VirtualScrollerHost, data: unknown): void {
  const snapshot = devKit.readDebugSnapshot(data);
  host.itemSize = snapshot.itemSize;
  host.overscan = snapshot.overscan;
  host.height = snapshot.height;
  host.orientation = snapshot.orientation as 'vertical' | 'horizontal';
  host.items =
    snapshot.items ?? Array.from({ length: snapshot.count }, (_, i) => i);
  host.measured = new Map(snapshot.sizes);
  host.axisKey = '';
  host.requestUpdate();
  void host.updateComplete.then(() => setScroll(host, snapshot.scrollOffset));
}

/** Executes getDebugSnapshot for WarVirtualScroller. */
export function getDebugSnapshot(host: VirtualScrollerHost): Record<string, unknown> {
  return {
    range: host.getVisibleRange(),
    stats: host.getStats(),
    cache: host.getCacheStats(),
    scroll: host.scrollOffset,
    total: host.getTotalSize(),
  };
}
