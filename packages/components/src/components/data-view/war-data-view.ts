import { getDataViewHost } from './data-view-host.js';
import { DataViewSearchEmptyBase } from './data-view-base-search-empty.js';
import { defineFeatures, loadFeature } from '../../base/features.js';
import type { WarDataViewSettled } from './testmode.js';
import type {
  WarDataViewWarning,
  WarDataViewWarningCode,
} from './dev-warnings-types.js';
import { DATA_VIEW_CORE_STYLES } from './data-view-styles-facets.js';
import { WarElement } from '../../base/war-element.js';
import { DATA_VIEW_LAYOUT_STYLES } from './data-view-styles-layouts.js';
import type {
  WarDataViewBreakpointOverrides,
  WarDataViewLayoutDefinition,
} from './types.js';
import { DATA_VIEW_PROPERTIES } from './data-view-properties.js';
import { defineWarElement } from '../../base/registration.js';
import { scrollToIndex } from './data-view-scroll-to-index.js';
import type { WarDataViewScrollToIndexOptions } from './virtualoffsets.js';
import { DataViewRenderBase } from './data-view-base-render.js';

/**
 * Keyed local, asynchronous and streaming data presentation.
 *
 * @tag war-data-view
 */
export class WarDataView extends DataViewRenderBase {
  static override properties = DATA_VIEW_PROPERTIES;

  /** False turns the configuration warnings off for this list. */
  declare devMode?: boolean;

  /** Called with each configuration warning. */
  declare onWarning?: (warning: WarDataViewWarning) => void;

  /** Warning codes that are not reported. */
  declare suppressWarnings?: WarDataViewWarningCode[];

  constructor() {
    super();
    this.onVisibility = () => {
      if (!document.hidden) this.schedulePoll();
    };
    this.emptyTemplate = getDataViewHost(this).defaultEmpty;
  }

  static override features = defineFeatures({
    sort: {
      props: { sortOptions: [], multiSort: false },
      load: () => import('./features/sort.js'),
    },
    search: {
      props: { searchable: false },
      load: () => import('./features/search.js'),
    },
    layoutSwitcher: {
      props: { layoutSwitcher: false },
      load: () => import('./features/layout-switcher.js'),
    },
    presets: {
      props: { presets: [], presetStorage: undefined },
      load: () => import('./features/presets.js'),
    },
    a11y: {
      props: { a11y: undefined, a11yRole: undefined, keyboardNavigation: undefined },
      load: () => import('./features/a11y.js'),
    },
    query: {
      props: {
        filterExpression: undefined,
        fuzzy: undefined,
        operators: {},
        searchSensitivity: undefined,
        urlSync: undefined,
      },
      load: () => import('./features/query.js'),
    },
    virtualEngine: {
      props: { virtualization: undefined },
      load: () => import('./features/virtual-engine.js'),
    },
    look: { props: [], load: () => import('./features/look.js') },
    state: {
      props: { stateOptions: undefined },
      load: () => import('./features/state.js'),
    },
    selection: {
      props: { selectionOptions: undefined, selectionMode: 'multi' },
      load: () => import('./features/selection.js'),
    },
    editing: {
      props: { editing: undefined, reorderable: undefined },
      load: () => import('./features/editing.js'),
    },
    paging: {
      props: { paging: undefined, scrollRestoration: undefined },
      load: () => import('./features/paging.js'),
    },
    html: { props: [], load: () => import('./features/html.js') },
    localGroups: {
      props: {
        groupBy: undefined,
        groupOptions: undefined,
        treeData: undefined,
        detail: undefined,
        groupDataSource: undefined,
      },
      load: () => import('./features/local-groups.js'),
    },
    transition: {
      props: { transition: 'none' },
      load: () => import('./features/transition.js'),
    },
    media: {
      props: { mediaField: undefined },
      load: () => import('./features/media.js'),
    },
    facets: {
      props: { facets: [] },
      load: () => import('./features/facets.js'),
    },
    remote: {
      props: [],
      load: () => import('./features/remote.js'),
    },
    breakpoints: {
      props: { breakpoints: undefined },
      load: () => import('./features/breakpoints.js'),
    },
    persistedLayout: {
      props: { persistLayout: false },
      load: () => import('./features/persisted-layout.js'),
    },
    hooks: {
      props: {
        itemRendered: undefined,
        itemUpdated: undefined,
        itemRemoved: undefined,
        viewRendered: undefined,
      },
      load: () => import('./features/hooks.js'),
    },
    masonry: {
      props: [],
      load: () => import('./features/masonry.js'),
    },
    lasso: {
      props: { lassoSelection: false },
      load: () => import('./features/lasso.js'),
    },
    testIds: {
      props: { testIds: undefined },
      load: () => import('./features/test-ids.js'),
    },
    testMode: {
      props: { testMode: undefined, onSettled: undefined },
      load: () => import('./features/test-mode.js'),
    },
    stickyWarn: {
      props: { stickyHeader: false, stickyFooter: false },
      load: () => import('./features/sticky-warn.js'),
    },
  });

  static override styles = [
    DATA_VIEW_CORE_STYLES,
    WarElement.styles,
    DATA_VIEW_LAYOUT_STYLES,
  ];

  /** Recommended device profiles; an explicit breakpoints map always wins. */
  static readonly recommendedProfiles: Record<
    string,
    WarDataViewBreakpointOverrides
  > = {
    0: { layout: 'list' },
    600: { layout: 'grid', columns: 3 },
    1024: { layout: 'grid', columns: 4, density: 'compact' },
  };

  /** @internal */ static readonly customLayouts = new Map<
    string,
    WarDataViewLayoutDefinition
  >();

  /** Registers a custom layout; duplicate names and built-in names throw. */
  static registerLayout(definition: WarDataViewLayoutDefinition): void {
    const builtIn = [
      'list',
      'grid',
      'compact',
      'dense',
      'table',
      'strip',
      'masonry',
    ];
    if (
      builtIn.includes(definition.name) ||
      WarDataView.customLayouts.has(definition.name)
    )
      throw new Error(
        `WarDataView: layout "${definition.name}" is already registered`,
      );
    WarDataView.customLayouts.set(definition.name, definition);
    for (const view of DataViewSearchEmptyBase.liveViews) view.requestUpdate();
  }

  /**
   * Resolves once the list has rendered and nothing more is under way; `error`
   * is true when its load failed.
   */
  whenSettled(): Promise<WarDataViewSettled> {
    return loadFeature<typeof import('./features/test-mode.js')>(this, 'testMode').then((feature) =>
      feature!.getSettled(getDataViewHost(this)),
    );
  }

  /** Strip: scrolls to an item index. Grouped list: jumps to an index letter. */
  scrollToIndex(index: number): void;
  scrollToIndex(letter: string): boolean;
  scrollToIndex(
    index: number,
    options: WarDataViewScrollToIndexOptions,
  ): Promise<void>;
  scrollToIndex(
    target: number | string,
    options?: WarDataViewScrollToIndexOptions,
  ): boolean | void | Promise<void> {
    return scrollToIndex(getDataViewHost(this), target, options);
  }

  /** Unregisters a layout; views showing it fall back to list with source 'api'. */
  static unregisterLayout(name: string): void {
    if (!WarDataView.customLayouts.delete(name)) return;
    for (const view of DataViewSearchEmptyBase.liveViews) {
      if (view.layout === name) view.setLayout('list', 'api');
      view.requestUpdate();
    }
  }
}

defineWarElement('data-view', WarDataView);
