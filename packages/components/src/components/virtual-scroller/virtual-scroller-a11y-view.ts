import { html, nothing } from 'lit';
import { virtualScrollerGroupId } from './virtual-scroller-groups.js';
import { VirtualScrollerSearch } from './virtual-scroller-search.js';
import type { PropertyValues } from 'lit';
import type { WarVirtualScrollerRow } from './virtual-scroller-groups.js';
import type { WarVirtualScrollerTemplateResult } from './virtual-scroller-api-types.js';

/** Roles, footer and node content after a render. */
export abstract class VirtualScrollerA11yView extends VirtualScrollerSearch {
  protected a11yUpdated(changed: PropertyValues): void {
    if (this.refocus >= 0) {
      const at = this.refocus;
      this.refocus = -1;
      const el = this.renderRoot.querySelector<HTMLElement>(
        `[data-index="${at}"]`,
      );
      if (el && (this.renderRoot as ShadowRoot).activeElement !== el)
        el.focus({ preventScroll: true });
    }
    this.applyA11yStyles();
    if (!this.didName) {
      this.didName = true;
      if (!this.accessibleName() && !this.labelledBy)
        this.warn(
          'no-accessible-name',
          'the list has no accessible name; set label, labelled-by or aria-label',
        );
    }
    if (changed.has('activeIndex')) {
      const previous = changed.get('activeIndex') as number | undefined;
      if (this.quiet) this.quiet = false;
      else if (previous !== undefined && previous !== this.activeIndex)
        this.send('activeindexchange', {
          index: this.activeIndex,
          previous,
        });
    }
    if (changed.has('error') && this.error)
      this.voice(this.t('loadError'), true, 0);
    const total = this.totalItems;
    const aria = this.ariaTotal();
    if (this.lastAriaTotal === -1 && aria >= 0) {
      this.send('totalcountresolved', { total: aria });
      if (this.announce && !this.disableAnnouncements)
        this.voice(
          this.t('totalResolved', { total: aria }),
          false,
          this.announceThrottleMs ?? this.announcementDebounceMs,
        );
    }
    this.lastAriaTotal = aria;
    if (this.focusAt >= total && total > 0) {
      this.setFocus(total - 1);
      if (this.focusInside) void this.focusItem(this.keyOf(total - 1));
    }
  }

  /** Motion, scrollbar, rail and thumb styles. */
  protected applyA11yStyles(): void {
    this.toggleAttribute(
      'data-reduced-motion',
      this.reduced() || this.placeholderAnimation === 'none',
    );
    this.toggleAttribute('data-custom-scrollbar', this.customScrollbar);
    const port = this.viewportEl;
    if (port) {
      port.style.setProperty('scrollbar-gutter', this.scrollbarGutter);
      const insets = this.getViewportInsets();
      const onBar = this.indexPosition === 'start' ? insets.start : insets.end;
      this.style.setProperty('--war-vs-rail-inset', `${onBar}px`);
    }
    if (this.stressMode !== 'off')
      for (const item of this.renderRoot.querySelectorAll<HTMLElement>('.item'))
        for (const inner of item.querySelectorAll<HTMLElement>('[style]'))
          if (inner.style.left || inner.style.right)
            this.i18nWarn(
              'physical-style',
              'an item uses left or right instead of logical properties',
            );
    this.style.setProperty('--war-vs-target', `${this.minTargetSize}px`);
    const thumb = this.renderRoot.querySelector<HTMLElement>('.thumb');
    if (thumb) {
      const total = Math.max(1, this.getTotalSize());
      const view = this.viewportSize;
      const size = Math.max(this.minTargetSize, (view / total) * view);
      const room = Math.max(0, view - size);
      const max = Math.max(1, total - view);
      thumb.style.setProperty('height', `${Math.min(view, size)}px`);
      thumb.style.setProperty(
        'transform',
        `translateY(${Math.min(1, this.scrollOffset / max) * room}px)`,
      );
    }
  }

