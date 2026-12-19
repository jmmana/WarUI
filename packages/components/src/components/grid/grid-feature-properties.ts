import { getWarGridClass } from '@warlockcode/warui-core/grid/element';
import type { WarGridApi, WarGridRenderer } from './war-grid.js';
import { type WarGridDetailOptions, type WarGridDetailPanels, type WarGridTree, type WarGridTreeOptions } from '@warlockcode/warui-core/grid/element-tree';
import { type WarGridContextMenu, type WarGridHeaderMenu, type WarGridStatusBarOptions, type WarGridToolbarOptions } from '@warlockcode/warui-core/grid/element-chrome';
import { type WarGridValidation, type WarGridValidationOptions } from '@warlockcode/warui-core/grid/element-validation';
import { type WarGridTexts } from '@warlockcode/warui-core/grid/element-texts';
import { type WarGridChanges, type WarGridChangesOptions } from '@warlockcode/warui-core/grid/element-changes';
import { type WarGridCommand, type WarGridCommandPaletteOptions, type WarGridMenuOptions, type WarGridPersistenceOptions, type WarGridSideBarOptions } from '@warlockcode/warui-core/grid/element-workspace';
import { type WarGridAccessOptions } from '@warlockcode/warui-core/grid/element-access';
import { type WarGridServerData, type WarGridServerState } from '@warlockcode/warui-core/grid/element-server';
import { type WarGridGrouping } from '@warlockcode/warui-core/grid/element-grouping';
import { type WarGridColumnGroups } from '@warlockcode/warui-core/grid/element-column-groups';
import { type WarGridSpreadsheetOptions } from '@warlockcode/warui-core/grid/element-spreadsheet';
import { type WarGridGroupSyncOptions } from '@warlockcode/warui-core/grid/element-sync';
import { type WarGridFormulaOptions } from '@warlockcode/warui-core/grid/element-formulas';
import { type WarGridPivotOptions } from '@warlockcode/warui-core/grid/element-pivot';

const WarGridBase = getWarGridClass();

/** Properties of the grid features: tree, validation, workspace, server, chrome and appearance. */
export class WarGridFeatureProperties extends WarGridBase {
  /** The grouping kit while grouping is on: expand, collapse, group by, selection. */
  declare readonly groupingApi: WarGridGrouping | undefined;
  /** Shows the rows as a tree: parent ids or paths, lazy children, filtering, selection, aggregates. */
  declare treeData: WarGridTreeOptions | undefined;
  /** Master-detail: a panel under a row, filled by `render`. Works with or without `treeData`. */
  declare detail: WarGridDetailOptions | undefined;
  /** The tree kit while `treeData` or `detail` is set. */
  declare readonly treeApi: WarGridTree | undefined;
  /** The detail panels while `detail` is set. */
  declare readonly detailApi: WarGridDetailPanels | undefined;
  /** Cell, row and grid validators, warnings, summary and save policy. */
  declare validation: WarGridValidationOptions | undefined;
  /** Issues, `validate()`, `save()` and server errors while `validation` is set. */
  declare readonly validationApi: WarGridValidation | undefined;
  /** Pending changes, undo, paste, saving with rollback and conflicts. */
  declare changes: WarGridChangesOptions | undefined;
  /** The change set, history and save methods while `changes` is set. */
  declare readonly changesApi: WarGridChanges | undefined;
  /** Sidebar with tool panels: columns, filters and your own. */
  declare sideBar: boolean | WarGridSideBarOptions | undefined;
  /** Your commands, for the palette, menus, the toolbar and shortcuts. */
  declare commands: readonly WarGridCommand[] | undefined;
  /** Palette that searches every command (Ctrl or Cmd+K). */
  declare commandPalette: boolean | WarGridCommandPaletteOptions | undefined;
  /** Keyboard and touch behavior of the menus. */
  declare menuOptions: WarGridMenuOptions | undefined;
  /** Rows from a server that sorts, filters and pages them. */
  declare serverData: WarGridServerData<Record<string, unknown>> | undefined;
  /** Loading, error and total of the server rows. */
  declare readonly serverState: WarGridServerState | undefined;
  /** Keeps density, sidebar and recent commands in a storage. */
  declare persistence: WarGridPersistenceOptions | undefined;
  /** Toolbar above the grid: search, density, column chooser, export, your buttons. */
  declare toolbar: WarGridToolbarOptions | undefined;
  /** Status bar under the grid: row count, selection and aggregates. */
  declare statusBar: boolean | WarGridStatusBarOptions | undefined;
  /** Menu on each column header (right click or Shift+F10). */
  declare headerMenu: WarGridHeaderMenu | undefined;
  /** Context menu of the cells. */
  declare contextMenu: WarGridContextMenu | undefined;
  /** Language of the built-in texts (`en`, `es`); `undefined` follows the closest `lang`. */
  declare locale: string | undefined;
  /** Overrides any built-in text: toolbar, menus, status bar, validation. */
  declare localeText: Partial<WarGridTexts> | undefined;
  /** Accessible name of the grid. */
  declare label: string | undefined;
  /** `light`, `dark`, `high-contrast` or `auto`; `undefined` follows the page. */
  declare theme: string | undefined;
  /** `compact`, `standard` or `comfortable`; `undefined` follows the page. */
  declare density: 'compact' | 'standard' | 'comfortable' | undefined;
  /** Draws only the columns in view. */
  declare columnVirtualization: boolean | { overscan?: number };
  /** Visible title above the grid; names it when there is no `label`. */
  declare caption: string | undefined;
  /** Hidden text read with the grid name. */
  declare description: string | undefined;
  /** Speaks sort and filter changes in a polite live region. */
  declare announce: boolean;
  /** Keyboard model, announcer, forced colors, target size and shortcut help. */
  declare access: WarGridAccessOptions | undefined;
  /** Cells starting with `=` are calculated; the engine loads on demand. */
  declare formulas: boolean | WarGridFormulaOptions | undefined;
  /** Summarizes the rows over row and column fields; loads on demand. */
  declare pivot: WarGridPivotOptions | undefined;
  /** Cell ranges, clipboard, fill and range totals. */
  declare spreadsheet: boolean | WarGridSpreadsheetOptions | undefined;
  /** Grids with the same name mirror each other. */
  declare syncGroup: string | undefined;
  /** What `syncGroup` mirrors. */
  declare syncOptions: WarGridGroupSyncOptions | undefined;
  /** Collapsible column groups, keyed by group path. */
  declare columnGroups: WarGridColumnGroups | undefined;
  /** Rules empty rows down to the bottom of a short grid. */
  declare emptyRows: boolean;
  /** As tall as its rows, up to `height`. */
  declare autoHeight: boolean;
  /** The headless grid behind the element, while connected. */
  declare readonly api: WarGridApi | undefined;
  /** The renderer, while connected. */
  declare readonly view: WarGridRenderer | undefined;
}
