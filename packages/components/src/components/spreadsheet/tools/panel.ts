/** The panel of the open tool: find, filter, cell format or rules. */
import { html, nothing } from 'lit';
import { findRender, foundKeys } from './find.js';
import { filterRender } from './filter-menu.js';
import { formatRender } from './format-panel.js';
import { rulesRender } from './rules-panel.js';
import type { SpreadsheetUi } from '../spreadsheet-ui.js';

export { foundKeys };

const panels = {
  find: findRender,
  filter: filterRender,
  format: formatRender,
  rules: rulesRender,
};

export type ToolName = keyof typeof panels;

export function renderTool(ui: SpreadsheetUi) {
  const name = ui.tool;
  if (!name) return nothing;
  return html`<div
    class="panel"
    part="panel"
    role="dialog"
    aria-label=${ui.text(name)}
    @keydown=${(e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      ui.closeTool();
    }}
  >
    <div class="panel-head">
      <strong>${ui.text(name)}</strong>
      <button type="button" aria-label=${ui.text('close')} @click=${() => ui.closeTool()}>×</button>
    </div>
    ${panels[name](ui)}
  </div>`;
}
