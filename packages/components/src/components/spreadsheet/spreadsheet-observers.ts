/** What the element keeps in step after it draws: size, rules and filters. */
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { loadFeature } from '../../base/features.js';
import { closestAttribute } from '../../base/locale-watch.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import type { SpreadsheetUi } from './spreadsheet-ui.js';
import type * as formula from './features/formula.js';
import type * as rules from './features/rules.js';

const appliedFilters = new WeakMap<SpreadsheetUi, unknown>();

/** Measures the grid on every resize, which decides how many cells are drawn. */
export function createGridObserver(
  ui: SpreadsheetUi,
): ResizeObserver | undefined {
  if (typeof ResizeObserver !== 'function') return undefined;
  const grid = ui.grid;
  if (!grid) return undefined;
  const observer = new ResizeObserver(() => {
    if (grid.clientWidth === ui.width && grid.clientHeight === ui.height)
      return;
    ui.width = grid.clientWidth;
    ui.height = grid.clientHeight;
    ui.refresh();
  });
  observer.observe(grid);
  return observer;
}

/** Forgets which filter was applied, after a new workbook. */
export function handleFilterReset(ui: SpreadsheetUi): void {
  ui.filtered = [];
  appliedFilters.delete(ui);
}

/** Loads the rules and filters code when the shown sheet has them. */
export function loadSheetFeatures(ui: SpreadsheetUi): void {
  const { meta } = ui.session.sheet;
  if (!ui.rules && (meta.conditionalFormats.length || meta.validations.length))
    void loadFeature<typeof rules>(ui.host, 'rules').then((module) => {
      ui.rules = module;
      ui.refresh();
    });
  if (meta.filter && !ui.tools) {
    void ui.loadTools().then(() => ui.refresh());
    return;
  }
  const filter = meta.filter ?? null;
  if (appliedFilters.has(ui) && appliedFilters.get(ui) === filter) return;
  appliedFilters.set(ui, filter);
  ui.filtered = [];
  if (meta.filter) ui.tools!.applyFilters(ui);
}

/** Loads the calculation engine into the session; true when it was attached. */
export async function loadEngine(ui: SpreadsheetUi): Promise<boolean> {
  const module = await loadFeature<typeof formula>(ui.host, 'formula');
  if (!module) {
    ui.say(ui.text('loadError'));
    return false;
  }
  const { session } = ui;
  if (session.engine) return false;
  session.attachEngine(module.createCalculationEngine(() => session.book));
  return true;
}

/** Applies the language and currency in force to the texts and the formats. */
export function applyLocale(ui: SpreadsheetUi): void {
  const locale = resolveLocale(
    WarUIConfig.get().locale,
    closestAttribute(ui.host, 'lang'),
  );
  ui.language = locale;
  ui.session.format = { locale, currency: ui.host.currency };
}
