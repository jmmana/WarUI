import { html, nothing } from 'lit';
import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import { virtualScrollerAlphabet, virtualScrollerBucket, virtualScrollerHangulLabels, virtualScrollerIndexStrategy, virtualScrollerKanaRows } from './virtual-scroller-index.js';
import type { WarVirtualScrollerRange, WarVirtualScrollerTemplateResult } from './virtual-scroller-public-types.js';
import { syncRows } from './virtual-scroller-groups-tree.js';
import { getPageBase, handleKnownTotal } from './virtual-scroller-data-source.js';

/** Executes dragRail for WarVirtualScroller. */
export function handleDragRail(host: VirtualScrollerHost, fraction: number): void {
  syncRows(host);
  const f = Math.max(0, Math.min(1, fraction));
  host.railDrag = true;
  clearTimeout(host.railTimer);
  if (host.railMapping === 'group' && host.groupList.length) {
    const tops = host.groupList.filter((g) => g.path.length === 1);
    const g = tops[Math.min(tops.length - 1, Math.floor(f * tops.length))]!;
    host.railLabel = String(g.key);
    void host.scrollToIndex(g.start, { align: 'start' });
  } else {
    void host.scrollToOffset(
      f * Math.max(0, host.getTotalSize() - host.viewportSize),
    );
    const row = host.rows?.[host.findIndexAtOffset(host.scrollOffset)];
    host.railLabel = `${(row?.path[0] as string | number | undefined) ?? ''}`;
  }
  host.requestUpdate();
}

/** Executes endRailDrag for WarVirtualScroller. */
export function handleEndRailDrag(host: VirtualScrollerHost): void {
  host.railDrag = false;
  clearTimeout(host.railTimer);
  host.railTimer = setTimeout(
    () => {
      host.railLabel = '';
      host.requestUpdate();
    },
    Math.max(0, host.railAutoHide),
  );
}

/** Computes railBubbleLabel for WarVirtualScroller. */
export function getRailBubbleLabel(host: VirtualScrollerHost): string {
  return host.railLabel;
}

/** Executes indexLabelList for WarVirtualScroller. */
export function handleIndexLabelList(host: VirtualScrollerHost): { label: string; key: unknown; empty: boolean }[] {
  const have = new Map(
    host.groupList
      .filter((g) => g.path.length === 1)
      .map((g) => [String(g.key), g]),
  );
  const labels = host.indexLabels ?? [...have.keys()];
  return labels.map((label) => ({
    label,
    key: have.get(label)?.key ?? label,
    empty: !have.has(label),
  }));
}

/** Executes railClick for WarVirtualScroller. */
export function handleRailClick(host: VirtualScrollerHost, entry: { label: string; key: unknown; empty: boolean; }): void {
  let target = entry;
  if (entry.empty && host.emptyIndexBehavior === 'snap-to-next') {
    const list = handleIndexLabelList(host);
    const from = list.findIndex((e) => e.label === entry.label);
    target = list.slice(from).find((e) => !e.empty) ?? entry;
  }
  if (target.empty) return;
  host.send('indexselect', { label: target.label });
  void host.scrollToGroup(target.key);
}

/** Executes renderRail for WarVirtualScroller. */
export function renderRail(host: VirtualScrollerHost): WarVirtualScrollerTemplateResult | typeof nothing {
  if (!host.indexRail || !host.groupList.length) return nothing;
  const active = `${(host.activePath[0] as string | number | undefined) ?? ''}`;
  return html`<div
      class="rail"
      part="rail"
      role="navigation"
      aria-label=${host.messages?.index ?? 'Index'}
      @pointerdown=${(e: PointerEvent) => handleRailPointer(host, e)}
      @pointermove=${(e: PointerEvent) => host.railDrag && handleRailPointer(host, e)}
      @pointerup=${() => host.endRailDrag()}
    >
      ${handleIndexLabelList(host)
        .filter((e) => !(e.empty && host.emptyIndexBehavior === 'hide'))
        .map(
          (e) =>
            html`<button
              type="button"
              data-label=${e.label}
              ?data-empty=${e.empty}
              ?data-active=${e.label === active}
              @click=${() => handleRailClick(host, e)}
            >
              ${e.label}
            </button>`,
        )}
    </div>
    ${
      host.railBubble && host.railLabel
        ? html`<div class="bubble" part="bubble" role="status">
            ${host.railLabel}
          </div>`
        : nothing
    }`;
}

