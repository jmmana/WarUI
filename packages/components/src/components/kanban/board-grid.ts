import { html, nothing, type TemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import type { CardShell, CellShell } from './board-shell.js';

/* A list item cannot be a row (axe `aria-allowed-role`), so grid mode uses its own elements. */

/** The attributes of one list of cards drawn as a grid. */
export interface GridCell extends CellShell {
  readonly label: string;
  readonly total: number;
  readonly isMultiple: boolean;
}

/** Renders one list of cards as a grid; without rows it has no role. */
export function renderGridCell(
  cell: GridCell,
  rows: unknown,
  marker: unknown,
): TemplateResult {
  return html`<div
    class="war-kanban-cards"
    role=${cell.total ? 'grid' : nothing}
    aria-label=${cell.total ? cell.label : nothing}
    aria-rowcount=${cell.total || nothing}
    aria-multiselectable=${cell.total && cell.isMultiple ? 'true' : nothing}
    data-cell=${cell.key}
    data-column=${cell.columnId}
    data-lane=${cell.laneId ?? nothing}
    ?data-long=${cell.isLong}
    ?data-virtual=${cell.isVirtual}
    ?data-over=${cell.isOver}
    ?data-blocked=${cell.isBlocked}
  >
    ${rows} ${marker}
  </div>`;
}

/** Renders one card as a row with one cell. */
export function renderGridRow(
  card: CardShell,
  content: unknown,
  isSelectable: boolean,
): TemplateResult {
  return html`<div
    class="war-kanban-card"
    part="card"
    role="row"
    data-card-id=${card.id}
    aria-rowindex=${card.position + 1}
    aria-selected=${isSelectable ? String(Boolean(card.isSelected)) : nothing}
    tabindex=${card.tabIndex ?? nothing}
    aria-describedby=${card.describedBy ?? nothing}
    ?data-movable=${card.isMovable}
    ?data-selected=${card.isSelected}
    ?data-dragged=${card.isDragged}
    ?data-pending=${card.isPending}
    aria-busy=${card.isPending ? 'true' : nothing}
  >
    <div class="war-kanban-gridcell" role="gridcell">${content}</div>
  </div>`;
}

/** Renders the empty height that stands for cards not mounted. */
export function renderSpace(height: number, isGrid: boolean): TemplateResult {
  const size = styleMap({ blockSize: `${Math.max(0, height)}px` });
  return isGrid
    ? html`<div
        class="war-kanban-space"
        role="presentation"
        style=${size}
      ></div>`
    : html`<li
        class="war-kanban-space"
        role="presentation"
        style=${size}
      ></li>`;
}

/** Renders the mark of the place where a dragged card would land. */
export function renderDropMarker(isGrid: boolean): TemplateResult {
  return isGrid
    ? html`<div
        class="war-kanban-drop"
        part="drop-indicator"
        role="presentation"
      ></div>`
    : html`<li
        class="war-kanban-drop"
        part="drop-indicator"
        role="presentation"
      ></li>`;
}
