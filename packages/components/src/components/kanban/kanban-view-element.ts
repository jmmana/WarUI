import type { PropertyDeclarations, PropertyValues } from 'lit';
import { KanbanColumnElement } from './kanban-column-element.js';
import type { KanbanColumnTemplate } from './kanban-types.js';

/** How the board arranges its columns: groups of sub-columns and orientation. */
export class KanbanViewElement extends KanbanColumnElement {
  static override properties: PropertyDeclarations = {
    groupHeaderTemplate: { attribute: false },
    maxNestingDepth: { type: Number, attribute: 'max-nesting-depth' },
    orientation: { reflect: true },
    laneHeight: { type: Number, attribute: 'lane-height' },
    laneHeaderPosition: { attribute: 'lane-header-position', reflect: true },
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
