import {
  getWarGridClass,
  type WarGridColumn,
  type WarGridFilterModel,
  type WarGridFilterOptions,
  type WarGridPaginationOptions,
  type WarGridOptions,
  type WarGridSelectionMode,
  type WarGridViewOptions,
} from '@warlockcode/warui-core/grid/element';
import { type GridApi } from '@warlockcode/warui-core/grid/create-grid';
import { type GridConfig } from '@warlockcode/warui-core/grid/config';
import { type GridView } from '@warlockcode/warui-core/grid/view/grid-view';
import {
  type WarGridDetailOptions,
  type WarGridDetailPanels,
  type WarGridTree,
  type WarGridTreeOptions,
} from '@warlockcode/warui-core/grid/element-tree';
import {
  type WarGridContextMenu,
  type WarGridHeaderMenu,
  type WarGridStatusBarOptions,
  type WarGridToolbarOptions,
} from '@warlockcode/warui-core/grid/element-chrome';
import {
  type WarGridValidation,
  type WarGridValidationOptions,
} from '@warlockcode/warui-core/grid/element-validation';
import { type WarGridTexts } from '@warlockcode/warui-core/grid/element-texts';
import {
  type WarGridChanges,
  type WarGridChangesOptions,
} from '@warlockcode/warui-core/grid/element-changes';
import {
  type WarGridChromeState,
  type WarGridCommand,
  type WarGridCommandPaletteOptions,
  type WarGridExportFormat,
  type WarGridExportOptions,
  type WarGridMenuOptions,
  type WarGridPersistenceOptions,
  type WarGridSideBarOptions,
} from '@warlockcode/warui-core/grid/element-workspace';
import { type WarGridAccessOptions } from '@warlockcode/warui-core/grid/element-access';
import {
  type WarGridServerData,
  type WarGridServerState,
} from '@warlockcode/warui-core/grid/element-server';
import {
  type WarGridGroupingOptions,
  type WarGridGrouping,
} from '@warlockcode/warui-core/grid/element-grouping';
import { type FilterStore } from '@warlockcode/warui-core/grid/filter-kit';
import { type Pagination } from '@warlockcode/warui-core/grid/pagination';
import { type WarGridColumnGroups } from '@warlockcode/warui-core/grid/element-column-groups';
import { type WarGridSpreadsheetOptions } from '@warlockcode/warui-core/grid/element-spreadsheet';
import { type WarGridGroupSyncOptions } from '@warlockcode/warui-core/grid/element-sync';
import { type WarGridFormulaOptions } from '@warlockcode/warui-core/grid/element-formulas';
import { type WarGridPivotOptions } from '@warlockcode/warui-core/grid/element-pivot';

export type {
  WarGridActiveCellChangeDetail,
  WarGridErrorDetail,
  WarGridCellClickDetail,
  WarGridCellEditDetail,
  WarGridColumn,
  WarGridFilterChangeDetail,
  WarGridFilterModel,
  WarGridFilterOptions,
  WarGridPaginationOptions,
  WarGridDetailOptions,
  WarGridContextMenu,
  WarGridDetailPanels,
  WarGridHeaderMenu,
  WarGridStatusBarOptions,
  WarGridToolbarOptions,
  WarGridValidation,
  WarGridValidationIssue,
  WarGridValidationOptions,
  WarGridTexts,
  WarGridChanges,
  WarGridChangesOptions,
  WarGridChromeState,
  WarGridAccessOptions,
  WarGridCommand,
  WarGridCommandPaletteOptions,
  WarGridExportFormat,
  WarGridExportOptions,
  WarGridMenuOptions,
  WarGridServerData,
  WarGridServerState,
  WarGridPersistenceOptions,
  WarGridSideBarOptions,
  WarGridGroupChangeDetail,
  WarGridGroupDisplayRow,
  WarGridGroupExpandChangeDetail,
  WarGridGrouping,
  WarGridGroupingOptions,
  WarGridGroupingTexts,
  WarGridTree,
  WarGridTreeExpandChangeDetail,
  WarGridTreeLine,
  WarGridTreeOptions,
  WarGridTreeTexts,
  WarGridOptions,
  WarGridPageChangeDetail,
  WarGridSelectionChangeDetail,
  WarGridSelectionMode,
  WarGridSortChangeDetail,
  WarGridViewOptions,
  WarGridColumnGroup,
  WarGridColumnGroups,
  WarGridRangeDetail,
  WarGridSpreadsheetOptions,
  WarGridGroupSyncOptions,
  WarGridFormulaOptions,
  WarGridPivotOptions,
} from '@warlockcode/warui-core';

/** A row of `<war-grid>` when the application does not narrow it. */
export type WarGridRow = Record<string, unknown>;
/** The headless grid behind `<war-grid>`. */
export type WarGridApi = GridApi<WarGridRow>;
/** Serializable configuration of `<war-grid>`: columns, rows and row identity. */
export type WarGridConfig = Partial<GridConfig<WarGridRow>>;
/** The renderer of `<war-grid>`, available while it is connected. */
export type WarGridRenderer = GridView<WarGridRow>;

