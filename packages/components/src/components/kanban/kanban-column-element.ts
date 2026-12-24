import type { PropertyDeclarations } from 'lit';
import { loadFeature } from '../../base/features.js';
import { KanbanLayoutElement } from './kanban-layout-element.js';
import { isLayoutState } from './kanban-layout-state.js';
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

  /** Version of the objects `getLayoutState` returns. */
  get layoutStateVersion(): number {
    return 1;
  }

  /**
   * Calls a function of the board code with the board, loading it first when it
   * has not arrived; calls keep their order.
   */
  protected handleCall(name: string, ...args: unknown[]): void {
    const run = (module: object | undefined): void => {
      const calls = module as Record<string, (...all: unknown[]) => void>;
      calls?.[name]!(this, ...args);
    };
    const loaded = this.feature<object>('board');
    if (loaded) run(loaded);
    else void loadFeature<object>(this, 'board').then(run);
  }

  collapseColumn(columnId: string): void {
    this.handleCall('setColumnCollapsed', columnId, true);
  }

  expandColumn(columnId: string): void {
    this.handleCall('setColumnCollapsed', columnId, false);
  }

  /** Sets the width of a column, kept within its minimum and maximum. */
  setColumnWidth(columnId: string, width: number): void {
    this.handleCall('setColumnWidth', columnId, width);
  }

  pinColumn(columnId: string, side: 'start' | 'end' = 'start'): void {
    this.handleCall('setColumnPin', columnId, side);
  }

  unpinColumn(columnId: string): void {
    this.handleCall('setColumnPin', columnId, 'none');
  }

  /** Brings a column into view; rejects when there is no such column. */
  scrollToColumn(
    columnId: string,
    options?: KanbanScrollToOptions,
  ): Promise<void> {
    return loadFeature<BoardFeature>(this, 'board').then((board) => {
      if (!board) throw new Error('WarKanban: the board code did not load');
      return board.handleColumnRequest(this, columnId, options);
    });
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

  /**
   * Applies a saved layout, object or JSON; false when it cannot be read. Invalid
   * values are ignored. Before the board code or the columns are there, it is kept
   * and applied when they arrive.
   */
  setLayoutState(state: KanbanLayoutState | string): boolean {
    this.handleCall('setLayoutState', state, this.layoutStateVersion);
    return isLayoutState(state, this.layoutStateVersion);
  }
}
