/** The panel of the open tool: find, filter, cell format or rules. */
import { html, nothing } from 'lit';
import { renderFindPanel, getFoundKeys } from './find.js';
import { renderFilterMenu } from './filter-menu.js';
import { renderFormatPanel } from './format-panel.js';
import { renderRulesPanel } from './rules-panel.js';
import type { SpreadsheetUi } from '../spreadsheet-ui.js';

export { getFoundKeys as foundKeys };

const panels = {
  find: renderFindPanel,
  filter: renderFilterMenu,
  format: renderFormatPanel,
  rules: renderRulesPanel,
};

export type ToolName = keyof typeof panels;

/** Renders the open tool panel, if any. */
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
      <button
        type="button"
        aria-label=${ui.text('close')}
        @click=${() => ui.closeTool()}
      >
        ×
      </button>
    </div>
    ${panels[name](ui)}
  </div>`;
}
