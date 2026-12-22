import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { onDataPagerMessages } from './data-pager-i18n.js';
import { observeDataPagerSize } from './data-pager-perf.js';
import { wholeOr } from './paging.js';
import { en as dataPagerEnglish } from '@warlockcode/warui-core/i18n/messages/data-pager';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';

registerMessages('data-pager', 'en', dataPagerEnglish);

export type {
  WarPageReason,
  WarPageSource,
  WarPageBase,
  WarPageRange,
  WarPagerState,
  WarPageChange,
  WarPageResult,
} from './data-pager-types.js';
import { dataPagerStyles } from './data-pager-styles.js';


import { getDataPagerHost } from './data-pager-host.js';
import { DataPagerBasePageProperties } from './data-pager-base-page-properties.js';

/**
 * Pager state for any data source: page and size, known or unknown totals,
 * server or client paging, controlled mode and an imperative API.
 *
 * Page numbers use `pageBase` (1 by default). A page size of 0 means "All".
 * Without `total` and `items` the total is unknown (cursor mode): page numbers
 * are never invented, `has-next` and `has-previous` drive the buttons.
 *
 * @tag war-data-pager
 * @attr {number} page - Current page in `page-base` units (default 1). Clamped to the existing pages.
 * @attr {number} page-size - Items per page; 0 means All (default 10).
 * @attr {number} total - Total items; leave unset when unknown.
 * @attr {string} page-sizes - Offered sizes, for example "10,25,50,all".
 * @attr {string} cursor - Opaque cursor of the current page, passed through to events.
 * @attr {boolean} has-next - Cursor mode: another page exists.
 * @attr {boolean} has-previous - Cursor mode: a previous page exists (default: page is not the first).
 * @attr {boolean} server - Requests are fetched by the host: loading state and stale-reply protection.
 * @attr {boolean} loading - A page is being fetched (reflected; set by the pager in server mode).
 * @attr {boolean} controlled - The host owns page and size; the pager only requests changes.
 * @attr {string} keep-position - On size change: "first-item" keeps the first visible item, "start" goes to page one.
 * @attr {string} reset-on - "change" returns to the first page when reset-key changes; "never" does not.
 * @attr {string} reset-key - Signature of the active filters and sort; a change triggers the reset rule.
 * @attr {boolean} clamp - Move to the last valid page when data shrinks (default true; "false" disables).
 * @attr {number} page-base - 0 or 1: first page and first item index (default 1).
 * @attr {boolean} show-edges - Show first and last page buttons.
 * @attr {boolean} numbered - Show numbered page buttons with ellipses.
 * @attr {number} sibling-count - Numbered pages shown each side of the current one (default 1).
 * @attr {number} boundary-count - Numbered pages always shown at each end (default 1).
 * @attr {boolean} jumper - Show an input to type a page number.
 * @attr {string} variant - "default", "select", "simple", "loadMore" or "infinite".
 * @attr {boolean} compact - Show only arrows and the current page.
 * @attr {number} compact-below - Width in px under which compact mode applies.
 * @attr {string} appearance - "outlined", "ghost" or "segmented".
 * @attr {string} layout - Order of "nav", "size" and "summary" (default "nav size").
 * @attr {string} shortcuts - Keyboard shortcuts, for example "alt+ArrowLeft:previous"; empty uses the defaults.
 * @attr {boolean} summary - Show the range summary text, such as "11-20 of 243".
 * @attr {string} total-label - Show the total with this unit, for example "rows".
 * @attr {string} page-label - "text" for Page 3 of 25, "compact" for 3 / 25.
 * @attr {boolean} busy-indicator - Reserve space for the loading spinner so width does not jump.
 * @attr {boolean} loading-disables - Disable the buttons while loading.
 * @attr {string} error - Failure message; shows it with a Retry button.
 * @attr {boolean} empty-content - When empty, hide the controls and show the "empty" slot.
 * @attr {boolean} progress - Show a position bar that jumps on change.
 * @attr {string} announce - Announcement template with {page}, {count}, {first}, {last}, {total}.
 * @attr {number} selected-count - Items selected across pages, from the host.
 * @attr {string} updated-at - ISO date or milliseconds when the data was loaded.
 * @attr {number} max-recommended - Page size above which a warning shows.
 * @attr {number} filtered-total - Filtered result count, shown against the total.
 * @fires {CustomEvent<{ requestId: number; page: number; message: string }>} war-page-error - A server request failed.
 * @fires {CustomEvent<{ page: number }>} war-page-retry - Retry was pressed.
 * @fires {CustomEvent<Record<string, never>>} war-page-refresh - Refresh was pressed.
 * @fires {CustomEvent<Record<string, never>>} war-selection-clear - Clear selection was pressed.
 * @attr {string} for - Id of a list, table body or grid in the same tree that receives the current slice of `items`.
 * @attr {boolean} sync-url - Reflect page and size in the URL ("page", "size") and restore them on load.
 * @attr {string} group - Pagers with the same group share page and size.
 * @attr {string} sort-key - Signature of the sort; with reset-on "change" or "sort" a change returns to page one.
 * @attr {string} filter-key - Signature of the filters; with reset-on "change" or "filter" a change returns to page one.
 * @attr {number} cache - Maximum cached pages (0 disables); see cacheGet and cachePut.
 * @attr {number} cache-ttl - Cache expiry in milliseconds (0 never expires).
 * @attr {boolean} prefetch - Emit war-page-prefetch for the next page when idle.
 * @attr {boolean} virtual - Emit war-page-rows with the row count of every page.
 * @attr {string} export - "page", "all" or empty for both: shows export buttons that fire war-export.
 * @attr {string} persist-key - Remember the page size in localStorage under this key.
 * @fires {CustomEvent<{ page: number; pageSize: number; previousPage: number; previousPageSize: number; reason: string; source: string; total: number | undefined; range: { first: number; last: number; count: number } | undefined }>} war-pagechange - The page number changed (after war-page-changed).
 * @fires {CustomEvent<{ page: number; pageSize: number; previousPage: number; previousPageSize: number; reason: string; source: string; total: number | undefined; range: { first: number; last: number; count: number } | undefined }>} war-sizechange - The page size changed (after war-pagechange).
 * @fires {CustomEvent<{ kind: string; control: string; page: number; pageSize: number }>} war-interaction - A control was used; plain data for the host's own analytics.
 * @fires {CustomEvent<{ scope: 'page' | 'all'; page: number; pageSize: number; total: number | undefined }>} war-export - Export requested; the host does the work.
 * @fires {CustomEvent<{ page: number; pageSize: number; cursor: string | undefined }>} war-page-prefetch - The next page may be fetched ahead of time.
 * @fires {CustomEvent<Record<string, never>>} war-page-prefetch-cancel - A pending prefetch is stale.
 * @fires {CustomEvent<{ rows: number }>} war-page-rows - Row count of the page (virtual).
 * @fires {CustomEvent<{ keys: string[] }>} war-config-error - `config` had unknown keys.
 * @attr {string} label - Accessible name of the navigation landmark (default: localized "Pagination").
 *
 * @fires {CustomEvent<{ page: number; pageSize: number; previousPage: number; previousPageSize: number; cursor: string | undefined; reason: 'first' | 'previous' | 'next' | 'last' | 'goto' | 'size' | 'reset'; source: 'ui' | 'api' | 'data'; requestId: number }>} war-page-change - A change is requested; cancelable. In controlled mode the host applies it.
 * @fires {CustomEvent<{ page: number; pageSize: number; previousPage: number; previousPageSize: number; cursor: string | undefined; reason: 'first' | 'previous' | 'next' | 'last' | 'goto' | 'size' | 'reset'; source: 'ui' | 'api' | 'data'; requestId: number }>} war-page-changed - The pager applied a change (uncontrolled mode).
 * @fires {CustomEvent<{ from: number; to: number; reason: 'range' | 'invalid' | 'failed' }>} war-page-correct - The page was corrected to a valid one.
 *
 * @csspart base - The navigation landmark.
 * @csspart previous - The previous button.
 * @csspart next - The next button.
 * @csspart status - The page text.
 * @csspart current - The current page marker (aria-current="page").
 * @csspart size - The page size label and select.
 * @csspart first - The first page button (show-edges).
 * @csspart last - The last page button (show-edges).
 * @csspart page - A numbered page button.
 * @csspart gap - The ellipsis button that jumps a block of pages.
 * @csspart jumper - The jump-to-page group.
 * @csspart summary - The range summary text (layout token summary).
 * @csspart total - The total count text (total-label).
 * @csspart page-label - The "Page x of y" text (page-label).
 * @csspart filtered - The filtered against full count (filtered-total).
 * @csspart spinner - The loading indicator.
 * @csspart progress - The position bar.
 * @csspart selected - The selected-across-pages text.
 * @csspart clear-selection - The clear selection button.
 * @csspart updated - The last updated text.
 * @csspart refresh - The refresh button.
 * @csspart hint - The large page size warning.
 * @csspart error - The error message.
 * @csspart retry - The retry button.
 * @csspart export - The export buttons group.
 * @csspart export-page - Export the current page.
 * @csspart export-all - Export the whole set.
 * @csspart load-more - The load more button.
 *
 * @attr {string} announce-level - "off", "polite" or "verbose" (adds the range); fires war-announce.
 * @attr {boolean} text-alternative - Show describe() as visible text.
 * @attr {boolean} tooltip - Show range details on hover and focus (slot "tooltip" replaces the text).
 * @attr {boolean} show-on-focus - Show the tooltip on focus too (default true; "false" disables).
 * @attr {string} motion - "auto" (follow the system), "reduce" or "full".
 * @attr {boolean} touch-targets - Controls of at least 44px.
 * @attr {string} size - "sm", "md" or "lg".
 * @attr {string} density - "compact", "comfortable" or "spacious".
 * @attr {string} theme - "light", "dark", "auto" or "high-contrast".
 * @attr {string} palette - "default", "sequential", "diverging" or "categorical".
 * @attr {number} font-scale - Multiplies the text size.
 * @attr {string} locale - BCP 47 tag; sets lang and fires war-localechange.
 * @attr {string} numbering-system - Digits, for example "arab".
 * @attr {string} calendar - Calendar of updated-at, for example "buddhist".
 * @attr {string} time-zone - Time zone of updated-at.
 * @attr {string} date-format - "short", "medium" or "long".
 * @attr {string} currency - Format the total as this currency.
 * @attr {string} unit - Format the total with this Intl unit.
 * @attr {boolean} abbreviate - Compact numbers such as 1.2K.
 * @attr {string} bidi - "isolate" or "plaintext" for mixed-direction labels.
 * @attr {boolean} pseudo-locale - Expand and accent every text to test layouts.
 * @attr {string} writing-mode - "horizontal-tb", "vertical-rl" or "vertical-lr".
 * @attr {number} max-options - Window the page select to this many options.
 * @attr {number} render-budget - Frame budget in milliseconds used by diagnostics (default 16).
 * @attr {boolean} lazy-parts - Skip rendering work while off screen.
 * @attr {string} resize-mode - "auto" reacts to the container; "none" does not.
 * @attr {number} min-size - Smallest width in px.
 * @fires {CustomEvent<{ message: string }>} war-announce - A message was sent to screen readers.
 * @fires {CustomEvent<{ locale: string }>} war-localechange - The locale changed.
 * @csspart list - The list of numbered pages.
 * @csspart tooltip - The details popup.
 * @csspart description - The visible text alternative.
 * @csspart invalid - The invalid data message.
 *
 * @cssprop --war-data-pager-gap - Space between controls.
 * @cssprop --war-data-pager-background - Button background.
 * @cssprop --war-data-pager-color - Text colour.
 * @cssprop --war-data-pager-border - Button border colour.
 * @cssprop --war-data-pager-radius - Button corner radius.
 * @cssprop --war-data-pager-current-background - Current page background.
 * @cssprop --war-data-pager-current-color - Current page text.
 * @cssprop --war-data-pager-font-family - Font family.
 * @cssprop --war-data-pager-font-scale - Text size multiplier.
 */
