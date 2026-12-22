/** The first view, and how the interaction code is brought in. */
import { html } from 'lit';
import { renderGrid } from './spreadsheet-grid.js';
import { renderPlaceholder, renderStatus } from './spreadsheet-status.js';
import type { SpreadsheetUi } from './spreadsheet-ui.js';

/** Renders the whole element; empty bars hold the place of the chrome. */
export function renderSpreadsheet(ui: SpreadsheetUi) {
  const { host, interaction } = ui;
  return html`${host.hideToolbar ? '' : (interaction?.renderToolbar(ui) ?? renderPlaceholder('toolbar'))}
  ${host.hideFormulaBar ? '' : (interaction?.renderFormulaBar(ui) ?? renderPlaceholder('bar'))}
  ${renderGrid(ui)}
  ${host.hideTabs ? '' : (interaction?.renderTabs(ui) ?? renderPlaceholder('tabs'))}
  ${renderStatus(ui)}`;
}

/** Loads the code of the visible chrome; with only cells to show it can wait. */
export function loadChrome(ui: SpreadsheetUi): void {
  const { host } = ui;
  const hasChrome = !host.hideToolbar || !host.hideFormulaBar || !host.hideTabs;
  if (hasChrome && !ui.interaction) void ui.loadInteraction();
}

/** Loads the code when the pointer or the focus arrives, before the first key. */
export function handlePreload(ui: SpreadsheetUi): () => void {
  const events = ['pointerenter', 'pointerdown', 'focusin'];
  const preload = () => void ui.loadInteraction();
  for (const type of events)
    ui.host.addEventListener(type, preload, { once: true });
  return () => {
    for (const type of events) ui.host.removeEventListener(type, preload);
  };
}

/** Runs a public method that needs the interaction code. */
export async function handleCommandCall(
  ui: SpreadsheetUi,
  action: (
    module: NonNullable<SpreadsheetUi['interaction']>,
  ) => Promise<boolean>,
): Promise<boolean> {
  const module = await ui.loadInteraction();
  return module ? action(module) : false;
}
