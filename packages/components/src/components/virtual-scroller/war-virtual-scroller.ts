import * as theming from './virtual-scroller-theme.js';
import * as perfKit from './virtual-scroller-perf.js';
import * as envKit from './virtual-scroller-env.js';
import * as coreKit from './virtual-scroller-core.js';
import * as devKit from './virtual-scroller-dev.js';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import { virtualScrollerStyles } from './virtual-scroller-styles.js';
import { virtualScrollerSkinStyles } from './virtual-scroller-skin.js';
import { virtualScrollerRegisterLocale } from './virtual-scroller-a11y.js';
import { virtualScrollerRegisterIndexStrategy } from './virtual-scroller-index.js';
import {
  virtualScrollerMemoryStore,
  virtualScrollerStorageStore,
  virtualScrollerHistoryStore,
} from './virtual-scroller-scroll.js';
import { defineFeatures } from '../../base/features.js';
import { VirtualScrollerFeaturePaint } from './virtual-scroller-feature-paint.js';
import type { WarVirtualScrollerIndexStrategy } from './virtual-scroller-api-types.js';

export type {
  WarVirtualScrollerTemplateResult,
  WarVirtualScrollerIndexStrategy,
  WarVirtualScrollerDevWarning,
  WarVirtualScrollerMeasurementProvider,
  WarVirtualScrollerRange,
  WarVirtualScrollerItemContext,
  WarVirtualScrollerVirtualItem,
  WarVirtualScrollerState,
  WarVirtualScrollerSizes,
  WarVirtualScrollerSnapshot,
} from './virtual-scroller-api-types.js';

/**
 * Renders only the items of a long list that are in view.
 *
 * @tag war-virtual-scroller
 * @fires war-rangechange - The mounted range changed.
 * @fires war-scroll - The list scrolled.
 * @fires war-measure - An item size was measured.
 * @slot - Not used; items come from `items` and `renderItem`.
 * @csspart viewport - The scrolling box.
 * @csspart sizer - The box that holds the full scroll size.
 * @csspart item - One mounted item.
 * @csspart debug - The debug overlay.
 */
export class WarVirtualScroller extends VirtualScrollerFeaturePaint {
  static readonly suffix = 'virtual-scroller';

  /** Places a saved position can go: memory, a Storage or the history entry. */
  static readonly stores = {
    memory: virtualScrollerMemoryStore,
    storage: virtualScrollerStorageStore,
    history: virtualScrollerHistoryStore,
  };

  /** The token manifest, theme builder and skin sheet, for tools and docs. */
  static readonly theming = {
    ...theming,
    skinCss: virtualScrollerSkinStyles.cssText,
    styleCss: virtualScrollerStyles.cssText,
  };

  static override styles = [
    WarKitElement.styles as never,
    virtualScrollerStyles,
    virtualScrollerSkinStyles,
  ];

  /** Loaded when one of their properties is set; `virtual-scroller/full` loads all. */
  static override features = defineFeatures({
    swipe: {
      props: { swipeActions: null },
      load: () => import('./features/swipe.js'),
    },
    fallback: {
      props: { fallbackStrategy: null, customScrollbar: false },
      load: () => import('./features/fallback.js'),
    },
    source: {
      props: { fetchRange: null },
      load: () => import('./features/source.js'),
    },
    grid: { props: [], load: () => import('./features/grid.js') },
    rail: {
      props: { indexRail: false },
      load: () => import('./features/rail.js'),
    },
    reorder: {
      props: { reorderable: false },
      load: () => import('./features/reorder.js'),
    },
    translations: {
      props: [],
      load: () => import('./features/translations.js'),
    },
  });

  /** Adds or extends the built-in texts of a language for every list. */
  static registerLocale(
    locale: string,
    messages: Record<string, string>,
  ): void {
    virtualScrollerRegisterLocale(locale, messages);
  }

  /** Adds a way to group items on the index rail, for example a Chinese pinyin key. */
  static registerIndexStrategy(
    name: string,
    strategy: WarVirtualScrollerIndexStrategy,
  ): void {
    virtualScrollerRegisterIndexStrategy(name, strategy);
  }

  /** Warning configuration, shared by every scroller. */
  static readonly dev = {
    configureWarDevWarnings: devKit.configureWarDevWarnings,
    defaults: devKit.WAR_VIRTUAL_DEFAULTS,
    codes: devKit.WarDevWarningCode,
    createMockMeasurer: devKit.createMockMeasurer,
    WarDevWarningError: devKit.WarDevWarningError,
    fixtureRegistry: devKit.fixtureRegistry,
    toHaveRenderedRange: devKit.toHaveRenderedRange,
    toNotRenderIndex: devKit.toNotRenderIndex,
    getRenderedIndices: devKit.getRenderedIndices,
  };

  /** The headless core. */
  static readonly core = {
    createVirtualizer: coreKit.createVirtualizer,
  };

  /** Server markup for a first paint, and the range it holds. */
  static readonly ssr = {
    render: envKit.renderVirtualScrollerSsr,
    range: envKit.virtualScrollerSsrRange,
  };

  /** The numbers behind the published budgets. */
  static readonly performance = {
    budgets: perfKit.virtualScrollerBudgets,
    history: perfKit.virtualScrollerBudgetHistory,
    math: perfKit.WarVirtualMath,
    compareBenchmarks: perfKit.compareBenchmarks,
  };
}

defineWarElement('virtual-scroller', WarVirtualScroller);

declare global {
  interface HTMLElementTagNameMap {
    'war-virtual-scroller': WarVirtualScroller;
  }
}
