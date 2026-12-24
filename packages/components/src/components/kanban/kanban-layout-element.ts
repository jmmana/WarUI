import type { PropertyDeclarations, PropertyValues } from 'lit';
import { WarElement } from '../../base/war-element.js';
import type {
  KanbanColumnTemplate,
  KanbanDensity,
  KanbanEmptyBoardMode,
  KanbanEmptyTemplate,
  KanbanScrollbarStyle,
  KanbanScrollMode,
} from './kanban-types.js';

type BoardFeature = typeof import('./features/board.js');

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

  private restoreScroll: (() => void) | undefined;

  private getBoard(): HTMLElement | null {
    return (
      this.renderRoot?.querySelector<HTMLElement>('[part="board"]') ?? null
    );
  }

  /** Pixels scrolled from the start edge; positive in both text directions. */
  override get scrollLeft(): number {
    return Math.abs(this.getBoard()?.scrollLeft ?? 0);
  }

  override set scrollLeft(value: number) {
    const board = this.getBoard();
    if (!board) return;
    this.feature<BoardFeature>('board')?.setScrollSource(board);
    board.scrollLeft = this.direction === 'rtl' ? -value : value;
  }

  /** Remembers what is in view before the scroll mode changes. @exception default-path */
  protected override willUpdate(changes: PropertyValues): void {
    super.willUpdate(changes);
    if (changes.has('scrollMode') && this.hasUpdated)
      this.restoreScroll = this.feature<BoardFeature>(
        'board',
      )?.getScrollRestore(this.renderRoot);
  }

  /** Scrolls back after a mode change and reports a new density. @exception default-path */
  protected override updated(changes: PropertyValues): void {
    super.updated(changes);
    this.restoreScroll?.();
    this.restoreScroll = undefined;
    const previous: unknown = changes.get('density');
    if (previous !== undefined)
      this.emit('density-change', {
        previous,
        density: this.density,
      });
  }
}
