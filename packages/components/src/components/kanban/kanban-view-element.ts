import type { PropertyDeclarations, PropertyValues } from 'lit';
import { KanbanColumnElement } from './kanban-column-element.js';
import type {
  KanbanBreakpoint,
  KanbanColumnTemplate,
} from './kanban-types.js';

/** How the board arranges its columns: groups, orientation, breakpoints and column virtualization. */
export class KanbanViewElement extends KanbanColumnElement {
  static override properties: PropertyDeclarations = {
    groupHeaderTemplate: { attribute: false },
    maxNestingDepth: { type: Number, attribute: 'max-nesting-depth' },
    orientation: { reflect: true },
    laneHeight: { type: Number, attribute: 'lane-height' },
    laneHeaderPosition: { attribute: 'lane-header-position', reflect: true },
    breakpoints: { attribute: false },
    currentBreakpoint: { state: true },
    virtualizeColumns: { type: Boolean, attribute: 'virtualize-columns' },
    columnOverscan: { type: Number, attribute: 'column-overscan' },
  };

  /** Draws the header of a column that has sub-columns. */
  declare groupHeaderTemplate: KanbanColumnTemplate | undefined;
  /** Levels of columns drawn; 2 is one level of sub-columns. */
  declare maxNestingDepth: number | undefined;
  /**
   * `vertical` stacks the columns as lanes. A lane is `laneHeight` tall;
   * `columns[].width`, `minWidth` and `maxWidth` then size its height, and
   * `columnWidth` and `columnWidths` do not apply.
   */
  declare orientation: 'horizontal' | 'vertical' | undefined;
  /** Pixels; unset, a lane is as tall as its cards. */
  declare laneHeight: number | undefined;
  /** Where the header of a vertical lane sits (`start`). */
  declare laneHeaderPosition: 'start' | 'top' | undefined;
  /** Options by container width; every match is merged, a later one wins. */
  declare breakpoints: readonly KanbanBreakpoint[] | undefined;
  /** The breakpoint in use; read it through `activeBreakpoint`. */
  declare protected currentBreakpoint: string | undefined;
  /**
   * Draws only the columns near the view, with widths taken from the options.
   * Boards with lanes, sub-columns or `vertical` orientation draw every column.
   */
  declare virtualizeColumns: boolean | undefined;
  /** Columns drawn beyond each edge of the view (2). */
  declare columnOverscan: number | undefined;

  /** Name of the last breakpoint that matches the container width. */
  get activeBreakpoint(): string | undefined {
    return this.currentBreakpoint;
  }

  /** Reports a change of orientation made after the first render. @exception default-path */
  protected override updated(changes: PropertyValues): void {
    const wasDrawn = this.hasOrientation;
    this.hasOrientation = true;
    super.updated(changes);
    const previous: unknown = changes.get('orientation') ?? 'horizontal';
    const orientation = this.orientation ?? 'horizontal';
    if (wasDrawn && changes.has('orientation') && previous !== orientation)
      this.emit('orientation-change', { previous, orientation });
  }

  private hasOrientation = false;
}
