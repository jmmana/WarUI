import { html } from 'lit';
import { virtualScrollerText } from './virtual-scroller-a11y.js';
import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import type { WarVirtualScrollerTemplateResult } from './virtual-scroller-public-types.js';
import { handleDefaultText } from './virtual-scroller-masonry.js';
import { getPageBase, handleCollated, handleKnownTotal } from './virtual-scroller-data-source.js';
import { handleVoice } from './virtual-scroller-announcements.js';
import { handleHeaderContent } from './virtual-scroller-sticky-headers.js';
import { handleFooterContent } from './virtual-scroller-render-states.js';
import { handleNodeContent } from './virtual-scroller-tree-nodes.js';
import { handleKeyOf } from './virtual-scroller-physical-offsets.js';
import { handleI18nWarn } from './virtual-scroller-dev-diagnostics.js';
import { handleRangeOf } from './virtual-scroller-size-layout.js';

/** Handles onSearchInput callback for WarVirtualScroller. */
export function handleSearchInput(host: VirtualScrollerHost, event: Event): void {
  const query = (event.target as HTMLInputElement).value.trim();
  const collator = new Intl.Collator(host.language, { sensitivity: 'base' });
  let first = -1;
  host.found = 0;
  if (query)
    for (let i = 0; i < host.totalItems; i++) {
      const text =
        host.getItemText?.(host.itemAt(i), i) ?? handleDefaultText(host, i);
      if (handleCollated(host, collator, text, query)) {
        host.found++;
        if (first < 0) first = i;
      }
    }
  if (first >= 0) {
    host.activeIndex = first;
    void host.scrollToIndex(first, 'center');
  }
  handleVoice(host, host.t('searchResult', { count: host.found }), false, 0);
  host.requestUpdate();
}

/** Executes unloaded for WarVirtualScroller. */
export function handleUnloaded(host: VirtualScrollerHost, i: number): boolean {
  return !!host.fetchRange && !host.src.hasRow(i);
}

/** Executes content for WarVirtualScroller. */
export function handleContent(host: VirtualScrollerHost, i: number, fast: boolean,): WarVirtualScrollerTemplateResult | string {
  if (host.fetchRange && !host.src.hasRow(i)) {
    if (host.src.statusOf(i) === 'error') {
      const retry = () => host.src.retryFailed();
      return (
        host.renderError?.({ index: i, retry }) ??
        html`<span>${host.t('failed')}</span>
          <button type="button" @click=${retry}>${host.t('retry')}</button>`
      );
    }
    return host.skeleton
      ? html`<span
          class="skeleton"
          part="placeholder"
          aria-hidden="true"
        ></span>`
      : (host.renderPlaceholder?.({ index: i }) ?? `Loading ${i + 1}`);
  }
  if (fast) return host.renderPlaceholder?.({ index: i }) ?? '';
  const row = host.rows?.[i];
  if (row?.kind === 'header') return handleHeaderContent(host, row, false);
  if (row?.kind === 'footer') return handleFooterContent(host, row);
  if (row && host.tree) return handleNodeContent(host, row, i);
  if (host.itemTemplate)
    return host.itemTemplate({
      item: host.itemAt(i),
      index: i,
      isFocused: host.focusAt === i && host.focusKey !== undefined,
      isSelected: host.isSelected(handleKeyOf(host, i)),
      isScrolling: host.scrolling || host.flagScrolling,
    });
  return host.renderItem
    ? host.renderItem(host.itemAt(i), row?.source ?? i)
    : handleDefaultText(host, i);
}

/** Executes t for WarVirtualScroller. */
export function handleT(host: VirtualScrollerHost, key: string, values: Record<string, string | number> = {}): string {
  let text = virtualScrollerText(
    host.language,
    key,
    values,
    host.messages,
    host.numberingSystem,
  );
  if (host.stressMode !== 'off') {
    text = `[${text}${'~'.repeat(Math.ceil((text.length * host.stressFactor) / 100))}]`;
    if (!host.messages?.[key] && host.language.slice(0, 2) === 'en')
      handleI18nWarn(host, 'fallback', `"${key}" comes from the English default`);
  }
  return text;
}

/** Executes speakPosition for WarVirtualScroller. */
export function handleSpeakPosition(host: VirtualScrollerHost): void {
  const total = host.totalItems;
  const at =
    host.activeIndex >= 0 ? host.activeIndex : handleRangeOf(host).visibleStart;
  handleVoice(host, host.t('positionNow', {
      index: getPageBase(host) + at + 1,
      total: handleKnownTotal(host) ?? total,
      percent: Math.round(((at + 1) / Math.max(1, total)) * 100),
    }), false, 0);
}

/** Executes positionSettle for WarVirtualScroller. */
export function handlePositionSettle(host: VirtualScrollerHost): void {
  if (host.announcePosition !== 'on-settle') return;
  clearTimeout(host.positionTimer);
  host.positionTimer = setTimeout(() => {
    const r = handleRangeOf(host);
    handleVoice(host, host.t('positionRange', {
        from: getPageBase(host) + r.visibleStart + 1,
        to: getPageBase(host) + r.visibleEnd,
        total: handleKnownTotal(host) ?? host.totalItems,
      }), false, 0);
  }, host.positionSettleMs);
}
