/** The first view, and how the interaction code is brought in. */
import { html } from 'lit';
import { renderGrid } from './spreadsheet-grid.js';
import { renderPlaceholder, renderStatus } from './spreadsheet-status.js';
import type { SpreadsheetUi } from './spreadsheet-ui.js';

/** What the server drew, while its markup still waits for the first render. */
function getServerView(ui: SpreadsheetUi): 'none' | 'plain' | 'full' {
  const root = ui.host.shadowRoot;
  if (ui.host.hasUpdated || !root?.querySelector('.scroller')) return 'none';
  const isPlain = [...root.children].some(
    (part) => part.getAttribute('aria-hidden') === 'true',
  );
  return isPlain ? 'plain' : 'full';
}

/** Loads, before the first render, the code that drew the server chrome. */
export function loadServerChrome(
  ui: SpreadsheetUi,
): Promise<unknown> | undefined {
  if (ui.interaction || getServerView(ui) !== 'full') return undefined;
  return ui.loadInteraction();
}

/** Renders the whole element; empty bars hold the place of the chrome. */
export function renderSpreadsheet(ui: SpreadsheetUi) {
  const { host } = ui;
  // The first render over server markup must match it: no chrome, no chrome.
  const isPlain = getServerView(ui) === 'plain';
  if (isPlain && ui.interaction)
    void host.updateComplete.then(() => ui.refresh());
  const interaction = isPlain ? undefined : ui.interaction;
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

/** Writes the workbook as a file, once the code that does it is here. */
export async function loadExport(
  ui: SpreadsheetUi,
  format: 'csv' | 'xlsx',
): Promise<Blob | undefined> {
  return (await ui.loadInteraction())?.createExport(ui, format);
}
