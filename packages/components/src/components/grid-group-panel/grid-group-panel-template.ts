import { html, nothing, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { GridGroupPanelHost } from './grid-group-panel-host.js';

/** Handles a key press on a grouped-column chip: delete or reorder. */
function handleChipKeydown(
  host: GridGroupPanelHost,
  event: KeyboardEvent,
  id: string,
  index: number,
): void {
  if (event.key === 'Delete') {
    event.preventDefault();
    host.handleColumnRemove(id, index);
  } else if (
    event.ctrlKey &&
    (event.key === 'ArrowLeft' || event.key === 'ArrowRight')
  ) {
    event.preventDefault();
    const forward = host.direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    host.applyColumnMove(id, index + (event.key === forward ? 1 : -1));
  }
}

/** Renders one grouped-column chip with its remove button. */
function renderGroupChip(
  host: GridGroupPanelHost,
  id: string,
  index: number,
): TemplateResult {
  return html` <li
    @dragover=${host.handleDragOver}
    @drop=${(event: DragEvent) => host.handleDrop(event, index)}
  >
    <button
      type="button"
      data-chip=${id}
      draggable="true"
      aria-label=${host.getText('gridGroupPanelChip', { column: id, level: index + 1 })}
      @dragstart=${(event: DragEvent) => host.handleDragStart(event, { id }, true)}
      @dragend=${host.handleDragEnd}
      @pointerdown=${(event: PointerEvent) =>
        host.handleTouchStart(event, { id }, true)}
      @pointerup=${host.handleTouchEnd}
      @pointercancel=${host.handleTouchCancel}
      @keydown=${(event: KeyboardEvent) =>
        handleChipKeydown(host, event, id, index)}
    >
      ${id}
    </button>
    <button
      type="button"
      aria-label=${host.getText('gridGroupPanelRemove', { column: id })}
      @click=${() => host.handleColumnRemove(id, index)}
    >
      ×
    </button>
  </li>`;
}

/** Renders the drop toolbar with the grouped-column chips or the placeholder. */
function renderGroupToolbar(
  host: GridGroupPanelHost,
  ids: readonly string[],
  placeholder: string | undefined,
): TemplateResult {
  return html`<div
    role="toolbar"
    aria-label=${host.getText('gridGroupPanelToolbar')}
    @dragover=${host.handleDragOver}
    @drop=${(event: DragEvent) => host.handleDrop(event)}
  >
    ${ids.length === 0
      ? html`<span>${placeholder ?? host.getText('gridGroupPanelPlaceholder')}</span>`
      : html`<ol>
          ${repeat(
            ids,
            (id) => id,
            (id, index) => renderGroupChip(host, id, index),
          )}
        </ol>`}
  </div>`;
}

/** Renders the draggable column buttons that start a grouping. */
function renderGroupColumns(
  host: GridGroupPanelHost,
  ids: readonly string[],
): TemplateResult {
  const grid = host.grid;
  return html`<div class="columns" role="group" aria-label=${host.getText('gridGroupPanelActions')}>
    ${grid?.getColumns().map(
      (column) =>
        html` <button
          type="button"
          data-column=${column.id}
          draggable="true"
          aria-label=${host.getText('gridGroupPanelAdd', { column: column.id })}
          aria-disabled=${String(column.groupable === false || ids.includes(column.id))}
          @click=${() => host.handleColumnActivate(column)}
          @pointerdown=${(event: PointerEvent) =>
            host.handleTouchStart(event, column, false)}
          @pointerup=${host.handleTouchEnd}
          @pointercancel=${host.handleTouchCancel}
          @dragstart=${(event: DragEvent) =>
            host.handleDragStart(event, column, false)}
          @dragend=${host.handleDragEnd}
        >
          ${column.id}
        </button>`,
    )}
  </div>`;
}

/** Renders the whole grouping panel, or nothing when the grid hides it. */
export function renderGroupPanel(host: GridGroupPanelHost) {
  const grid = host.grid;
  const panel = grid?.getGroupingOptions().panel;
  if (!grid || !panel?.visible) return nothing;
  const ids = grid.getGroupBy();
  return html`
    ${renderGroupToolbar(host, ids, panel.placeholderText)}
    ${renderGroupColumns(host, ids)}
    <div class="announcement" aria-live="polite">${host.announcement}</div>
  `;
}