  protected effectiveRole(): string {
    return this.selectionMode !== 'none' && this.role === 'list'
      ? 'listbox'
      : this.role;
  }

  protected rowRole(i: number): string {
    const kind = this.rows?.[i]?.kind;
    if (this.tree) return 'treeitem';
    if (kind === 'header') return 'presentation';
    if (kind === 'footer') return 'presentation';
    if (this.itemRole !== 'listitem') return this.itemRole;
    if (this.role === 'feed') return 'article';
    return this.selectionMode !== 'none' ? 'option' : this.itemRole;
  }

  protected readonly onViewportClick = (event: MouseEvent): void => {
    if (
      this.swipeOpen !== undefined &&
      !(event.target as HTMLElement).closest('.swipeactions')
    ) {
      this.swipeOpen = undefined;
      this.requestUpdate();
    }
    if ((event.target as HTMLElement).closest('.swipeactions')) return;
    if (this.suppressClick) {
      this.suppressClick = false;
      return;
    }
    this.onClick(event);
    if (this.selectionMode !== 'none') this.onItemClick(event);
  };

  protected renderRefresh(): WarVirtualScrollerTemplateResult | typeof nothing {
    if (!this.pullToRefresh || (!this.pullState?.dy && !this.refreshing))
      return nothing;
    const pull = this.pullState?.dy ?? 0;
    return html`<div
      class="refresh"
      part="refresh-indicator"
      role="status"
      ?data-ready=${pull >= this.pullThreshold}
      ?data-refreshing=${this.refreshing}
    >
      ${
        this.renderRefreshIndicator?.({ pull, refreshing: this.refreshing }) ??
        (this.refreshing
          ? (this.messages?.refreshing ?? 'Refreshing')
          : pull >= this.pullThreshold
            ? (this.messages?.release ?? 'Release to refresh')
            : (this.messages?.pull ?? 'Pull to refresh'))
      }
    </div>`;
  }

  protected readonly onClick = (event: MouseEvent): void => {
    const node = (event.target as HTMLElement).closest<HTMLElement>(
      '.item[data-kind="header"]',
    );
    if (!node || !this.collapsible) return;
    const row = this.rows?.[Number(node.dataset.index)];
    if (row) this.toggleGroup(virtualScrollerGroupId(row.path));
  };

  protected footerContent(
    row: WarVirtualScrollerRow,
  ): WarVirtualScrollerTemplateResult | string {
    const items = (this.items ?? []).filter((item, i) => {
      const levels = Array.isArray(this.groupBy)
        ? this.groupBy
        : [this.groupBy!];
      return levels.every((f, l) => f(item, i) === row.path[l]);
    });
    const aggregate = this.groupAggregate?.(items);
    return (
      this.renderGroupFooter?.({
        key: virtualScrollerGroupId(row.path),
        count: row.count ?? 0,
        items,
        aggregate,
      }) ??
      `${row.count} ${aggregate === undefined ? '' : `${aggregate as string | number}`}`
    );
  }

  protected nodeContent(
    row: WarVirtualScrollerRow,
    i: number,
  ): WarVirtualScrollerTemplateResult | string {
    const body = this.renderItem
      ? this.renderItem(row.item, i)
      : this.defaultText(i);
    const busy = this.loadingNodes.has(row.key);
    const failed = this.failedNodes.has(row.key);
    return html`${
      row.hasChildren
        ? html`<button
            type="button"
            class="twisty"
            tabindex="-1"
            aria-label=${row.expanded ? 'Collapse' : 'Expand'}
            @click=${(e: Event) => {
              e.stopPropagation();
              this.toggleNode(row.key);
            }}
          >
            ${row.expanded ? '▾' : '▸'}
          </button>`
        : nothing
    }${body}${busy ? html` <span class="spin" role="status">${this.t('loading')}</span>` : nothing}${
      failed
        ? html` <button type="button" @click=${() => this.retryLoad(row.key)}>
            ${this.t('retry')}
          </button>`
        : nothing
    }`;
  }
}