/** Executes railPointer for WarVirtualScroller. */
export function handleRailPointer(host: VirtualScrollerHost, event: PointerEvent): void {
  const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
  if (box.height && event.type === 'pointermove')
    host.dragRail((event.clientY - box.top) / box.height);
  else if (box.height && event.target === event.currentTarget)
    host.dragRail((event.clientY - box.top) / box.height);
}

/** Executes indexSource for WarVirtualScroller. */
export function handleIndexSource(host: VirtualScrollerHost, items: unknown[]): unknown[] {
  if (!host.autoIndex || !host.indexOrder.size || !host.groupBy) return items;
  const by = host.groupBy as (item: unknown, index: number) => unknown;
  const collator =
    host.collator ??
    new Intl.Collator(host.language, { sensitivity: 'base' });
  const text = (item: unknown) =>
    host.getItemText?.(item, 0) ??
    (typeof item === 'string'
      ? item
      : String((item as { name?: unknown } | null)?.name ?? item));
  const rank = (item: unknown) =>
    host.indexOrder.get(String(by(item, 0))) ?? host.indexOrder.size;
  return [...items].sort(
    (a, b) => rank(a) - rank(b) || collator.compare(text(a), text(b)),
  );
}

/** Executes positionText for WarVirtualScroller. */
export function handlePositionText(host: VirtualScrollerHost, range: WarVirtualScrollerRange): string {
  const first = getPageBase(host) + range.visibleStart + 1;
  const last = getPageBase(host) + range.visibleEnd;
  const total = handleKnownTotal(host) ?? host.totalItems;
  return (
    host.formatPosition?.(first, last, total) ??
    host.t('indicator', { first, total })
  );
}

/** Executes applyIndexRail for WarVirtualScroller. */
export function applyIndexRail(host: VirtualScrollerHost): void {
  const strategy = host.indexRailStrategy;
  const alphabet = host.indexRailAlphabet;
  if (!strategy && !alphabet) {
    if (host.autoIndex) {
      host.autoIndex = false;
      host.groupBy = null;
      host.indexLabels = null;
    }
    return;
  }
  const lang = host.language;
  const other = host.indexRailOther;
  const text = (item: unknown): string =>
    host.getItemText?.(item, 0) ??
    (typeof item === 'string'
      ? item
      : String((item as { name?: unknown } | null)?.name ?? item));
  let labels: string[];
  if (strategy) {
    const run =
      typeof strategy === 'function'
        ? strategy
        : virtualScrollerIndexStrategy(strategy);
    host.groupBy = (item) => {
      const r = run?.(item, text(item)) ?? other;
      return typeof r === 'string' ? r : r.label;
    };
    labels =
      strategy === 'hangul-initial'
        ? [...virtualScrollerHangulLabels, other]
        : strategy === 'kana-row'
          ? [...virtualScrollerKanaRows, other]
          : [];
  } else {
    const letters =
      alphabet === 'auto' || !alphabet
        ? virtualScrollerAlphabet(lang)
        : alphabet;
    const collator =
      host.collator ?? new Intl.Collator(lang, { sensitivity: 'base' });
    host.groupBy = (item) =>
      virtualScrollerBucket(text(item), letters, collator, other);
    labels = [...letters, other];
  }
  host.indexOrder = new Map(labels.map((l, i) => [l, i]));
  host.indexLabels = labels.length ? labels : null;
  host.indexRail = true;
  host.groupSort = 'none';
  host.autoIndex = true;
}
