import type { FabHost } from './fab-host.js';

/** Executes watchSize for WarFab. */
export function syncSizeObserver(host: FabHost): void {
  host.resizer?.disconnect();
  host.resizer = undefined;
  const limit = host.collapseBelow ?? 0;
  const box = host.parentElement;
  if (!(limit > 0) || !box || typeof ResizeObserver !== 'function') {
    if (host.isNarrow) {
      host.isNarrow = false;
      host.requestUpdate();
    }
    return;
  }
  host.resizer = new ResizeObserver(([entry]) => {
    const width = entry?.contentRect.width ?? 0;
    // A hidden container measures zero: keep the last answer.
    if (!width || width < limit === host.isNarrow) return;
    host.isNarrow = width < limit;
    host.requestUpdate();
  });
  host.resizer.observe(box);
}