export class WarDataPager extends DataPagerBasePageProperties {
  /** Attaches element internals where the browser supports them. */
  constructor() {
    super();
    try {
      getDataPagerHost(this).internals = this.attachInternals?.();
    } catch {
      /* custom states are optional */
    }
  }

  /** Loaded when its properties are set; `full` loads all. */
  static override features = defineFeatures({
    jumper: {
      props: { jumper: false },
      load: () => import('./features/jumper.js'),
    },
    variants: {
      props: { variant: 'default' },
      load: () => import('./features/variants.js'),
    },
    target: {
      props: { forId: undefined },
      load: () => import('./features/target.js'),
    },
    prefetch: {
      props: { prefetch: false },
      load: () => import('./features/prefetch.js'),
    },
  });




  /** Restores the saved signature when the element connects. */
  override connectedCallback(): void {
    const host = getDataPagerHost(this);
    super.connectedCallback();
    window.addEventListener('keydown', host.onKey);
    if (this.group) host.joinGroup();
    host.unwatchSize = observeDataPagerSize(this, () => {
      const narrow =
        this.resizeMode !== 'none' &&
        wholeOr(this.compactBelow, 0) > 0 &&
        this.clientWidth < wholeOr(this.compactBelow, 0);
      if (narrow !== host.narrow) {
        host.narrow = narrow;
        this.requestUpdate();
      }
    });
    host.unwatchMessages = onDataPagerMessages(() => this.requestUpdate());
  }


  override disconnectedCallback(): void {
    const host = getDataPagerHost(this);
    super.disconnectedCallback();
    window.removeEventListener('keydown', host.onKey);
    host.leaveGroup();
    clearTimeout(host.prefetchTimer);
    host.unwatchSize?.();
    host.unwatchMessages?.();
    host.sentinel?.disconnect();
    host.sentinel = undefined;
  }


  static override styles = [WarElement.styles, dataPagerStyles];
}

defineWarElement('data-pager', WarDataPager);

declare global {
  interface HTMLElementTagNameMap {
    'war-data-pager': WarDataPager;
  }
}
