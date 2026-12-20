import { html, nothing } from 'lit';
import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import type { WarVirtualScrollerTemplateResult } from './virtual-scroller-public-types.js';
import { handleContent } from './virtual-scroller-search.js';

/** Executes renderBottomPin for WarVirtualScroller. */
export function renderBottomPin(host: VirtualScrollerHost): WarVirtualScrollerTemplateResult | typeof nothing {
  if (!host.rows || !host.pinLast || !host.rows.length) return nothing;
  const index = host.rows.length - 1;
  return handleBottomPinned(host)
    ? html`<div class="stickybottom" part="sticky-bottom">
        <div class="pin" data-index=${index} data-pinned>
          ${handleContent(host, index, false)}
        </div>
      </div>`
    : nothing;
}

/** Executes bottomPinned for WarVirtualScroller. */
export function handleBottomPinned(host: VirtualScrollerHost): boolean {
  if (!host.rows || !host.pinLast || !host.rows.length) return false;
  if (host.pinLastMode === 'always') return true;
  const natural =
    host.offsetOf(host.rows.length - 1) + host.sizeOf(host.rows.length - 1);
  return (
    natural > host.scrollOffset + host.viewportSize - host.stickyOffsetBottom
  );
}
