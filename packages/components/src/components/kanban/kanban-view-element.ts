import type { PropertyDeclarations } from 'lit';
import { KanbanColumnElement } from './kanban-column-element.js';
import type { KanbanColumnTemplate } from './kanban-types.js';

/** How the board arranges its columns: groups of sub-columns. */
export class KanbanViewElement extends KanbanColumnElement {
  static override properties: PropertyDeclarations = {
    groupHeaderTemplate: { attribute: false },
    maxNestingDepth: { type: Number, attribute: 'max-nesting-depth' },
  };

  /** Draws the header of a column that has sub-columns. */
  declare groupHeaderTemplate: KanbanColumnTemplate | undefined;
  /** Levels of columns drawn; 2 is one level of sub-columns. */
  declare maxNestingDepth: number | undefined;
}
