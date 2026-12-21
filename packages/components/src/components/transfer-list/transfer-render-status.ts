import { html, nothing } from 'lit';
import { type TransferEntry } from './transfer-model.js';
import { transferFormat } from './transfer-messages.js';
import { transferStripBidi } from './transfer-i18n.js';
import { transferMatchRanges } from './transfer-search.js';
import { type WarTransferListTemplateResult } from './transfer-types.js';
import { getCanonKey } from './transfer-value.js';
import { getEntriesFor } from './transfer-entries.js';
import { getSideView, getSideFilter, setChipFilter } from './transfer-view.js';
import { getSearchOptions } from './transfer-filter.js';
import { getVisibleEntries } from './transfer-visible.js';
import { getTranslation } from './transfer-locale.js';
import { getSideSelection } from './transfer-selection.js';
import { applyRetry, setPage } from './transfer-load-actions.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Renders status. */
export function renderStatus(host: WarTransferListHost, side: string): WarTransferListTemplateResult | typeof nothing {
    if (side !== 'source') return nothing;
    if (host.loadError !== undefined)
      return html`<li class="status error" role="alert" part="error">
        ${host.errorContent ? host.errorContent(host.loadError) : getTranslation(host, 'loadError')}<button
          class="retry"
          type="button"
          @click=${() => void applyRetry(host)}
        >
          ${getTranslation(host, 'retry')}
        </button>
      </li>`;
    if (host.isLoadingInternal && host.isDelayed && !host.skeleton)
      return html`<li class="status loading" role="status" part="loading">
        ${host.loadingContent ? host.loadingContent() : getTranslation(host, 'loading')}
      </li>`;
    if (host.loadMode === 'paged' && host.dataSource)
      return html`<li class="status pager" role="presentation">
        <button
          class="prev"
          type="button"
          ?disabled=${host.page <= 1}
          @click=${() => setPage(host, host.page - 1)}
        >
          ‹</button
        ><span class="page">${host.page}</span
        ><button
          class="next"
          type="button"
          @click=${() => setPage(host, host.page + 1)}
        >
          ›
        </button>
      </li>`;
    if (
      host.loadMode === 'infinite' &&
      !host.hasMore &&
      host.items.length > 0 &&
      host.endContent
    )
      return html`<li class="status end" role="presentation">
        ${host.endContent()}
      </li>`;
    return nothing;
  }

/** Renders text. */
export function renderText(host: WarTransferListHost, side: string, e: TransferEntry): WarTransferListTemplateResult {
    const lang = host.getItemLang
      ? host.getItemLang(e.item)
      : e.item && typeof e.item === 'object'
        ? (e.item as Record<string, unknown>)[host.itemLang]
        : undefined;
    return html`<span
      class="text"
      part="item-label"
      dir=${host.itemDir ?? nothing}
      lang=${typeof lang === 'string' && lang ? lang : nothing}
      ?data-isolate=${host.isolateItemText}
      >${renderLabel(host, side, e)}</span
    >`;
  }

/** Renders summary. */
export function renderSummary(host: WarTransferListHost, side: string): WarTransferListTemplateResult | typeof nothing {
    if (!host.showSelectionSummary) return nothing;
    const sel = (getSideSelection(host)[side] ?? [])
      .map((k) => host.byCanon.get(getCanonKey(host, k))?.label)
      .filter((x): x is string => x !== undefined);
    if (!sel.length) return nothing;
    const max = Math.max(1, host.summaryMaxItems);
    const shown = sel.slice(0, max);
    if (sel.length > max)
      shown.push(getTranslation(host, 'summaryMore', { count: sel.length - max }));
    let text: string;
    try {
      text = new Intl.ListFormat(
        host.loc,
        host.listFormatOptions ?? { style: 'long', type: 'conjunction' },
      ).format(shown);
    } catch {
      text = shown.join(', ');
    }
    return html`<div class="summary" part="summary">${text}</div>`;
  }

/** Renders label. */
export function renderLabel(host: WarTransferListHost, side: string, e: TransferEntry): WarTransferListTemplateResult | string {
    const q = getSideFilter(host, side).trim();
    if (!host.highlightMatches || !q)
      return host.stripBidiControls ? transferStripBidi(e.label) : e.label;
    const ranges = transferMatchRanges(e.label, q, getSearchOptions(host, side));
    if (!ranges.length) return e.label;
    if (host.renderHighlight) return host.renderHighlight(e.label, ranges);
    const parts: Array<WarTransferListTemplateResult | string> = [];
    let at = 0;
    for (const [s, en] of ranges) {
      parts.push(e.label.slice(at, s));
      parts.push(
        html`<mark class=${host.highlightClass}>${e.label.slice(s, en)}</mark>`,
      );
      at = en;
    }
    parts.push(e.label.slice(at));
    return html`${parts}`;
  }

/** Tells whether search enabled. */
export function isSearchEnabled(host: WarTransferListHost, side: string): boolean {
    const own = side === 'source' ? host.sourceSearch : host.targetSearch;
    return own?.enabled ?? host.searchOptions?.enabled ?? host.searchable;
  }

/** Gets empty reason. */
export function getEmptyReason(host: WarTransferListHost, side: string, total: number): string {
    if (total > 0) return 'noMatches';
    return side === 'source' && host.items.length > 0
      ? 'allTransferred'
      : 'noData';
  }

/** Gets empty label. */
export function getEmptyLabel(host: WarTransferListHost, side: string, reason: string): string {
    const e = host.emptyText;
    if (typeof e === 'string') return e;
    const own = e?.[side] ?? (side !== 'source' ? e?.['target'] : undefined);
    if (typeof own === 'string') return own;
    if (own)
      return (
        own[reason] ?? getTranslation(host, reason === 'noMatches' ? 'noResults' : 'empty')
      );
    const generic = e?.[reason];
    return typeof generic === 'string'
      ? generic
      : getTranslation(host, reason === 'noMatches' ? 'noResults' : 'empty');
  }

/** Gets counter text. */
export function getCounterText(host: WarTransferListHost, side: string): string {
    const c = {
      checked: (getSideSelection(host)[side] ?? []).length,
      total: getEntriesFor(host, side).length,
      visible: getVisibleEntries(host, side).length,
    };
    const f = host.counterFormat;
    if (typeof f === 'function') return f(c);
    return transferFormat(f ?? '{checked}/{total}', c);
  }

/** Applies chip removal. */
export function applyChipRemoval(host: WarTransferListHost, side: string): void {
    const chips = getSideView(host, side).chips;
    const field = Object.keys(chips)
      .filter((f) => (chips[f]?.length ?? 0) > 0)
      .at(-1);
    if (field)
      setChipFilter(host, side, field, (chips[field] ?? []).slice(0, -1));
  }
