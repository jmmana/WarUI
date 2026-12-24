import type { PropertyDeclarations, PropertyValues } from 'lit';
import { KanbanLayoutElement } from './kanban-layout-element.js';
import type {
  KanbanColumnError,
  KanbanLayoutState,
  KanbanPinSide,
  KanbanScrollToOptions,
} from './kanban-types.js';

type BoardFeature = typeof import('./features/board.js');

/** What the user can change about columns: collapse, width, pin, scroll to and save. */
export class KanbanColumnElement extends KanbanLayoutElement {
  static override properties: PropertyDeclarations = {
    columnErrors: { attribute: false },
    showErrorDetails: { type: Boolean, attribute: 'show-error-details' },
    collapsible: { type: Boolean },
    collapsedColumnIds: { attribute: false },
    collapsedWidth: { type: Number, attribute: 'collapsed-width' },
    resizableColumns: { type: Boolean, attribute: 'resizable-columns' },
    columnWidths: { attribute: false },
    pinnedColumns: { attribute: false },
    snapToColumns: {
      type: Boolean,
      attribute: 'snap-to-columns',
      reflect: true,
    },
    scrollBehavior: { attribute: 'scroll-behavior' },
    layoutStateDebounce: { type: Number, attribute: 'layout-state-debounce' },
  };

  /** Load errors by column id; a failed column keeps its cards. */
  declare columnErrors: Readonly<Record<string, KanbanColumnError>> | undefined;
  declare showErrorDetails: boolean | undefined;
  declare collapsible: boolean | undefined;
  declare collapsedColumnIds: readonly string[] | undefined;
  /** Width in pixels of a collapsed column. */
  declare collapsedWidth: number | undefined;
  /** Columns can be resized by their end edge, by pointer and keyboard. */
  declare resizableColumns: boolean | undefined;
  /** Widths the user chose, by column id. */
  declare columnWidths: Readonly<Record<string, number>> | undefined;
  /** Overrides `columns[].pinned`, by column id. */
  declare pinnedColumns: Readonly<Record<string, KanbanPinSide>> | undefined;
  declare snapToColumns: boolean | undefined;
  declare scrollBehavior: 'smooth' | 'instant' | undefined;
  /** Milliseconds of quiet before `war-layout-state-change` (250). */
  declare layoutStateDebounce: number | undefined;

  private isDrawn = false;

  /** Version of the objects `getLayoutState` returns. */
  get layoutStateVersion(): number {
    return 1;
  }

  private getBoardFeature(): BoardFeature | undefined {
    return this.feature<BoardFeature>('board');
  }

  collapseColumn(columnId: string): void {
    this.getBoardFeature()?.setColumnCollapsed(this, columnId, true);
  }

  expandColumn(columnId: string): void {
    this.getBoardFeature()?.setColumnCollapsed(this, columnId, false);
  }

  /** Sets the width of a column, kept within its minimum and maximum. */
  setColumnWidth(columnId: string, width: number): void {
    this.getBoardFeature()?.setColumnWidth(this, columnId, width);
  }

  pinColumn(columnId: string, side: 'start' | 'end' = 'start'): void {
    this.getBoardFeature()?.setColumnPin(this, columnId, side);
  }

  unpinColumn(columnId: string): void {
    this.getBoardFeature()?.setColumnPin(this, columnId, 'none');
  }

  /** Brings a column into view; rejects when there is no such column. */
  scrollToColumn(
    columnId: string,
    options: KanbanScrollToOptions = {},
  ): Promise<void> {
    return (
      this.getBoardFeature()?.handleScrollTo(this, columnId, options) ??
      Promise.reject(new Error(`WarKanban: no column ${columnId}`))
    );
  }

  /** Returns the layout the user chose, ready for `JSON.stringify`. */
  getLayoutState(): KanbanLayoutState {
    return {
      version: this.layoutStateVersion,
      widths: { ...this.columnWidths },
      collapsed: [...(this.collapsedColumnIds ?? [])],
      pinned: { ...this.pinnedColumns },
      density: this.density,
      scrollLeft: this.scrollLeft,
    };
  }

  /** Applies a saved layout, object or JSON; false when it cannot be read. */
  setLayoutState(state: KanbanLayoutState | string): boolean {
    return this.getBoardFeature()?.setLayoutState(this, state) ?? false;
  }

  /** Reports layout changes and collapses columns that start collapsed. @exception default-path */
  protected override updated(changes: PropertyValues): void {
    super.updated(changes);
    const isLayout = [
      'columnWidths',
      'collapsedColumnIds',
      'pinnedColumns',
      'density',
    ].some((name) => changes.has(name));
    // What the app sets before the first draw is not a change.
    if (isLayout && this.isDrawn)
      this.getBoardFeature()?.handleLayoutChange(this);
    this.isDrawn = true;
  }
}