const WarGridBase = getWarGridClass();

/**
 * A complete data grid: virtual rows, sorting, filtering, pagination,
 * selection, inline editing, pinned columns, keyboard and ARIA. It draws in
 * the light DOM, so cell content and classes are styleable by the page, and
 * takes its colors from the `--war-grid-*` and `--war-color-*` tokens.
 *
 * The implementation lives in `@warlockcode/warui-core` (`defineWarGrid`);
 * importing this module registers it as `<war-grid>`.
 *
 * @tag war-grid
 * @attr {string} selection-mode - `none` (default), `single` or `multiple`.
 * @attr {number} height - Height of the scrolling area in px (default 400).
 * @attr {number} row-height - Height of a row in px.
 * @attr {number} page-size - Rows per page; omit it to show every row.
 * @attr {boolean} filterable - Shows a filter box under every column header.
 * @attr {string} quick-filter - Keeps the rows where any cell contains this text.
 * @attr {string} label - Accessible name of the grid.
 * @attr {string} locale - Language of the built-in texts (`en`, `es`); defaults to the closest `lang`.
 * @attr {string} theme - `light`, `dark`, `high-contrast` or `auto`; omit it to follow the page.
 * @attr {boolean} empty-rows - Rules empty rows down to the bottom of a short grid.
 * @attr {boolean} auto-height - The grid is as tall as its rows, up to `height`, where it scrolls.
 * @attr {string} sync-group - Grids with the same name mirror selection, sorting, filters and scroll.
 * @attr {string} density - `compact`, `standard` or `comfortable` rows; omit it to follow the page.
 * @attr {boolean} column-virtualization - Draws only the columns in view.
 * @attr {string} caption - Visible title above the grid.
 * @attr {string} description - Hidden text read with the grid name.
 * @attr {boolean} announce - Speaks sort and filter changes.
 * @fires {CustomEvent<WarGridCellClickDetail>} war-cell-click - A cell was clicked.
 * @fires {CustomEvent<WarGridSelectionChangeDetail>} war-selection-change - The selected rows changed.
 * @fires war-before-cell-edit - An edit is about to be written; `preventDefault()` cancels it.
 * @fires {CustomEvent<WarGridSortChangeDetail>} war-sort-change - The sort order changed.
 * @fires {CustomEvent<WarGridFilterChangeDetail>} war-filter-change - A column filter or the quick filter changed.
 * @fires {CustomEvent<WarGridPageChangeDetail>} war-page-change - Another page is shown.
 * @fires {CustomEvent<WarGridCellEditDetail>} war-cell-edit - An inline edit was committed.
 * @fires {CustomEvent<WarGridActiveCellChangeDetail>} war-active-cell-change - The focused cell moved.
 * @fires {CustomEvent<WarGridGroupChangeDetail>} war-group-change - The grouping columns changed.
 * @fires {CustomEvent<WarGridGroupExpandChangeDetail>} war-group-expand-change - A group opened or closed.
 * @fires {CustomEvent<WarGridTreeExpandChangeDetail>} war-tree-expand-change - A tree row opened or closed.
 * @fires {CustomEvent<{ issues: readonly WarGridValidationIssue[] }>} war-validation-change - The validation issues changed.
 * @fires {CustomEvent<{ changes: readonly object[]; history: object }>} war-changes-change - The pending changes or the history changed.
 * @fires {CustomEvent<{ rowId: string; message: string }>} war-save-error - A row could not be saved.
 * @fires {CustomEvent<{ source: string; kind: string; columnId?: string; rowId?: string }>} war-menu-open - A header or cell menu opened, by mouse, keyboard or touch.
 * @fires {CustomEvent<{ id: string; label: string }>} war-menu-focus - A menu item received focus.
 * @fires {CustomEvent<{ panel: string | null }>} war-tool-panel-change - A sidebar panel opened or closed.
 * @fires {CustomEvent<{ width: number }>} war-tool-panel-resize - The sidebar panel was resized.
 * @fires {CustomEvent<{ id: string; args: unknown; source: string }>} war-command-execute - A command ran.
 * @fires {CustomEvent<{ format: string; fileName: string; rows: number }>} war-export - The rows were exported.
 * @fires {CustomEvent<WarGridServerState>} war-server-state-change - A server request started, ended or failed.
 * @fires {CustomEvent<{ state: WarGridChromeState }>} war-chrome-state-change - Density, sidebar or recent commands changed.
 * @fires {CustomEvent<{ key: string; collapsed: boolean }>} war-column-group-change - A column group opened or closed.
 * @fires {CustomEvent<WarGridRangeDetail | undefined>} war-range-change - The selected cell range changed or was cleared.
 * @fires {CustomEvent<WarGridErrorDetail>} war-error - The grid could not be built.
 * @cssprop --war-grid-bg - Background of the grid.
 * @cssprop --war-grid-fg - Text color.
 * @cssprop --war-grid-header-bg - Background of the header.
 * @cssprop --war-grid-border - Color of the strong lines.
 * @cssprop --war-grid-line - Color of the lines between cells.
 * @cssprop --war-grid-accent - Accent of sort marks, editors and resize handles.
 * @cssprop --war-grid-selected-bg - Background of selected rows.
 * @cssprop --war-grid-row-height - Height of a row.
 * @cssprop --war-grid-focus-ring - Color of the focus outline.
 */
