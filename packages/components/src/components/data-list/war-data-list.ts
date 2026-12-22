import { getDataListHost } from './data-list-host.js';
import { registerMessages } from './data-list-views-export.js';
import { DATA_LIST_CATALOGS } from './data-list-shared.js';
import { defineFeatures } from '../../base/features.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { DataListPropsGroupsSelectionOptions } from './data-list-props-groups-selection-options.js';
import { DataListPropsItemsDensityState } from './data-list-props-items-density-state.js';
import { DataListPropsLocaleValidationDrag } from './data-list-props-locale-validation-drag.js';
import { DataListPropsPagingKeyboardState } from './data-list-props-paging-keyboard-state.js';
import { DataListPropsProviderCacheRange } from './data-list-props-provider-cache-range.js';
import { DataListPropsRuntimeHistorySwipe } from './data-list-props-runtime-history-swipe.js';
import { DataListPropsSearchFilterLayout } from './data-list-props-search-filter-layout.js';
import { DATA_LIST_CORE_STYLES } from './data-list-styles-core.js';
import { DATA_LIST_LAYOUT_STYLES } from './data-list-styles-layout.js';
import { defaultMessages, type WarDataListCatalog } from './i18n.js';


/**
 * Accessible keyed data binding with cancellable providers and streams.
 *
 * @tag war-data-list
 */
export class WarDataList extends DataListPropsRuntimeHistorySwipe {
  /** Loaded when a toolbar property is set; `data-list/full` loads all. */
  static override features = defineFeatures({
    indexbar: {
      props: { indexBar: false },
      load: () => import('./features/indexbar.js'),
    },
    toolbar: {
      props: {
        searchable: false,
        showSortSelector: false,
        showActiveFilters: false,
        facets: undefined,
      },
      load: () => import('./features/toolbar.js'),
    },
    streaming: {
      props: [] as string[],
      load: () => import('./features/streaming.js'),
    },
    drag: {
      props: { reorderable: false, dragGroup: undefined, acceptExternal: false },
      load: () => import('./features/drag.js'),
    },
    // No props: loading for a property would replay it and request the source again.
    provider: {
      props: [] as string[],
      load: () => import('./features/provider.js'),
    },
    pager: {
      props: { pagingMode: 'none' },
      load: () => import('./features/pager.js'),
    },
  });

  static override properties = {
    ...DataListPropsItemsDensityState.properties,
    ...DataListPropsPagingKeyboardState.properties,
    ...DataListPropsLocaleValidationDrag.properties,
    ...DataListPropsGroupsSelectionOptions.properties,
    ...DataListPropsSearchFilterLayout.properties,
    ...DataListPropsProviderCacheRange.properties,
    ...DataListPropsRuntimeHistorySwipe.properties,
  };

  static override styles = [
    WarElement.styles,
    DATA_LIST_CORE_STYLES,
    DATA_LIST_LAYOUT_STYLES,
  ];

  registerMessages(locale: string, catalog: WarDataListCatalog): void {
    registerMessages(getDataListHost(this), locale, catalog);
  }

  /** Registers a message catalog for every list (merged per locale). */
  static registerMessages(locale: string, catalog: WarDataListCatalog): void {
    DATA_LIST_CATALOGS.register(locale, catalog);
  }

  static get defaultMessages(): WarDataListCatalog {
    return defaultMessages;
  }
}

export type { WarDataListEditContext,WarDataListGroupHeaderContext,WarDataListSyncChange } from './data-list-types.js';

export type WarDataListPeer = WarDataList;

defineWarElement('data-list', WarDataList);
