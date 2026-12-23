import { PaginationNavigationPropertiesBase } from './pagination-base-navigation-properties.js';
import { PaginationControlsPropertiesBase } from './pagination-base-controls-properties.js';
import { PaginationRuntimePropertiesBase } from './pagination-base-runtime-properties.js';
import type { CSSResultGroup } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { en } from '@warlockcode/warui-core/i18n/messages/pagination';
import { paginationStyles } from './pagination-styles.js';
import { en as paginationEnglish } from '@warlockcode/warui-core/i18n/messages/pagination';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import type { WarPaginationMessages } from './pagination-types.js';
import { catalogues, loaders } from './pagination-constants.js';

export type { WarPaginationClampPolicy, WarPaginationDisabledStrategy, WarPaginationSource, WarPaginationSizeStrategy, WarPaginationState, WarPaginationRangeInfo, WarPaginationBeforeChange, WarPaginationVariant, WarPaginationBreakpoint, WarPaginationMessage, WarPaginationMessages, WarPaginationBigNumeric } from './pagination-types.js';

registerMessages('pagination', 'en', paginationEnglish);

/**
 * Numbered page navigation.
 *
 * @tag war-pagination
 *
 * @fires {CustomEvent<{ page: number; previousPage: number; source: WarPaginationSource }>} war-page-change - The user or a method changed the page.
 * @fires {CustomEvent<{ pageSize: number; previousPageSize: number; page: number; all: boolean }>} war-page-size-change - The page size changed.
 * @fires {CustomEvent<WarPaginationState & { reasons: string[] }>} war-change - One event per change of page, size or both.
 * @fires {CustomEvent<WarPaginationBeforeChange>} war-before-change - Cancelable; fires before a change.
 * @fires {CustomEvent<{ page: number }>} war-change-cancelled - A listener or guard stopped a change.
 * @fires {CustomEvent<{ page: number }>} war-guard-start - An asynchronous guard began.
 * @fires {CustomEvent<{ page: number; allowed: boolean }>} war-guard-end - An asynchronous guard settled.
 * @fires {CustomEvent<WarPaginationRangeInfo>} war-range-change - The visible range changed.
 * @fires {CustomEvent<{ message: string }>} war-announce - Text was sent to the live region.
 * @fires {CustomEvent<{ requested: number; page: number }>} war-jump - The quick jumper accepted a value.
 * @fires {CustomEvent<{ value: string; message: string }>} war-jump-error - The quick jumper rejected a value.
 * @fires {CustomEvent<{ page: number; pageSize: number }>} war-load - The data source was called.
 * @fires {CustomEvent<{ page: number }>} war-loaded - The data source answered; the detail carries `items`.
 * @fires {CustomEvent<{ page: number; error: unknown }>} war-load-error - The data source failed.
 * @fires {CustomEvent<{ page: number }>} war-stale-response - An outdated answer was ignored.
 * @fires {CustomEvent<{ page: number }>} war-cache-hit - A page came from the cache.
 * @fires {CustomEvent<{ page: number }>} war-prefetch - A following page is being loaded ahead.
 * @fires {CustomEvent<WarPaginationState>} war-refresh - `refresh()` was called.
 * @fires {CustomEvent<{ page: number; pageSize: number }>} war-restored - Persisted state was applied.
 * @slot info - Replaces the range summary.
 * @slot first-icon - Icon of the first-page control.
 * @slot previous-icon - Icon of the previous-page control.
 * @slot next-icon - Icon of the next-page control.
 * @slot last-icon - Icon of the last-page control.
 * @slot start-ellipsis - Content of the leading truncation mark.
 * @slot end-ellipsis - Content of the trailing truncation mark.
 * @csspart summary - The "Page X of Y" text of the compact variant.
 * @csspart more - The load-more button.
 * @fires {CustomEvent<{ page: number; attempt: number; delay: number }>} war-retry - A failed load is retried.
 * @fires {CustomEvent<{ locale: string }>} war-locale-load - Lazy messages arrived.
 * @fires {CustomEvent<{ locale: string; error: unknown }>} war-locale-error - Lazy messages failed to load.
 * @slot size-selector - Replaces the page size selector.
 * @slot jumper - Replaces the quick jumper.
 * @csspart root - The row holding summary, selector, pager and jumper.
 * @csspart info - The range summary.
 * @csspart size - The page size selector.
 * @csspart jumper - The quick jumper form.
 * @csspart error - A jumper or load error.
 * @fires {CustomEvent<{ requested: number; applied: number }>} war-page-corrected - An out-of-range page was clamped (`clamp-and-emit` only).
 * @fires {CustomEvent<{ message: string }>} war-config-warning - The totals are contradictory or invalid.
 * @csspart nav - The navigation landmark.
 * @csspart item - A page number or step control.
 * @csspart ellipsis - A truncation mark.
 */
export class WarPagination extends PaginationRuntimePropertiesBase {

  /** Loaded when its properties are set; `full` loads all. */
  static override features = defineFeatures({
    size: {
      props: { showPageSizeSelector: false },
      load: () => import('./features/size.js'),
    },
    jumper: {
      props: { showQuickJumper: false },
      load: () => import('./features/jumper.js'),
    },
    info: {
      props: { showInfo: false },
      load: () => import('./features/info.js'),
    },
    more: {
      props: { variant: 'numeric', breakpoints: undefined },
      load: () => import('./features/more.js'),
    },
    ellipsis: {
      props: { ellipsisAction: 'none' },
      load: () => import('./features/ellipsis.js'),
    },
    source: {
      props: { dataSource: undefined },
      load: () => import('./features/source.js'),
    },
  });
  static override properties = {
    ...PaginationNavigationPropertiesBase.properties,
    ...PaginationControlsPropertiesBase.properties,
    ...PaginationRuntimePropertiesBase.properties,
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    paginationStyles,
  ];

  /** Adds or extends the messages of a language for every instance. */
  static registerLocale(tag: string, messages: WarPaginationMessages): void {
    const key = tag.toLowerCase();
    catalogues.set(key, { ...catalogues.get(key), ...messages });
  }

  /** Loads the messages of a language the first time it is used. */
  static registerLocaleLoader(
    tag: string,
    loader: () => Promise<WarPaginationMessages>,
  ): void {
    loaders.set(tag.toLowerCase(), loader);
  }

  /** Built-in message keys that a catalogue does not translate. */
  static validateCatalogue(messages: WarPaginationMessages): string[] {
    return Object.keys(en).filter((key) => !(key in messages));
  }
}

defineWarElement('pagination', WarPagination);
