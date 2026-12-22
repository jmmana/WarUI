/** The scrolling grid: its ARIA attributes, its events and the drawn window. */
import { html } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { formatPixels, getCellId } from './spreadsheet-geometry.js';
import { handleGridEvent } from './spreadsheet-events.js';
import { renderCells } from './spreadsheet-cells.js';
import {
  COLUMN_HEADER_HEIGHT,
  ROW_HEADER_WIDTH,
} from './spreadsheet-layout.js';
import type { SpreadsheetUi } from './spreadsheet-ui.js';

function handleGridScroll(ui: SpreadsheetUi, event: Event): void {
  const grid = event.currentTarget as HTMLElement;
  ui.scrollTop = grid.scrollTop;
  ui.scrollLeft = Math.abs(grid.scrollLeft);
  ui.refresh();
}

function renderStage(ui: SpreadsheetUi) {
  const { rows, columns } = ui.layout;
  return html`<div
    role="presentation"
    style=${styleMap({
      'inline-size': formatPixels(columns.total + ROW_HEADER_WIDTH),
      'block-size': formatPixels(rows.total + COLUMN_HEADER_HEIGHT),
    })}
  >
    <div
      class="stage"
      role="presentation"
      style=${styleMap({ 'inline-size': formatPixels(ui.width), 'block-size': formatPixels(ui.height) })}
    >
      ${renderCells(ui, ui.interaction?.renderEditor(ui) ?? '')}
    </div>
  </div>`;
}

/** Renders the grid and the tool panel over it. */
export function renderGrid(ui: SpreadsheetUi) {
  const { host, session } = ui;
  const { rows, columns } = ui.layout;
  const { active } = session.selection;
  const handleUp = (e: PointerEvent) =>
    handleGridEvent(ui, e, (m, p) => m.handlePointerUp(ui, p));
  return html`<div class="body">
    <div
      class="scroller"
      part="grid"
      role="grid"
      tabindex="0"
      aria-label=${host.label || session.sheet.name}
      aria-rowcount=${rows.count + 1}
      aria-colcount=${columns.count + 1}
      aria-multiselectable="true"
      aria-readonly=${host.readonly ? 'true' : 'false'}
      aria-activedescendant=${getCellId(active.row, active.column)}
      @scroll=${(e: Event) => handleGridScroll(ui, e)}
      @keydown=${(e: KeyboardEvent) => handleGridEvent(ui, e, (m, k) => m.handleGridKey(ui, k))}
      @copy=${(e: ClipboardEvent) => handleGridEvent(ui, e, (m, c) => m.handleCopy(ui, c, false))}
      @cut=${(e: ClipboardEvent) => handleGridEvent(ui, e, (m, c) => m.handleCopy(ui, c, true))}
      @paste=${(e: ClipboardEvent) => handleGridEvent(ui, e, (m, c) => m.handlePaste(ui, c))}
      @pointerdown=${(e: PointerEvent) => handleGridEvent(ui, e, (m, p) => m.handlePointerDown(ui, p))}
      @pointermove=${(e: PointerEvent) => ui.interaction?.handlePointerMove(ui, e)}
      @pointerup=${handleUp}
      @pointercancel=${handleUp}
      @click=${(e: PointerEvent) => handleGridEvent(ui, e, (m, p) => m.handleTap(ui, p))}
      @dblclick=${(e: MouseEvent) => handleGridEvent(ui, e, (m, p) => m.handleDoubleClick(ui, p))}
    >
      ${renderStage(ui)}
    </div>
    ${ui.tools?.renderTool(ui) ?? ''}
  </div>`;
}