// eslint-disable-next-line @typescript-eslint/no-unsafe-declaration-merging -- methods come from the core class
export class WarGrid extends WarGridBase {
  /** Columns: every core column option plus `editable` and `pinned`. */
  declare columns: readonly WarGridColumn[] | undefined;
  /** Rows to show. A new array keeps sorting, widths and history. */
  declare rowData: readonly WarGridRow[] | undefined;
  /** Serializable configuration: columns, rows and row identity. */
  declare config: WarGridConfig | undefined;
  /** Extra options for the grid the element creates (plugins, history, default column options). */
  declare gridOptions: WarGridOptions | undefined;
  /** Shows an existing headless grid instead of creating one. The element never disposes it. */
  declare grid: WarGridApi | undefined;
  /** Renderer hooks: custom cells, classes, pinned rows, spans and texts. */
  declare viewOptions: WarGridViewOptions | undefined;
  /** `none` (default), `single` or `multiple`. */
  declare selectionMode: WarGridSelectionMode;
  /** Height of the scrolling area in px. */
  declare height: number | undefined;
  /** Height of a row in px. */
  declare rowHeight: number | undefined;
  /** Rows per page; `undefined` shows every row. */
  declare pageSize: number | undefined;
  /** Zero-based page shown when `pageSize` is set. */
  declare pageIndex: number;
  /** Pagination options; setting them turns paging on. */
  declare pagination: WarGridPaginationOptions | undefined;
  /** Typed filters (operators, groups, set, fuzzy search) applied to the rows. */
  declare filters: WarGridFilterOptions | undefined;
  /** The pagination kit while paging is on. */
  declare readonly paginationApi: Pagination | undefined;
  /** The filter store while `filters` is set. */
  declare readonly filterApi: FilterStore<WarGridRow> | undefined;
  /** Shows a filter box under every column header. */
  declare filterable: boolean;
  /** Filter text per column id. */
  declare filterModel: WarGridFilterModel;
  /** Keeps the rows where any cell contains this text. */
  declare quickFilter: string;
  /** Groups the rows: group by, display mode, subtotals, aggregates, group rows. */
  declare grouping: WarGridGroupingOptions | undefined;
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

// Methods are declared by merging, so the wrappers do not turn them into properties.
// eslint-disable-next-line @typescript-eslint/no-unsafe-declaration-merging -- see the class
export interface WarGrid {
  /** Asks the server for the current page again. */
  refreshServerData(): Promise<void>;
  /** Opens or closes a collapsible column group. */
  toggleColumnGroup(key: string, collapsed?: boolean): void;
  /** Re-reads the grid and redraws. State changes redraw on their own. */
  refresh(): void;
  /** Opens the editor of a cell. Returns false when it cannot be edited. */
  startEditing(rowId: string, columnId: string): boolean;
  /** Commits or cancels the open editor. Returns false when a commit was refused. */
  stopEditing(cancel?: boolean): boolean;
  /** Scrolls a row into view by its position. */
  scrollToRow(index: number): void;
  /** Makes a cell of this row active and focuses it. */
  focusRow(rowId: string, columnId?: string): boolean;
  /** Adds a command to the palette, menus, toolbar and shortcuts. */
  registerCommand(command: WarGridCommand): void;
  unregisterCommand(id: string): boolean;
  /** Runs a command; false when it does not exist or is disabled. */
  executeCommand(id: string, args?: unknown): boolean;
  openCommandPalette(): void;
  /** Opens a panel of the sidebar and moves focus into it. */
  openToolPanel(id: string): boolean;
  closeToolPanel(): void;
  getOpenedToolPanel(): string | null;
  /** Draws an open panel again. */
  refreshToolPanel(id: string): void;
  /** Writes the rows as a file or to the clipboard; false when cancelled. */
  exportData(
    format: WarGridExportFormat,
    options?: WarGridExportOptions,
  ): Promise<boolean>;
  getChromeState(): WarGridChromeState;
  /** Applies the keys a state has; the rest stays. */
  applyChromeState(state: Partial<WarGridChromeState>): void;
}

export type { WarGridToolPanel } from '@warlockcode/warui-core';

// `defineWarGrid()` from the core may have registered the tag already.
if (globalThis.customElements && !globalThis.customElements.get('war-grid'))
  globalThis.customElements.define('war-grid', WarGrid);

declare global {
  interface HTMLElementTagNameMap {
    'war-grid': WarGrid;
  }
}
