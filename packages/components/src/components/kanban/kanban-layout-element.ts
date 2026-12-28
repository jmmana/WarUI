import type { PropertyDeclarations } from 'lit';
import { loadFeature } from '../../base/features.js';
import { WarElement } from '../../base/war-element.js';
import type {
  KanbanColumnTemplate,
  KanbanDensity,
  KanbanEmptyBoardMode,
  KanbanEmptyTemplate,
  KanbanScrollbarStyle,
  KanbanScrollMode,
} from './kanban-types.js';

/** The layout options of the board: scrolling, sticky headers, density and empty states. */
export class KanbanLayoutElement extends WarElement {
  static override properties: PropertyDeclarations = {
    columnMinWidth: { type: Number, attribute: 'column-min-width' },
    columnMaxWidth: { type: Number, attribute: 'column-max-width' },
    headerSticky: { type: Boolean, attribute: 'header-sticky' },
    footerSticky: { type: Boolean, attribute: 'footer-sticky' },
    announceFooter: { type: Boolean, attribute: 'announce-footer' },
    horizontalScroll: { attribute: 'horizontal-scroll', reflect: true },
    scrollbarStyle: { attribute: 'scrollbar-style', reflect: true },
    wheelScrollHorizontal: {
      type: Boolean,
      attribute: 'wheel-scroll-horizontal',
    },
    scrollMode: { attribute: 'scroll-mode', reflect: true },
    stickyColumnHeaders: {
      type: Boolean,
      attribute: 'sticky-column-headers',
      reflect: true,
    },
    stickyOffset: { type: Number, attribute: 'sticky-offset' },
    density: { reflect: true },
    emptyBoardMode: { attribute: 'empty-board-mode' },
    emptyBoardText: { attribute: 'empty-board-text' },
    emptyBoardTemplate: { attribute: false },
    emptyColumnText: { attribute: 'empty-column-text' },
    emptyColumnTemplate: { attribute: false },
    columnMinBodyHeight: { type: Number, attribute: 'column-min-body-height' },
  };

  declare columnMinWidth: number | undefined;
  declare columnMaxWidth: number | undefined;
  declare headerSticky: boolean;
  declare footerSticky: boolean;
  declare announceFooter: boolean;
  declare horizontalScroll: 'auto' | 'hidden' | undefined;
  declare scrollbarStyle: KanbanScrollbarStyle | undefined;
  /** A plain wheel over the board background scrolls sideways. */
  declare wheelScrollHorizontal: boolean | undefined;
  /** `column` scrolls each long column; `board` scrolls all of them together. */
  declare scrollMode: KanbanScrollMode | undefined;
  declare stickyColumnHeaders: boolean | undefined;
  /** Pixels between the top of the board and a sticky column header. */
  declare stickyOffset: number | undefined;
  declare density: KanbanDensity | undefined;
  declare emptyBoardMode: KanbanEmptyBoardMode | undefined;
  declare emptyBoardText: string | undefined;
  declare emptyBoardTemplate: KanbanEmptyTemplate | undefined;
  declare emptyColumnText: string | undefined;
  declare emptyColumnTemplate: KanbanColumnTemplate | undefined;
  declare columnMinBodyHeight: number | undefined;

  /**
   * Calls a function of a lazy feature with the board, loading the feature first
   * when it has not arrived; calls keep their order.
   */
  protected handleCall(
    feature: string,
    name: string,
    ...args: unknown[]
  ): void {
    const run = (module: object | undefined): void => {
      const calls = module as Record<string, (...all: unknown[]) => void>;
      calls?.[name]!(this, ...args);
    };
    const loaded = this.feature<object>(feature);
    if (loaded) run(loaded);
    else void loadFeature<object>(this, feature).then(run);
  }

  /** Pixels scrolled from the start edge; positive in both text directions. */
  override get scrollLeft(): number {
    const board = this.renderRoot?.querySelector('[part="board"]');
    return Math.abs(board?.scrollLeft ?? 0);
  }

  override set scrollLeft(value: number) {
    this.handleCall('board', 'setBoardScroll', value);
  }
}
