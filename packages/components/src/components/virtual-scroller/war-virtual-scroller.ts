import { VirtualScrollerPropertiesLayoutScrollBase } from './virtual-scroller-base-properties-layout-scroll.js';
import { VirtualScrollerPropertiesScrollFetchBase } from './virtual-scroller-base-properties-scroll-fetch.js';
import { VirtualScrollerPropertiesLoadingGroupsBase } from './virtual-scroller-base-properties-loading-groups.js';
import { VirtualScrollerPropertiesStickyIndexBase } from './virtual-scroller-base-properties-sticky-index.js';
import { VirtualScrollerPropertiesTreeSelectionBase } from './virtual-scroller-base-properties-tree-selection.js';
import { VirtualScrollerPropertiesFocusTypeaheadBase } from './virtual-scroller-base-properties-focus-typeahead.js';
import { VirtualScrollerPropertiesAnnouncePositionBase } from './virtual-scroller-base-properties-announce-position.js';
import { VirtualScrollerPropertiesRenderFallbackBase } from './virtual-scroller-base-properties-render-fallback.js';
import { VirtualScrollerPropertiesMeasureEnvironmentBase } from './virtual-scroller-base-properties-measure-environment.js';
import { VirtualScrollerPropertiesThemeTextBase } from './virtual-scroller-base-properties-theme-text.js';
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
import { virtualScrollerMemoryStore, virtualScrollerStorageStore, virtualScrollerHistoryStore } from './virtual-scroller-scroll.js';
import { defineFeatures } from '../../base/features.js';
import type { WarVirtualScrollerTemplateResult, WarVirtualScrollerIndexStrategy, WarVirtualScrollerDevWarning, WarVirtualScrollerMeasurementProvider, WarVirtualScrollerRange, WarVirtualScrollerItemContext, WarVirtualScrollerVirtualItem, WarVirtualScrollerState, WarVirtualScrollerSizes, WarVirtualScrollerSnapshot } from './virtual-scroller-public-types.js';
import { measure } from './virtual-scroller-size-layout.js';
import { render } from './virtual-scroller-rendering-shell.js';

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
} from './virtual-scroller-public-types.js';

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
export class WarVirtualScroller extends VirtualScrollerPropertiesLayoutScrollBase {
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
  });

  static override properties = {
    ...VirtualScrollerPropertiesThemeTextBase.properties,
    ...VirtualScrollerPropertiesMeasureEnvironmentBase.properties,
    ...VirtualScrollerPropertiesRenderFallbackBase.properties,
    ...VirtualScrollerPropertiesAnnouncePositionBase.properties,
    ...VirtualScrollerPropertiesFocusTypeaheadBase.properties,
    ...VirtualScrollerPropertiesTreeSelectionBase.properties,
    ...VirtualScrollerPropertiesStickyIndexBase.properties,
    ...VirtualScrollerPropertiesLoadingGroupsBase.properties,
    ...VirtualScrollerPropertiesScrollFetchBase.properties,
    ...VirtualScrollerPropertiesLayoutScrollBase.properties,
  };

  constructor() {
    super();
    (this as unknown as { density: string }).density = 'standard';
    this.testAttributes =
      (globalThis as { process?: { env?: { NODE_ENV?: string } } }).process?.env
        ?.NODE_ENV !== 'production';
  }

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

  private static detected: 'negative' | 'reverse' | 'default' | undefined;

  private static detectModel(): 'negative' | 'reverse' | 'default' {
    try {
      const box = document.createElement('div');
      box.setAttribute('dir', 'rtl');
      const inner = document.createElement('div');
      for (const [name, value] of [
        ['position', 'fixed'],
        ['inline-size', '4px'],
        ['block-size', '1px'],
        ['overflow', 'scroll'],
        ['visibility', 'hidden'],
      ] as const)
        box.style.setProperty(name, value);
      inner.style.setProperty('inline-size', '8px');
      inner.style.setProperty('block-size', '1px');
      box.append(inner);
      document.body.append(box);
      let model: 'negative' | 'reverse' | 'default' = 'negative';
      if (box.scrollWidth <= box.clientWidth) model = 'negative';
      else if (box.scrollLeft > 0) model = 'default';
      else {
        box.scrollLeft = 1;
        model = box.scrollLeft === 0 ? 'negative' : 'reverse';
      }
      box.remove();
      return model;
    } catch {
      return 'negative';
    }
  }

  static readonly lists = new Set<WarVirtualScroller>();

  static dragging: {
    source: WarVirtualScroller;
    group: string;
    keys: unknown[];
  } | null = null;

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

  private static readonly leaks =
    typeof FinalizationRegistry === 'function'
      ? new FinalizationRegistry<string>((label) => {
          console.warn(
            `war-virtual-scroller leaked without destroy(): ${label}`,
          );
        })
      : null;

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
