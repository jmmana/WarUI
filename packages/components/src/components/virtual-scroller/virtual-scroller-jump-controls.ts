import { html, nothing } from 'lit';
import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import type { WarVirtualScrollerTemplateResult } from './virtual-scroller-public-types.js';
import type { WarVirtualScrollerResult, WarVirtualScrollerScrollOptions } from './virtual-scroller-scroll.js';
import { setScroll } from './virtual-scroller-scroll-tracking.js';
import { formatToPhysicalOffset } from './virtual-scroller-physical-offsets.js';
import { handleIndexTarget } from './virtual-scroller-scroll-animation.js';

/** Executes jumpToFirstUnread for WarVirtualScroller. */
export function handleJumpToFirstUnread(host: VirtualScrollerHost, options: WarVirtualScrollerScrollOptions = {},): Promise<WarVirtualScrollerResult> {
  return host.scrollToKey(host.firstUnread, options);
}

/** Executes jumpTo for WarVirtualScroller. */
export function handleJumpTo(host: VirtualScrollerHost, index: number): void {
  setScroll(host, formatToPhysicalOffset(host, handleIndexTarget(host, index, { align: host.initialAlign }).offset));
}

/** Executes jumpEdges for WarVirtualScroller. */
export function handleJumpEdges(host: VirtualScrollerHost): void {
  const limit = Math.max(0, host.jumpThreshold) * host.viewportSize;
  const toEnd = host.getTotalSize() - host.viewportSize - host.scrollOffset;
  const show = (now: boolean, distance: number, wanted: boolean) =>
    wanted && distance > (now ? limit - 8 : limit);
  const next = {
    top: show(host.jump.top, host.scrollOffset, host.jumpTop),
    bottom: show(host.jump.bottom, toEnd, host.jumpBottom),
  };
  for (const direction of ['top', 'bottom'] as const)
    if (next[direction] !== host.jump[direction]) {
      host.jump[direction] = next[direction];
      host.send('jumpcontrolchange', { direction, visible: next[direction] });
      host.requestUpdate();
    }
}

/** Executes activateJump for WarVirtualScroller. */
export function handleActivateJump(host: VirtualScrollerHost, direction: 'top' | 'bottom'): void {
  const options = { behavior: host.jumpBehavior };
  if (direction === 'top') void host.scrollToStart(options);
  else void host.scrollToEnd(options);
}

/** Executes renderJump for WarVirtualScroller. */
export function renderJump(host: VirtualScrollerHost, direction: 'top' | 'bottom',): WarVirtualScrollerTemplateResult | typeof nothing {
  const visible = host.jump[direction];
  const activate = () => handleActivateJump(host, direction);
  if (host.renderJumpControl)
    return (direction === 'top' ? host.jumpTop : host.jumpBottom)
      ? html`<div
          class="jump"
          part=${`jump-${direction}`}
          data-direction=${direction}
          ?hidden=${!visible}
        >
          ${host.renderJumpControl({ direction, visible, activate })}
        </div>`
      : nothing;
  return visible
    ? html`<button
        type="button"
        class="jump"
        part=${`jump-${direction}`}
        data-direction=${direction}
        aria-label=${
          host.messages?.[`jump-${direction}`] ??
          (direction === 'top' ? 'Jump to top' : 'Jump to bottom')
        }
        @click=${activate}
      >
        ${direction === 'top' ? '↑' : '↓'}
      </button>`
    : nothing;
}
