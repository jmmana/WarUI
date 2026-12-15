import { validateConfig, type GridConfig } from './config.js';
import {
  createGrid,
  type ColumnDef,
  type GridApi,
  type GridOptions,
} from './create-grid.js';
import type {
  GroupedGrid,
  WarGridGroupChangeDetail,
  WarGridGroupExpandChangeDetail,
  WarGridGrouping,
  WarGridGroupingOptions,
} from './element-grouping.js';
import { defaultGroupingTexts } from './element-grouping-texts.js';
import type {
  TreeBinding,
  WarGridDetailOptions,
  WarGridDetailPanels,
  WarGridTree,
  WarGridTreeExpandChangeDetail,
  WarGridTreeOptions,
} from './element-tree.js';
import type {
  WarGridContextMenu,
  WarGridHeaderMenu,
  WarGridStatusBarOptions,
  WarGridToolbarOptions,
} from './element-chrome.js';
import {
  type ElementValidation,
  type WarGridValidation,
  type WarGridValidationOptions,
} from './element-validation.js';
import { warGridTexts, type WarGridTexts } from './element-texts.js';
import {
  mountElementServer,
  type ElementServer,
  type WarGridServerData,
  type WarGridServerState,
} from './element-server.js';
import type {
  WarGridRangeApi,
  WarGridRangeDetail,
  WarGridSpreadsheetOptions,
} from './element-spreadsheet.js';
import type { WarGridGroupSyncOptions } from './element-sync.js';
export type { WarGridGroupSyncOptions };
import type {
  ElementFormulas,
  WarGridFormulaOptions,
} from './element-formulas.js';
import { shiftFormula } from './formula-shift.js';
import type { ElementPivot, WarGridPivotOptions } from './element-pivot.js';
import { mountElementA11y } from './element-a11y.js';
import {
  mountElementAccess,
  type ElementAccess,
  type WarGridAccessOptions,
} from './element-access.js';
import { localeFormatter, type WarGridColumnFormat } from './element-format.js';
import {
  columnGroupsModel,
  type ColumnGroupsModel,
  type WarGridColumnGroups,
} from './element-column-groups.js';
import {
  type ElementChanges,
  type WarGridChanges,
  type WarGridChangesOptions,
} from './element-changes.js';
import type {
  Workspace,
  WarGridChromeState,
  WarGridCommand,
  WarGridCommandPaletteOptions,
  WarGridExportFormat,
  WarGridExportOptions,
  WarGridMenuOptions,
  WarGridPersistenceOptions,
  WarGridSideBarOptions,
} from './element-workspace.js';
import { formatCellText } from './local-data.js';
import { mountGridPager, type GridPagerSource } from './pager-view.js';
import {
  createFilterStore,
  type FilterStore,
  type FilterStoreOptions,
} from './filter-kit.js';
import {
  createPagination,
  type Pagination,
  type PaginationOptions,
} from './pagination.js';
import type { AggregateSpec, GroupDisplayRow } from './row-grouping.js';
import type { GridSort } from './state.js';
import {
  defaultGridViewTexts,
  mountGridView,
  type GridView,
  type GridViewEdit,
  type GridViewOptions,
  type GridViewEditor,
} from './view/grid-view.js';

type Row = Record<string, unknown>;

/**
 * Pagination options of `<war-grid>`: page size sizes, position and the other
 * `createPagination` options. `pageSize` and `pageIndex` of the element win.
 */
export type WarGridPaginationOptions = Partial<
  Omit<PaginationOptions, 'pagination' | 'pageIndex'>
>;

/**
 * Filter store options of `<war-grid>`: typed operators, advanced groups, set
 * filters, fuzzy quick search and an external predicate, from `createFilterStore`.
 */
export type WarGridFilterOptions<TRow extends object = Row> =
  FilterStoreOptions<TRow>;

export type WarGridDensity = 'compact' | 'standard' | 'comfortable';

export type WarGridSelectionMode = 'none' | 'single' | 'multiple';

/** A column of `<war-grid>`: a core column plus what the element draws for it. */
export type WarGridColumn<TRow extends object = Row> = ColumnDef<TRow> & {
  /**
   * Lets `formulas` calculate this column. Off by default: text starting with
   * `=` runs as a formula, so never turn it on for untrusted data.
   */
  readonly allowFormulas?: boolean;
  /** Opens an inline editor on double-click, Enter, F2 or typing. */
  readonly editable?: boolean;
  /** Shows numbers, money or dates in the language of `locale`. */
  readonly format?: WarGridColumnFormat;
  /** Keeps the column visible while the grid scrolls sideways. */
  readonly pinned?: 'left' | 'right';
  /**
   * Header shown over adjacent columns with the same name. A list nests
   * groups, outermost first. See the `columnGroups` property.
   */
  readonly group?: string | readonly string[];
  /** Inside a collapsible group: only while `open`, or only while `closed`. */
  readonly groupShow?: 'open' | 'closed';
  /** Editor of an `editable` column: `text` (default), `number`, `date`, `select`, `checkbox` or `textarea`. */
  readonly editor?: GridViewEditor['type'];
  /** Choices of a `select` editor. A function reads them from the row. */
  readonly editorOptions?:
    GridViewEditor['options'] | ((row: TRow) => GridViewEditor['options']);
  /**
   * Class names of the header cell. A function is a rule over the shown rows,
   * read again every time the header is drawn.
   */
  readonly headerClass?:
    string | ((rows: readonly TRow[]) => string | undefined);
  /** Aggregate shown on group rows when `grouping` is set: `sum`, `avg`, `min`, `max`, `count`, `first`, `last`... */
  readonly aggregate?: AggregateSpec;
  /** Set false to keep the column out of grouping (no menu entry). */
  readonly groupable?: boolean;
};

/**
 * Renderer hooks of `<war-grid>`: cell and row classes, custom cell content,
 * pinned rows, spans and texts. The element owns the rest.
 */
export type WarGridViewOptions<TRow extends object = Row> = Partial<
  Omit<GridViewOptions<TRow>, 'label' | 'selection' | 'height'>
>;

/** Extra `createGrid` options for the grid the element creates. */
export type WarGridOptions<TRow extends object = Row> = Partial<
  Omit<GridOptions<TRow>, 'rows' | 'columns'>
>;

export interface DefineWarGridOptions {
  /** Tag name to register. Defaults to `war-grid`. */
  readonly tagName?: string;
  readonly registry?: CustomElementRegistry;
}

/** Detail of the `war-cell-click` event. */
export interface WarCellClickDetail {
  readonly rowIndex: number;
  readonly columnId: string;
  readonly value: string;
  /** Id of the clicked row in the grid's row model. */
  readonly rowId?: string;
}

/** Detail of the `war-cell-click` event. */
export type WarGridCellClickDetail = WarCellClickDetail;

/** Detail of the `war-selection-change` event. */
export interface WarSelectionChangeDetail {
  /** Positions of the selected rows among the rows currently shown. */
  readonly rowIndices: readonly number[];
  readonly rowIds?: readonly string[];
}

/** Detail of the `war-selection-change` event. */
export type WarGridSelectionChangeDetail = WarSelectionChangeDetail;

/** Detail of the `war-sort-change` event. */
export interface WarGridSortChangeDetail {
  readonly sort: readonly GridSort[];
}

/** Text typed in the filter box of each column, by column id. */
export type WarGridFilterModel = Readonly<Record<string, string>>;

/** Detail of the `war-filter-change` event. */
export interface WarGridFilterChangeDetail {
  readonly filterModel: WarGridFilterModel;
  readonly quickFilter: string;
  /** Rows left after filtering. */
  readonly rowCount: number;
}

/** Detail of the `war-page-change` event. */
export interface WarGridPageChangeDetail {
  readonly pageIndex: number;
  readonly pageSize: number;
  readonly pageCount: number;
}

/** Detail of the `war-cell-edit` event: a committed edit. */
export type WarGridCellEditDetail<TRow extends object = Row> =
  GridViewEdit<TRow>;

/** Detail of the `war-active-cell-change` event; `null` when no cell is active. */
export type WarGridActiveCellChangeDetail = {
  /** -1 is the header row, which has no `rowId`. */
  readonly rowIndex: number;
  readonly colIndex: number;
  readonly rowId: string | undefined;
  readonly columnId: string;
} | null;

/** Detail of the `war-error` event. */
export interface WarGridErrorDetail {
  readonly message: string;
}

/** The `<war-grid>` element: a complete data grid over the headless WarGrid core. */
export interface WarGridElement<TRow extends object = Row> extends HTMLElement {
  /** Columns with every core option. Wins over `config.columns`. */
  columns: readonly WarGridColumn<TRow>[] | undefined;
  /** Rows to show. Assigning a new array keeps sorting and column widths. */
  rowData: readonly TRow[] | undefined;
  /** Serializable configuration: columns, rows and row identity. */
  config: Partial<GridConfig<TRow>> | undefined;
  /** Extra options for the grid the element creates (plugins, history, default column options). */
  gridOptions: WarGridOptions<TRow> | undefined;
  /**
   * Rows come from a server that sorts, filters and pages them (GRID-A04).
   * `rowData` is ignored meanwhile; ignored with an external `grid`, grouping
   * or tree data.
   */
  serverData: WarGridServerData<TRow> | undefined;
  /** Loading, error and total of the server rows. */
  readonly serverState: WarGridServerState | undefined;
  /** Asks the server for the current page again. */
  refreshServerData(): Promise<void>;
  /** Shows an existing headless grid instead of creating one. The element never disposes it. */
  grid: GridApi<TRow> | undefined;
  /** Renderer hooks: custom cells, classes, pinned rows, spans, texts. */
  viewOptions: WarGridViewOptions<TRow> | undefined;
  /** `none` (default), `single` or `multiple`. Attribute: `selection-mode`. */
  selectionMode: WarGridSelectionMode;
  /** Height of a row in px. Attribute: `row-height`. */
  rowHeight: number | undefined;
  /** Height of the scrolling area in px. Attribute: `height`. Defaults to 400. */
  height: number | undefined;
  /** Accessible name of the grid. Attribute: `label`. */
  label: string | undefined;
  /** Rows per page; omit it to show every row. Attribute: `page-size`. */
  pageSize: number | undefined;
  /** Zero-based page shown when `pageSize` is set. */
  pageIndex: number;
  /** Pagination options. Setting them turns paging on (25 rows per page unless `pageSize` says otherwise). */
  pagination: WarGridPaginationOptions | undefined;
  /** Typed filters (operators, groups, set, fuzzy search) applied to the rows. */
  filters: WarGridFilterOptions<TRow> | undefined;
  /** The pagination kit while paging is on. */
  readonly paginationApi: Pagination | undefined;
  /** The filter store while `filters` is set. */
  readonly filterApi: FilterStore<TRow> | undefined;
  /** Shows a filter box under every column header. Attribute: `filterable`. */
  filterable: boolean;
  /** Cell, row and grid validators, warnings, summary, save policy. */
  validation: WarGridValidationOptions<TRow> | undefined;
  /** Issues, `validate()`, `save()` and server errors while `validation` is set. */
  readonly validationApi: WarGridValidation<TRow> | undefined;
  /** Pending changes, undo, paste, saving and conflicts. */
  changes: WarGridChangesOptions | undefined;
  /** The change set, history and save methods, while `changes` is set. */
  readonly changesApi: WarGridChanges | undefined;
  /** Toolbar above the grid: search, density, column chooser, your buttons. */
  toolbar: WarGridToolbarOptions | undefined;
  /** Status bar under the grid: row count, selection and aggregates. */
  statusBar: boolean | WarGridStatusBarOptions | undefined;
  /** Language of the built-in texts (`en`, `es`). Defaults to the closest `lang`. Attribute: `locale`. */
  locale: string | undefined;
  /** Overrides any built-in text: toolbar, menus, status bar, validation. */
  localeText: Partial<WarGridTexts> | undefined;
  /** Menu on each column header (right click or Shift+F10). */
  headerMenu: WarGridHeaderMenu | undefined;
  /** Context menu of the cells. */
  contextMenu: WarGridContextMenu | undefined;
  /** Filter text per column id: a row stays when each cell contains its text. */
  filterModel: WarGridFilterModel;
  /** Keeps the rows where any cell contains this text. Attribute: `quick-filter`. */
  quickFilter: string;
  /** `light`, `dark`, `high-contrast` or `auto`; omit it to follow the page. Attribute: `theme`. */
  theme: string | undefined;
  /** Row density: `compact`, `standard` or `comfortable`; omit it to follow the page. Attribute: `density`. */
  density: WarGridDensity | undefined;
  /** Rules empty rows down to the bottom of a short grid. Attribute: `empty-rows`. */
  emptyRows: boolean;
  /**
   * The grid is as tall as its rows, up to `height`, where it scrolls. For
   * short lists such as the lines of a quote. Attribute: `auto-height`.
   */
  autoHeight: boolean;
  /** Groups the rows: group by, display mode, subtotals, aggregates, group rows. */
  grouping: WarGridGroupingOptions<TRow> | undefined;
  /** Shows the rows as a tree: parent ids or paths, lazy children, filtering, selection, aggregates. */
  treeData: WarGridTreeOptions<TRow> | undefined;
  /** Master-detail: a panel under a row, filled by `render`. Works with or without `treeData`. */
  detail: WarGridDetailOptions | undefined;
  /** The detail panels, while `detail` is set. */
  readonly detailApi: WarGridDetailPanels | undefined;
  /** The tree kit (expand, collapse, load, select), while `treeData` or `detail` is set. */
  readonly treeApi: WarGridTree<TRow> | undefined;
  /** The grouping kit (expand, collapse, group by, filter, selection), while grouping is on. */
  readonly groupingApi: WarGridGrouping<TRow> | undefined;
  /** The headless grid behind the element, while connected. */
  readonly api: GridApi<TRow> | undefined;
  /** The renderer, while connected. */
  readonly view: GridView<TRow> | undefined;
  /** Sidebar with tool panels: columns, filters and your own. */
  sideBar: boolean | WarGridSideBarOptions | undefined;
  /** Your commands: shown in the palette, usable from menus, the toolbar and shortcuts. */
  commands: readonly WarGridCommand[] | undefined;
  /** Palette that searches every command (`Mod+K`). */
  commandPalette: boolean | WarGridCommandPaletteOptions | undefined;
  /** Keyboard and touch behavior of the menus. */
  menuOptions: WarGridMenuOptions | undefined;
  /** Keeps density, sidebar and recent commands in a storage. */
  persistence: WarGridPersistenceOptions | undefined;
  /** Draws only the columns in view (GRID-A06). Attribute: `column-virtualization`. */
  columnVirtualization: boolean | { overscan?: number };
  /** Visible title above the grid; names it when there is no `label`. */
  caption: string | undefined;
  /** Hidden text read with the grid name (`aria-describedby`). */
  description: string | undefined;
  /** Speaks sort and filter changes in a polite live region. */
  announce: boolean;
  /** Keyboard model, announcer, forced colors, target size and shortcut help (GRID-A23). */
  access: WarGridAccessOptions | undefined;
  /** Speaks a message through the live region set up by `access`. */
  announceMessage(message: string): void;
  /** Moves the focus to a cell; row -1 is the header row. Returns false when it is not drawn. */
  focusCell(row: number, col: number): boolean;
  getFocusedCell(): { row: number; col: number } | undefined;
  /** Opens the keyboard shortcut list (needs `access.shortcutHelp`). */
  showShortcuts(): void;
  /** The cell range from code (GRID-A12-F05). */
  readonly rangeApi: WarGridRangeApi | undefined;
  /** Cell ranges, clipboard, fill and range totals (GRID-A12). */
  spreadsheet: boolean | WarGridSpreadsheetOptions | undefined;
  /**
   * Cells starting with `=` are calculated (GRID-A13). The engine is loaded on
   * demand and never runs cell text as code.
   */
  formulas: boolean | WarGridFormulaOptions | undefined;
  /**
   * Summarizes the rows over row and column fields (GRID-A18). The code is
   * loaded on demand.
   */
  pivot: WarGridPivotOptions | undefined;
  /**
   * Grids with the same name mirror selection, sorting, filters and scrolling.
   * Attribute: `sync-group`.
   */
  syncGroup: string | undefined;
  /** What `syncGroup` mirrors; everything by default. */
  syncOptions: WarGridGroupSyncOptions | undefined;
  /** Collapsible column groups, keyed by group path (`'2027/Q1'`). */
  columnGroups: WarGridColumnGroups | undefined;
  toggleColumnGroup(key: string, collapsed?: boolean): void;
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
  /** Re-reads the grid and redraws. State changes redraw on their own. */
  refresh(): void;
  startEditing(rowId: string, columnId: string): boolean;
  stopEditing(cancel?: boolean): boolean;
  scrollToRow(index: number): void;
  focusRow(rowId: string, columnId?: string): boolean;
  /** The grid's own events come typed: `event.detail` needs no cast. */
  addEventListener<K extends keyof WarGridEventMap<TRow>>(
    type: K,
    listener: (
      this: WarGridElement<TRow>,
      event: WarGridEventMap<TRow>[K],
    ) => void,
    options?: boolean | AddEventListenerOptions,
  ): void;
  addEventListener<K extends keyof HTMLElementEventMap>(
    type: K,
    listener: (this: HTMLElement, event: HTMLElementEventMap[K]) => unknown,
    options?: boolean | AddEventListenerOptions,
  ): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  removeEventListener<K extends keyof WarGridEventMap<TRow>>(
    type: K,
    listener: (
      this: WarGridElement<TRow>,
      event: WarGridEventMap<TRow>[K],
    ) => void,
    options?: boolean | EventListenerOptions,
  ): void;
  removeEventListener<K extends keyof HTMLElementEventMap>(
    type: K,
    listener: (this: HTMLElement, event: HTMLElementEventMap[K]) => unknown,
    options?: boolean | EventListenerOptions,
  ): void;
  removeEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | EventListenerOptions,
  ): void;
}

/** Detail of the `war-before-cell-edit` event; `preventDefault()` keeps the old value. */
export interface WarGridBeforeCellEditDetail {
  readonly rowId: string;
  readonly columnId: string;
  readonly oldValue: unknown;
  readonly newValue: unknown;
}

/**
 * The events of `<war-grid>` whose detail has a published type. The other
 * events (`war-export`, `war-changes-change`...) are plain `CustomEvent`s.
 */
export interface WarGridEventMap<TRow extends object = Row> {
  'war-cell-click': CustomEvent<WarCellClickDetail>;
  'war-selection-change': CustomEvent<WarSelectionChangeDetail>;
  'war-sort-change': CustomEvent<WarGridSortChangeDetail>;
  'war-filter-change': CustomEvent<WarGridFilterChangeDetail>;
  'war-page-change': CustomEvent<WarGridPageChangeDetail>;
  'war-before-cell-edit': CustomEvent<WarGridBeforeCellEditDetail>;
  'war-cell-edit': CustomEvent<WarGridCellEditDetail<TRow>>;
  'war-active-cell-change': CustomEvent<WarGridActiveCellChangeDetail>;
  'war-group-change': CustomEvent<WarGridGroupChangeDetail>;
  'war-group-expand-change': CustomEvent<WarGridGroupExpandChangeDetail>;
  'war-tree-expand-change': CustomEvent<WarGridTreeExpandChangeDetail>;
  'war-range-change': CustomEvent<WarGridRangeDetail>;
  'war-error': CustomEvent<WarGridErrorDetail>;
}

function createClass(): CustomElementConstructor {
  // Importing the module must not fail where there is no DOM.
  const Base = globalThis.HTMLElement ?? class {};
  class WarGrid extends Base {
    static observedAttributes = [
      'row-height',
      'theme',
      'density',
      'empty-rows',
      'auto-height',
      'selection-mode',
      'height',
      'label',
      'aria-label',
      'page-size',
      'filterable',
      'column-virtualization',
      'caption',
      'description',
      'announce',
      'dir',
      'quick-filter',
      'locale',
    ];

    private currentView: GridView<Row> | undefined;
    private current: GridApi<Row> | undefined;
    private owned = false;
    private releases: (() => void)[] = [];
    private watching: (() => void)[] = [];
    private cfg: Partial<GridConfig<Row>> | undefined;
    private data: readonly Row[] | undefined;
    private cols: readonly WarGridColumn<Row>[] | undefined;
    private extra: WarGridOptions<Row> | undefined;
    private external: GridApi<Row> | undefined;
    private hooks: WarGridViewOptions<Row> | undefined;
    private groupSettings: WarGridColumnGroups | undefined;
    private syncWhat: WarGridGroupSyncOptions | undefined;
    private formulaOpts: boolean | WarGridFormulaOptions | undefined;
    private calc: ElementFormulas | undefined;
    private pivotOpts: WarGridPivotOptions | undefined;
    private pivoted: ElementPivot | undefined;
    private sheet: boolean | WarGridSpreadsheetOptions | undefined;
    private captionText: string | undefined;
    private descriptionText: string | undefined;
    private speaks = false;
    private accessOptions: WarGridAccessOptions | undefined;
    private accessApi: ElementAccess | undefined;
    private rangeHandle: WarGridRangeApi | undefined;
    private idField = false;
    private virtualColumns: boolean | { overscan?: number } = false;
    private readonly folded = new Set<string>();
    /** Columns this element hid for a group, and the grid they belong to. */
    private foldHidden = new Set<string>();
    private foldGrid: unknown;
    private rowPx: number | undefined;
    private heightPx: number | undefined;
    private themeName: string | undefined;
    private densityName: WarGridDensity | undefined;
    private mode: string | undefined;
    private name: string | undefined;
    private reflecting = false;
    private kept: ReturnType<GridApi<Row>['exportState']> | undefined;
    private filtering = false;
    private pagePx: number | undefined;
    private pageAt = 0;
    private remoteData: WarGridServerData<Row> | undefined;
    private server: ElementServer | undefined;
    private pager: Pagination | undefined;
    private pageOpts: WarGridPaginationOptions | undefined;
    private filterOpts: WarGridFilterOptions<Row> | undefined;
    private store: FilterStore<Row> | undefined;
    private showFilters = false;
    private model: Record<string, string> = {};
    private quick = '';
    private boxes = new Map<string, HTMLInputElement>();
    private groupOpts: WarGridGroupingOptions<Row> | undefined;
    private grouped: GroupedGrid<Row> | undefined;
    private treeOpts: WarGridTreeOptions<Row> | undefined;
    private detailOpts: WarGridDetailOptions | undefined;
    private treed: TreeBinding<Row> | undefined;
    private checks: WarGridValidationOptions<Row> | undefined;
    private checking: ElementValidation<Row> | undefined;
    private drawChecks: (() => void) | undefined;
    private tools: WarGridToolbarOptions | undefined;
    private status: boolean | WarGridStatusBarOptions | undefined;
    private headMenu: WarGridHeaderMenu | undefined;
    private cellMenu: WarGridContextMenu | undefined;
    private trackOpts: WarGridChangesOptions | undefined;
    private tracking: ElementChanges | undefined;
    private language: string | undefined;
    private words: Partial<WarGridTexts> | undefined;
    private side: boolean | WarGridSideBarOptions | undefined;
    private cmds: readonly WarGridCommand[] | undefined;
    private palette: boolean | WarGridCommandPaletteOptions | undefined;
    private menus: WarGridMenuOptions | undefined;
    private persist: WarGridPersistenceOptions | undefined;
    private space: Workspace | undefined;
    private queuedCommands = new Map<string, WarGridCommand>();
    private spacePending: Promise<void> | undefined;

    /** Builds the chrome code's workspace once it has arrived; undefined before. */
    private ensureSpace(): Workspace | undefined {
      if (this.space || !chromeParts) return this.space;
      this.space = chromeParts.workspace.createWorkspace(
        this,
        () => ({
          sideBar: this.side,
          commands: this.cmds,
          commandPalette: this.palette,
          menu: this.menus,
          exporting:
            typeof this.tools?.export === 'object'
              ? this.tools.export
              : this.tools?.export
                ? {}
                : undefined,
          persistence: this.persist,
        }),
        () => this.texts(),
        (name, detail) => this.emit(name, detail),
      );
      for (const command of this.queuedCommands.values())
        this.space.registerCommand(command);
      this.queuedCommands.clear();
      return this.space;
    }

    /** Fetches the toolbar, menus, palette, side bar and export code. */
    private loadSpace(): Promise<void> {
      this.spacePending ??= Promise.all([
        import('./element-workspace.js'),
        import('./element-chrome.js'),
      ]).then(([workspace, chrome]) => {
        chromeParts = { workspace, chrome };
      });
      this.spacePending.catch((error: unknown) => this.fail(error));
      return this.spacePending;
    }

    private wantsChrome(): boolean {
      return Boolean(
        this.tools ||
        this.status ||
        this.headMenu ||
        this.cellMenu ||
        this.side ||
        this.cmds ||
        this.palette ||
        this.menus ||
        this.persist ||
        this.checks?.summary,
      );
    }

    get sideBar(): boolean | WarGridSideBarOptions | undefined {
      return this.side;
    }
    set sideBar(value: boolean | WarGridSideBarOptions | undefined | null) {
      const next = value ?? undefined;
      if (
        typeof next === 'object' && typeof this.side === 'object'
          ? sameShallow(this.side, next)
          : this.side === next
      )
        return;
      this.side = next;
      this.remount();
    }
    get commands(): readonly WarGridCommand[] | undefined {
      return this.cmds;
    }
    set commands(value: readonly WarGridCommand[] | undefined | null) {
      // Read when a menu, the palette or a shortcut needs them.
      this.cmds = value ?? undefined;
    }
    get commandPalette(): boolean | WarGridCommandPaletteOptions | undefined {
      return this.palette;
    }
    set commandPalette(
      value: boolean | WarGridCommandPaletteOptions | undefined | null,
    ) {
      this.palette = value ?? undefined;
    }
    get menuOptions(): WarGridMenuOptions | undefined {
      return this.menus;
    }
    set menuOptions(value: WarGridMenuOptions | undefined | null) {
      this.menus = value ?? undefined;
    }
    get syncGroup(): string | undefined {
      return this.getAttribute('sync-group') ?? undefined;
    }
    set syncGroup(value: string | undefined | null) {
      this.reflect('sync-group', value || undefined);
      this.joinSync();
    }
    get syncOptions(): WarGridGroupSyncOptions | undefined {
      return this.syncWhat;
    }
    set syncOptions(value: WarGridGroupSyncOptions | undefined | null) {
      this.syncWhat = value ?? undefined;
    }
    get formulas(): boolean | WarGridFormulaOptions | undefined {
      return this.formulaOpts;
    }
    set formulas(value: boolean | WarGridFormulaOptions | undefined | null) {
      const next = value || undefined;
      if (JSON.stringify(next) === JSON.stringify(this.formulaOpts)) return;
      this.formulaOpts = next;
      this.rebuild();
    }
    get pivot(): WarGridPivotOptions | undefined {
      return this.pivotOpts;
    }
    set pivot(value: WarGridPivotOptions | undefined | null) {
      const next = value ?? undefined;
      if (JSON.stringify(next) === JSON.stringify(this.pivotOpts)) return;
      this.pivotOpts = next;
      this.rebuild();
    }
    get spreadsheet(): boolean | WarGridSpreadsheetOptions | undefined {
      return this.sheet;
    }
    set spreadsheet(
      value: boolean | WarGridSpreadsheetOptions | undefined | null,
    ) {
      const next = value ?? undefined;
      if (JSON.stringify(next) === JSON.stringify(this.sheet)) return;
      this.sheet = next;
      this.remount();
    }
    get caption(): string | undefined {
      return this.captionText;
    }
    set caption(value: string | undefined | null) {
      const next = value || undefined;
      if (next === this.captionText) return;
      this.captionText = next;
      this.reflect('caption', next);
      this.remount();
    }
    get description(): string | undefined {
      return this.descriptionText;
    }
    set description(value: string | undefined | null) {
      const next = value || undefined;
      if (next === this.descriptionText) return;
      this.descriptionText = next;
      this.reflect('description', next);
      this.remount();
    }
    get access(): WarGridAccessOptions | undefined {
      return this.accessOptions;
    }
    set access(value: WarGridAccessOptions | undefined | null) {
      if (sameShallow(this.accessOptions, value ?? undefined)) return;
      this.accessOptions = value ?? undefined;
      this.remount();
    }
    /** The cell range from code; set while `spreadsheet` is on. */
    get rangeApi(): WarGridRangeApi | undefined {
      return this.rangeHandle;
    }
    /** Speaks a message through the live region set up by `access`. */
    announceMessage(message: string): void {
      this.accessApi?.announce(message);
    }
    /** Moves the focus to a cell; row -1 is the header row. */
    focusCell(row: number, col: number): boolean {
      return this.accessApi?.focusCell(row, col) ?? false;
    }
    getFocusedCell(): { row: number; col: number } | undefined {
      return this.accessApi?.getFocusedCell();
    }
    /** Opens the keyboard shortcut list (needs `access.shortcutHelp`). */
    showShortcuts(): void {
      this.accessApi?.openHelp();
    }
    get announce(): boolean {
      return this.speaks;
    }
    set announce(value: boolean) {
      const next = Boolean(value);
      if (next === this.speaks) return;
      this.speaks = next;
      this.reflect('announce', next ? '' : undefined);
      this.remount();
    }
    get columnVirtualization(): boolean | { overscan?: number } {
      return this.virtualColumns;
    }
    set columnVirtualization(
      value: boolean | { overscan?: number } | undefined | null,
    ) {
      const next = value ?? false;
      if (JSON.stringify(next) === JSON.stringify(this.virtualColumns)) return;
      this.virtualColumns = next;
      this.reflect('column-virtualization', next ? '' : undefined);
      this.remount();
    }
    get columnGroups(): WarGridColumnGroups | undefined {
      return this.groupSettings;
    }
    set columnGroups(value: WarGridColumnGroups | undefined | null) {
      const next = value ?? undefined;
      // Frameworks assign on every render: keep what the user collapsed.
      if (JSON.stringify(next) === JSON.stringify(this.groupSettings)) return;
      this.groupSettings = next;
      this.folded.clear();
      for (const [key, group] of Object.entries(next ?? {}))
        if (group.collapsed) this.folded.add(key);
      this.remount();
    }
    toggleColumnGroup(key: string, collapsed?: boolean): void {
      const next = collapsed ?? !this.folded.has(key);
      if (next === this.folded.has(key)) return;
      if (next) this.folded.add(key);
      else this.folded.delete(key);
      if (this.current && this.owned) this.fold(this.groupModel());
      this.currentView?.refresh();
      this.emit('war-column-group-change', { key, collapsed: next });
    }
    private groupModel(): ColumnGroupsModel {
      return columnGroupsModel(
        this.owned ? this.definitions() : [],
        this.groupSettings ?? {},
        this.folded,
        (key) => this.toggleColumnGroup(key),
      );
    }
    private fold(model: ColumnGroupsModel): void {
      const grid = this.current;
      if (!grid) return;
      if (this.foldGrid !== grid) this.foldHidden = new Set();
      this.foldGrid = grid;
      const hide = model.hidden();
      const change: Record<string, boolean> = {};
      for (const id of this.foldHidden) if (!hide.has(id)) change[id] = false;
      for (const id of hide) if (!this.foldHidden.has(id)) change[id] = true;
      this.foldHidden = new Set(hide);
      if (Object.keys(change).length) grid.setColumnsHidden(change);
    }

    get persistence(): WarGridPersistenceOptions | undefined {
      return this.persist;
    }
    set persistence(value: WarGridPersistenceOptions | undefined | null) {
      this.persist = value ?? undefined;
    }
    registerCommand(command: WarGridCommand): void {
      if (this.ensureSpace()) this.space!.registerCommand(command);
      else this.queuedCommands.set(command.id, command);
    }
    unregisterCommand(id: string): boolean {
      if (this.ensureSpace()) return this.space!.unregisterCommand(id);
      return this.queuedCommands.delete(id);
    }
    executeCommand(id: string, args?: unknown): boolean {
      const space = this.ensureSpace();
      if (space) return space.executeCommand(id, args);
      void this.loadSpace();
      return false;
    }
    openCommandPalette(): void {
      if (this.ensureSpace()) this.space!.openCommandPalette();
      else
        void this.loadSpace().then(() =>
          this.ensureSpace()?.openCommandPalette(),
        );
    }
    openToolPanel(id: string): boolean {
      const space = this.ensureSpace();
      if (space) return space.openToolPanel(id);
      void this.loadSpace();
      return false;
    }
    closeToolPanel(): void {
      this.ensureSpace()?.closeToolPanel();
    }
    getOpenedToolPanel(): string | null {
      return this.ensureSpace()?.getOpenedToolPanel() ?? null;
    }
    refreshToolPanel(id: string): void {
      this.ensureSpace()?.refreshToolPanel(id);
    }
    async exportData(
      format: WarGridExportFormat,
      options?: WarGridExportOptions,
    ): Promise<boolean> {
      if (!this.ensureSpace()) {
        await this.loadSpace();
        this.ensureSpace();
      }
      return this.space!.exportData(format, options);
    }
    getChromeState(): WarGridChromeState {
      return this.ensureSpace()?.getChromeState() ?? { version: 1 };
    }
    applyChromeState(state: Partial<WarGridChromeState>): void {
      if (this.ensureSpace()) this.space!.applyChromeState(state);
      else
        void this.loadSpace().then(() =>
          this.ensureSpace()?.applyChromeState(state),
        );
    }

    get changes(): WarGridChangesOptions | undefined {
      return this.trackOpts;
    }
    set changes(value: WarGridChangesOptions | undefined | null) {
      const next = value ?? undefined;
      const before = this.trackOpts;
      if (sameShallow(before, next)) return;
      this.trackOpts = next;
      // A new object with the same shape keeps the pending changes.
      if (next && before && this.tracking?.update(next)) {
        const chrome = (o: WarGridChangesOptions) =>
          [
            o.indicator !== false,
            Boolean(o.controls),
            Boolean(o.historyPanel),
            Boolean(o.logPanel),
            o.keyboard !== false,
            Boolean(o.paste),
          ].join();
        if (chrome(next) !== chrome(before)) this.remount();
        return;
      }
      if (!next || features.changes) {
        this.tracking = next && this.createTracking(next);
        this.tracking?.reset();
        this.remount();
        return;
      }
      // The change tracking code arrives on first use.
      this.tracking = undefined;
      this.remount();
      void import('./element-changes.js').then(
        (loaded) => {
          features.changes = loaded;
          if (this.trackOpts !== next) return;
          this.tracking = this.createTracking(next);
          this.tracking.reset();
          this.remount();
        },
        (error: unknown) => this.fail(error),
      );
    }
    get changesApi(): WarGridChanges | undefined {
      return this.tracking?.api;
    }

    private createTracking(options: WarGridChangesOptions): ElementChanges {
      const live = () => {
        const api = this.current;
        return api && !api.isDisposed() ? api : undefined;
      };
      return features.changes!.createElementChanges(
        options,
        {
          rows: () => live()?.getState().rows ?? [],
          setRows: (rows) => {
            live()?.setRows(rows);
            live()?.flush();
          },
          idOf: (row, index) => this.idOf(row, index) ?? String(index),
          columns: () => {
            const editable = new Set(
              this.definitions()
                .filter((column) => column.editable)
                .map((column) => column.id),
            );
            return (live()?.getColumns() ?? [])
              .filter((column) => !column.hidden)
              .map((column) => ({
                id: column.id,
                field: column.field ?? column.id,
                header: column.header ?? column.id,
                editable: editable.has(column.id),
              }));
          },
          shownIds: () => {
            const api = live();
            if (!api) return [];
            const rows = api.getState().rows;
            return api
              .getVisibleRows()
              .map((row) => this.idOf(row, rows.indexOf(row)) ?? '');
          },
          activeCell: () => this.currentView?.getActiveCell(),
          focus: (rowId, columnId) =>
            void this.currentView?.focusRow(rowId, columnId),
          checking: () => this.checking,
          redraw: () => this.currentView?.refresh(),
          changed: (changes, history) =>
            this.emit('war-changes-change', { changes, history }),
          saveFailed: (rowId, message) =>
            this.emit('war-save-error', { rowId, message }),
        },
        () => this.texts(),
      );
    }

    get locale(): string | undefined {
      return this.language;
    }
    set locale(value: string | undefined | null) {
      const next = value || undefined;
      if (next === this.language) return;
      this.language = next;
      this.reflect('locale', next);
      this.remount();
    }
    get localeText(): Partial<WarGridTexts> | undefined {
      return this.words;
    }
    set localeText(value: Partial<WarGridTexts> | undefined | null) {
      if (sameShallow(this.words, value ?? undefined)) return;
      this.words = value ?? undefined;
      this.remount();
    }

    private activeLocale(): string {
      return (
        this.language ?? this.closest('[lang]')?.getAttribute('lang') ?? 'en'
      );
    }

    private texts(): WarGridTexts {
      return { ...warGridTexts(this.activeLocale()).grid, ...this.words };
    }

    get validation(): WarGridValidationOptions<Row> | undefined {
      return this.checks;
    }
    set validation(value: WarGridValidationOptions<Row> | undefined | null) {
      if (sameShallow(this.checks, value ?? undefined)) return;
      const options = value ?? undefined;
      this.checks = options;
      if (!options || features.validation) {
        this.checking = options && this.createChecks(options);
        this.remount();
        return;
      }
      // The rules code arrives on first use; the grid shows without it.
      this.checking = undefined;
      this.remount();
      void import('./element-validation.js').then(
        (loaded) => {
          features.validation = loaded;
          if (this.checks !== options) return;
          this.checking = this.createChecks(options);
          this.remount();
        },
        (error: unknown) => this.fail(error),
      );
    }
    get validationApi(): WarGridValidation<Row> | undefined {
      return this.checking?.api;
    }
    get toolbar(): WarGridToolbarOptions | undefined {
      return this.tools;
    }
    set toolbar(value: WarGridToolbarOptions | undefined | null) {
      if (sameShallow(this.tools, value ?? undefined)) return;
      this.tools = value ?? undefined;
      this.remount();
    }
    get statusBar(): boolean | WarGridStatusBarOptions | undefined {
      return this.status;
    }
    set statusBar(value: boolean | WarGridStatusBarOptions | undefined | null) {
      const next = value ?? undefined;
      if (
        typeof next === 'object' && typeof this.status === 'object'
          ? sameShallow(this.status, next)
          : this.status === next
      )
        return;
      this.status = next;
      this.remount();
    }
    get headerMenu(): WarGridHeaderMenu | undefined {
      return this.headMenu;
    }
    set headerMenu(value: WarGridHeaderMenu | undefined | null) {
      if (this.headMenu === (value ?? undefined)) return;
      this.headMenu = value ?? undefined;
      this.remount();
    }
    get contextMenu(): WarGridContextMenu | undefined {
      return this.cellMenu;
    }
    set contextMenu(value: WarGridContextMenu | undefined | null) {
      if (this.cellMenu === (value ?? undefined)) return;
      this.cellMenu = value ?? undefined;
      this.remount();
    }

    private createChecks(
      options: WarGridValidationOptions<Row>,
    ): ElementValidation<Row> {
      return features.validation!.createElementValidation<Row>(options, {
        rows: () => {
          const api = this.current;
          if (!api || api.isDisposed()) return [];
          return api.getState().rows.flatMap((row, index) => {
            const id = this.idOf(row, index);
            return id === undefined ? [] : [{ id, row }];
          });
        },
        locale: () => this.activeLocale(),
        header: (columnId) => this.columnOf(columnId)?.header ?? columnId,
        field: (columnId) => this.columnOf(columnId)?.field ?? columnId,
        redraw: () => this.currentView?.refresh(),
        changed: (issues) => {
          this.drawChecks?.();
          this.emit('war-validation-change', { issues });
        },
      });
    }

    private columnOf(columnId: string): ColumnDef<Row> | undefined {
      return this.current?.getColumns().find((item) => item.id === columnId);
    }

    private idOf(row: Row, index: number): string | undefined {
      const api = this.current;
      if (!api) return undefined;
      if (this.pivoted) return String(row['id']);
      const own = this.extra?.getRowId ?? this.cfg?.getRowId;
      if (typeof own === 'function') return String(own(row, index));
      const id = row['id'];
      return String(
        (typeof id === 'string' || typeof id === 'number') &&
          api.getRowNode(String(id))?.data === row
          ? id
          : index,
      );
    }

    get config(): Partial<GridConfig<Row>> | undefined {
      return this.cfg;
    }
    set config(value: Partial<GridConfig<Row>> | undefined | null) {
      // Frameworks assign on every render: an equal value must not rebuild the grid.
      if (sameShallow(this.cfg, value ?? undefined)) return;
      this.cfg = value ?? undefined;
      this.rebuild();
    }
    get columns(): readonly WarGridColumn<Row>[] | undefined {
      return this.cols;
    }
    set columns(value: readonly WarGridColumn<Row>[] | undefined | null) {
      if (sameColumns(this.cols, value ?? undefined)) return;
      this.cols = value ?? undefined;
      this.rebuild();
    }
    get gridOptions(): WarGridOptions<Row> | undefined {
      return this.extra;
    }
    set gridOptions(value: WarGridOptions<Row> | undefined | null) {
      if (sameShallow(this.extra, value ?? undefined)) return;
      this.extra = value ?? undefined;
      this.rebuild();
    }
    get rowData(): readonly Row[] | undefined {
      return this.data;
    }
    get serverData(): WarGridServerData<Row> | undefined {
      return this.remoteData;
    }
    set serverData(value: WarGridServerData<Row> | undefined | null) {
      if (sameShallow(this.remoteData, value ?? undefined)) return;
      this.remoteData = value ?? undefined;
      this.pageAt = 0;
      this.rebuild();
    }
    get serverState(): WarGridServerState | undefined {
      return this.server?.query.getState();
    }
    refreshServerData(): Promise<void> {
      return this.server?.query.refresh() ?? Promise.resolve();
    }
    set rowData(value: readonly Row[] | undefined | null) {
      if (this.data === (value ?? undefined)) return;
      this.data = value ?? undefined;
      if (this.server) return;
      // New values may add or remove pivot columns.
      if (this.pivotOpts) {
        this.rebuild();
        return;
      }
      // New rows keep the grid, and with it sorting, widths and history.
      if (this.current && this.owned && !this.current.isDisposed()) {
        try {
          // Columns derived from the first row may change with the rows.
          if (this.cols || this.cfg?.columns) {
            this.readIdField(this.rows());
            this.current.setRows(this.rows());
            // New rows from the application are the new confirmed state.
            this.current.flush();
            this.tracking?.reset();
            return;
          }
        } catch {
          /* fall through to a rebuild, which reports the error */
        }
      }
      this.rebuild();
    }
    get grid(): GridApi<Row> | undefined {
      return this.external;
    }
    set grid(value: GridApi<Row> | undefined | null) {
      const next = value ?? undefined;
      if (next === this.external) return;
      const swap = this.external && next && this.currentView && !this.owned;
      this.external = next;
      if (!swap || !next || !this.currentView) {
        this.rebuild();
        return;
      }
      // Another external instance: same view and DOM, new subscriptions.
      this.unwatch();
      this.current = next;
      this.currentView.setGrid(next);
      this.watch(next);
    }
    get viewOptions(): WarGridViewOptions<Row> | undefined {
      return this.hooks;
    }
    set viewOptions(value: WarGridViewOptions<Row> | undefined | null) {
      if (sameShallow(this.hooks, value ?? undefined)) return;
      this.hooks = value ?? undefined;
      this.remount();
    }
    get api(): GridApi<Row> | undefined {
      return this.current;
    }
    get view(): GridView<Row> | undefined {
      return this.currentView;
    }
    get rowHeight(): number | undefined {
      return this.rowPx;
    }
    set rowHeight(value: number | undefined | null) {
      this.rowPx = positive(value);
      this.reflect('row-height', this.rowPx?.toString());
      this.look(true);
    }
    get height(): number | undefined {
      return this.heightPx;
    }
    set height(value: number | undefined | null) {
      this.heightPx = positive(value);
      this.reflect('height', this.heightPx?.toString());
      this.look();
    }
    get emptyRows(): boolean {
      return this.hasAttribute('empty-rows');
    }
    set emptyRows(value: boolean | undefined | null) {
      this.reflect('empty-rows', value ? '' : undefined);
    }
    get autoHeight(): boolean {
      return this.hasAttribute('auto-height');
    }
    set autoHeight(value: boolean | undefined | null) {
      this.reflect('auto-height', value ? '' : undefined);
      // The scrolling area changes size, so the rows in view may too.
      this.look(true);
    }
    get density(): WarGridDensity | undefined {
      return this.densityName;
    }
    set density(value: WarGridDensity | undefined | null) {
      const next = value || undefined;
      if (next === this.densityName) return;
      this.densityName = next;
      this.reflect('density', next);
      // Only an unset after a set removes the attribute the toolbar also uses.
      if (!next) delete this.dataset['warDensity'];
      this.look(true);
    }
    get theme(): string | undefined {
      return this.themeName;
    }
    set theme(value: string | undefined | null) {
      this.themeName = value || undefined;
      this.reflect('theme', this.themeName);
      this.look();
    }
    get label(): string | undefined {
      return this.name;
    }
    set label(value: string | undefined | null) {
      this.name = value || undefined;
      this.reflect('label', this.name);
      this.look();
    }
    get pageSize(): number | undefined {
      return this.pagePx;
    }
    set pageSize(value: number | undefined | null) {
      const next = wholePositive(value);
      if (next === this.pagePx) return;
      this.pagePx = next;
      this.reflect('page-size', next?.toString());
      this.remount();
    }
    get pageIndex(): number {
      return (
        this.server?.query.getPageIndex() ??
        this.pager?.getPageIndex() ??
        this.pageAt
      );
    }
    set pageIndex(value: number) {
      this.pageAt = Math.max(0, Math.trunc(Number(value)) || 0);
      this.pager?.goToPage(this.pageAt);
      this.server?.query.goToPage(this.pageAt);
    }
    get pagination(): WarGridPaginationOptions | undefined {
      return this.pageOpts;
    }
    set pagination(value: WarGridPaginationOptions | undefined | null) {
      if (sameShallow(this.pageOpts, value ?? undefined)) return;
      this.pageOpts = value ?? undefined;
      this.remount();
    }
    get paginationApi(): Pagination | undefined {
      return this.pager;
    }
    get filters(): WarGridFilterOptions<Row> | undefined {
      return this.filterOpts;
    }
    set filters(value: WarGridFilterOptions<Row> | undefined | null) {
      if (sameShallow(this.filterOpts, value ?? undefined)) return;
      this.filterOpts = value ?? undefined;
      this.rebuild();
    }
    get filterApi(): FilterStore<Row> | undefined {
      return this.store;
    }
    get filterable(): boolean {
      return this.showFilters;
    }
    set filterable(value: boolean) {
      const next = Boolean(value);
      if (next === this.showFilters) return;
      this.showFilters = next;
      this.reflect('filterable', next ? '' : undefined);
      this.remount();
    }
    get filterModel(): WarGridFilterModel {
      return { ...this.model };
    }
    set filterModel(value: WarGridFilterModel | undefined | null) {
      const next: Record<string, string> = {};
      for (const [id, text] of Object.entries(value ?? {}))
        if (text) next[id] = String(text);
      // Wrappers assign on every render: an equal model must not report a change.
      if (sameShallow(this.model, next)) return;
      this.model = next;
      for (const [id, box] of this.boxes) box.value = this.model[id] ?? '';
      this.applyFilter(true);
    }
    get quickFilter(): string {
      return this.quick;
    }
    set quickFilter(value: string | undefined | null) {
      const next = value ?? '';
      if (next === this.quick) return;
      this.quick = next;
      this.reflect('quick-filter', next || undefined);
      this.applyFilter(true);
    }
    get grouping(): WarGridGroupingOptions<Row> | undefined {
      return this.groupOpts;
    }
    set grouping(value: WarGridGroupingOptions<Row> | undefined | null) {
      if (sameShallow(this.groupOpts, value ?? undefined)) return;
      this.groupOpts = value ?? undefined;
      this.rebuild();
    }
    get treeData(): WarGridTreeOptions<Row> | undefined {
      return this.treeOpts;
    }
    set treeData(value: WarGridTreeOptions<Row> | undefined | null) {
      if (sameShallow(this.treeOpts, value ?? undefined)) return;
      this.treeOpts = value ?? undefined;
      this.rebuild();
    }
    get detail(): WarGridDetailOptions | undefined {
      return this.detailOpts;
    }
    set detail(value: WarGridDetailOptions | undefined | null) {
      if (sameShallow(this.detailOpts, value ?? undefined)) return;
      this.detailOpts = value ?? undefined;
      this.rebuild();
    }
    get detailApi(): WarGridDetailPanels | undefined {
      return this.treed?.details;
    }
    get treeApi(): WarGridTree<Row> | undefined {
      return this.treed?.kit;
    }
    get groupingApi(): WarGridGrouping<Row> | undefined {
      return this.grouped?.kit;
    }
    get selectionMode(): WarGridSelectionMode {
      if (this.mode === '') return 'single';
      return this.mode === 'single' || this.mode === 'multiple'
        ? this.mode
        : 'none';
    }
    set selectionMode(value: string | undefined | null) {
      const before = this.selectionMode;
      this.mode = value ?? undefined;
      this.reflect('selection-mode', this.mode);
      if (before !== this.selectionMode) this.remount();
    }

    attributeChangedCallback(
      name: string,
      _old: string | null,
      value: string | null,
    ): void {
      if (this.reflecting) return;
      if (name === 'row-height') {
        this.rowPx = positive(value === null || value === '' ? NaN : +value);
        this.look(true);
      } else if (name === 'height') {
        this.heightPx = positive(value === null || value === '' ? NaN : +value);
        this.look();
      } else if (name === 'auto-height') {
        this.look(true);
      } else if (name === 'density') {
        this.density = (value as WarGridDensity | null) ?? undefined;
      } else if (name === 'theme') {
        this.themeName = value || undefined;
        this.look();
      } else if (name === 'label') {
        this.name = value || undefined;
        this.look();
      } else if (name === 'aria-label') {
        this.look();
      } else if (name === 'page-size') {
        const next = wholePositive(
          value === null || value === '' ? NaN : +value,
        );
        if (next !== this.pagePx) {
          this.pagePx = next;
          this.remount();
        }
      } else if (name === 'filterable') {
        if ((value !== null) !== this.showFilters) {
          this.showFilters = value !== null;
          this.remount();
        }
      } else if (name === 'column-virtualization') {
        if ((value !== null) !== Boolean(this.virtualColumns)) {
          this.virtualColumns = value !== null;
          this.remount();
        }
      } else if (name === 'caption') {
        if ((value || undefined) !== this.captionText) {
          this.captionText = value || undefined;
          this.remount();
        }
      } else if (name === 'description') {
        if ((value || undefined) !== this.descriptionText) {
          this.descriptionText = value || undefined;
          this.remount();
        }
      } else if (name === 'announce') {
        if ((value !== null) !== this.speaks) {
          this.speaks = value !== null;
          this.remount();
        }
      } else if (name === 'dir') {
        // Scroll offsets and keyboard direction are read on redraw.
        this.look(true);
      } else if (name === 'quick-filter') {
        if ((value ?? '') !== this.quick) {
          this.quick = value ?? '';
          this.applyFilter(true);
        }
      } else if (name === 'locale') {
        if ((value || undefined) !== this.language) {
          this.language = value || undefined;
          this.remount();
        }
      } else if (name === 'selection-mode') {
        const before = this.selectionMode;
        this.mode = value ?? undefined;
        if (before !== this.selectionMode) this.remount();
      }
    }

    connectedCallback(): void {
      this.joinSync();
      // Lazy property pattern: values set before the element was upgraded win.
      for (const name of [
        'config',
        'columns',
        'gridOptions',
        'serverData',
        'rowData',
        'grid',
        'viewOptions',
        'rowHeight',
        'height',
        'label',
        'theme',
        'density',
        'emptyRows',
        'autoHeight',
        'selectionMode',
        'pageSize',
        'pageIndex',
        'pagination',
        'filters',
        'filterable',
        'filterModel',
        'quickFilter',
        'grouping',
        'treeData',
        'detail',
        'validation',
        'toolbar',
        'statusBar',
        'headerMenu',
        'contextMenu',
        'locale',
        'localeText',
        'changes',
        'sideBar',
        'commands',
        'commandPalette',
        'menuOptions',
        'persistence',
        'columnGroups',
        'formulas',
        'pivot',
        'spreadsheet',
        'syncGroup',
        'syncOptions',
        'columnVirtualization',
        'caption',
        'description',
        'announce',
        'access',
      ]) {
        if (Object.prototype.hasOwnProperty.call(this, name)) {
          const holder = this as unknown as Record<string, unknown>;
          const value = holder[name];
          delete holder[name];
          holder[name] = value;
        }
      }
      this.toggleAttribute('data-war-grid-host', true);
      this.rebuild();
    }

    disconnectedCallback(): void {
      // Moving the element (or caching it, as Vue's KeepAlive does) must not
      // lose the sorting and selection of the grid it created.
      const grid = this.current;
      if (grid && this.owned && !grid.isDisposed())
        this.kept = grid.exportState({ include: ['query', 'selection'] });
      this.teardown();
    }

    adoptedCallback(): void {
      this.teardown();
      if (this.isConnected) this.rebuild();
    }

    override focus(): void {
      if (this.currentView) this.currentView.focus();
      else super.focus();
    }

    refresh(): void {
      this.currentView?.refresh();
    }
    startEditing(rowId: string, columnId: string): boolean {
      return this.currentView?.startEditing(rowId, columnId) ?? false;
    }
    stopEditing(cancel = false): boolean {
      return this.currentView?.stopEditing(cancel) ?? true;
    }
    scrollToRow(index: number): void {
      this.currentView?.scrollToRow(index);
    }
    focusRow(rowId: string, columnId?: string): boolean {
      return this.currentView?.focusRow(rowId, columnId) ?? false;
    }

    private reflect(name: string, value: string | undefined): void {
      this.reflecting = true;
      try {
        if (value === undefined) this.removeAttribute(name);
        else if (this.getAttribute(name) !== value)
          this.setAttribute(name, value);
      } finally {
        this.reflecting = false;
      }
    }

    /** Applies what does not need a remount: tokens, theme, height and name. */
    private look(redraw = false): void {
      if (this.rowPx === undefined)
        this.style.removeProperty('--war-grid-row-height');
      else this.style.setProperty('--war-grid-row-height', `${this.rowPx}px`);
      if (this.densityName) this.dataset['warDensity'] = this.densityName;
      if (this.themeName) this.dataset['warTheme'] = this.themeName;
      else delete this.dataset['warTheme'];
      const view = this.currentView;
      if (!view) return;
      view.gridElement.style.setProperty(
        '--wg-height',
        `${this.heightPx ?? 400}px`,
      );
      view.gridElement.setAttribute('aria-label', this.accessibleName());
      if (redraw) view.refresh();
    }

    private accessibleName(): string {
      return (
        this.name ?? this.getAttribute('aria-label') ?? this.texts().gridLabel
      );
    }

    private unwatch(): void {
      for (const release of this.watching.splice(0)) release();
    }

    /** Turns state changes of the grid into DOM events. */
    private watch(grid: GridApi<Row>): void {
      if (grid.isDisposed()) return;
      this.watching.push(
        grid.subscribe(
          (state) => state.selection.rowIds,
          (rowIds) => {
            const detail: WarSelectionChangeDetail = {
              rowIndices: rowIds
                .map((id) => this.indexOf(id))
                .filter((index) => index >= 0)
                .sort((a, b) => a - b),
              rowIds: [...rowIds],
            };
            this.emit('war-selection-change', detail);
          },
        ),
        grid.subscribe(
          (state) => state.query.sort,
          (sort) => {
            if (this.pivoted) {
              this.pivoted.setSort(sort[0]);
              this.current?.setRows(this.pivoted.rows());
              this.current?.flush();
            }
            const detail: WarGridSortChangeDetail = { sort: [...sort] };
            this.emit('war-sort-change', detail);
          },
        ),
      );
    }

    /** Text of a cell as the grid shows it, for filtering. */
    private textOf(row: Row, column: ColumnDef<Row>): string {
      const value = this.current?.getCellValue(row, column.id);
      return (
        column.valueFormatter?.(value, row) ?? formatCellText(value)
      ).toLowerCase();
    }

    /** Writes the column and quick filters into the grid's row pipeline. */
    private applyFilter(notify = false): void {
      const grid = this.current;
      if (!grid || grid.isDisposed()) return;
      if (this.server) {
        this.server.filtersChanged();
        if (notify) this.emitFilter(grid);
        return;
      }
      const columns = grid.getColumns();
      const byColumn = Object.entries(this.model)
        .map(([id, text]) => ({
          column: columns.find((column) => column.id === id),
          text: text.trim().toLowerCase(),
        }))
        .filter(
          (item): item is { column: ColumnDef<Row>; text: string } =>
            item.column !== undefined && item.text !== '',
        );
      const quick = this.quick.trim().toLowerCase();
      if (this.grouped || this.treed) {
        this.filterKit(byColumn, quick);
        if (notify) this.emitFilter(grid);
        return;
      }
      const pipeline: Record<string, unknown> = {
        ...grid.getState().query.pipeline,
      };
      const had = this.filtering;
      const store = this.store;
      this.filtering =
        byColumn.length > 0 || quick !== '' || store !== undefined;
      if (!had && !this.filtering) return;
      if (this.filtering)
        pipeline['filter'] = (row: Row) =>
          byColumn.every(({ column, text }) =>
            this.textOf(row, column).includes(text),
          ) &&
          (quick === '' ||
            columns.some((column) =>
              this.textOf(row, column).includes(quick),
            )) &&
          (!store || store.test(row));
      else delete pipeline['filter'];
      grid.setPipeline(pipeline);
      if (notify) this.emitFilter(grid);
    }

    private emitFilter(grid: GridApi<Row>): void {
      const detail: WarGridFilterChangeDetail = {
        filterModel: { ...this.model },
        quickFilter: this.quick,
        rowCount: grid.getRowCount(),
      };
      this.emit('war-filter-change', detail);
    }

    /** With grouping or a tree, the kit filters the rows and rebuilds its structure. */
    private filterKit(
      byColumn: { column: ColumnDef<Row>; text: string }[],
      quick: string,
    ): void {
      const kit = this.grouped?.kit ?? this.treed?.kit;
      if (!kit) return;
      const defs = this.definitions();
      const text = (row: Row, id: string): string => {
        const def = defs.find((item) => item.id === id);
        const value = def?.valueGetter
          ? def.valueGetter(row)
          : row[typeof def?.field === 'string' ? def.field : id];
        return (
          def?.valueFormatter?.(value, row) ?? formatCellText(value)
        ).toLowerCase();
      };
      const store = this.store;
      this.filtering =
        byColumn.length > 0 || quick !== '' || store !== undefined;
      kit.setFilter(
        byColumn.length || store
          ? (row) =>
              byColumn.every(({ column, text: wanted }) =>
                text(row, column.id).includes(wanted),
              ) &&
              (!store || store.test(row))
          : undefined,
      );
      kit.setQuickFilter(quick);
    }

    /** The filter box of a column; the same node on every redraw, so typing keeps focus. */
    private filterBox(columnId: string, label: string): HTMLInputElement {
      let box = this.boxes.get(columnId);
      if (!box) {
        box = this.ownerDocument.createElement('input');
        box.type = 'search';
        box.value = this.model[columnId] ?? '';
        const input = box;
        box.addEventListener('input', () => {
          if (input.value) this.model[columnId] = input.value;
          else delete this.model[columnId];
          this.applyFilter(true);
        });
        this.boxes.set(columnId, box);
      }
      box.setAttribute('aria-label', label);
      return box;
    }

    private mountPager(grid: GridApi<Row>, view: GridView<Row>): void {
      if (this.remoteData && !this.external && !this.grouped && !this.treed) {
        this.mountServer(grid, view);
        return;
      }
      const own = this.pageOpts;
      const size = this.pagePx ?? own?.paginationPageSize;
      if ((size === undefined && !own) || grid.isDisposed()) return;
      const pager = createPagination(grid, {
        ...own,
        pagination: true,
        ...(size !== undefined && { paginationPageSize: size }),
        pageIndex: this.pageAt,
        onPageChange: (page) => {
          this.pageAt = page.pageIndex;
          own?.onPageChange?.(page);
          const detail: WarGridPageChangeDetail = { ...page };
          this.emit('war-page-change', detail);
        },
      });
      this.pager = pager;
      const { host, drawn } = this.drawPager(view, pager);
      const off = grid.subscribe(
        (state) => state.version,
        () => drawn.refresh(),
      );
      this.releases.push(() => {
        off();
        drawn.destroy();
        host.remove();
        this.pager = undefined;
        if (!grid.isDisposed()) pager.setPagination(false);
        pager.dispose();
      });
    }

    private drawPager(view: GridView<Row>, source: GridPagerSource) {
      const host = this.ownerDocument.createElement('div');
      host.className = 'wg-pager';
      view.element.append(host);
      // The pager reports the row range; the footer keeps only its hints.
      view.element.classList.add('wg-paged');
      const texts = this.viewTexts();
      const drawn = mountGridPager(host, source, {
        label: texts.pagerLabel,
        texts: {
          first: texts.pagerFirst,
          previous: texts.pagerPrevious,
          next: texts.pagerNext,
          last: texts.pagerLast,
          button: texts.pagerButton,
          status: texts.pagerStatus,
        },
      });
      return { host, drawn };
    }

    private mountServer(grid: GridApi<Row>, view: GridView<Row>): void {
      const loadedServer = serverParts;
      if (!loadedServer) {
        void Promise.all([
          import('./element-server-blocks.js'),
          import('./element-server-extras.js'),
        ]).then(
          ([blocksPart, extrasPart]) => {
            serverParts = { blocks: blocksPart, extras: extrasPart };
            if (this.remoteData && this.current) this.remount();
          },
          (error: unknown) => this.fail(error),
        );
        return;
      }
      let failure: unknown;
      let shown = this.pageAt;
      const extras = loadedServer.extras.wrapServerData(
        this.remoteData!,
        view.element,
        () => this.activeLocale(),
      );
      const data = extras.data;
      const blocks = data.mode === 'infinite' || data.mode === 'window';
      const options = {
        data,
        idOf: (row: Row) => {
          const id = this.extra?.getRowId?.(row, 0) ?? row['id'];
          return typeof id === 'string' || typeof id === 'number'
            ? String(id)
            : undefined;
        },
        height: () => this.heightPx ?? 400,
        pageIndex: this.pageAt,
        pageSize: this.pagePx,
        filters: () => ({
          filterModel: { ...this.model },
          quickFilter: this.quick,
        }),
        texts: () => this.texts(),
        changed: (state: WarGridServerState) => {
          this.pageAt = state.pageIndex;
          if (state.error !== undefined && state.error !== failure)
            this.fail(state.error);
          failure = state.error;
          this.emit('war-server-state-change', { ...state });
          if (!blocks && !state.loading && state.pageIndex !== shown) {
            shown = state.pageIndex;
            const detail: WarGridPageChangeDetail = {
              pageIndex: state.pageIndex,
              pageSize: state.pageSize,
              pageCount: server.query.getPageCount(),
            };
            this.emit('war-page-change', detail);
          }
        },
      };
      const server: ElementServer = blocks
        ? loadedServer.blocks.mountElementServerBlocks<Row>(grid, view, options)
        : mountElementServer<Row>(grid, view.element, options);
      this.server = server;
      const pager = blocks ? undefined : this.drawPager(view, server.query);
      this.releases.push(() => {
        server.destroy();
        extras.destroy();
        pager?.drawn.destroy();
        pager?.host.remove();
        this.server = undefined;
      });
    }

    private viewTexts() {
      return {
        ...defaultGridViewTexts,
        ...warGridTexts(this.activeLocale()).view,
        ...this.hooks?.texts,
      };
    }

    private teardown(): void {
      this.unwatch();
      for (const release of this.releases.splice(0)) release();
      const view = this.currentView;
      const grid = this.current;
      this.currentView = undefined;
      this.current = undefined;
      try {
        view?.destroy();
      } finally {
        if (this.owned && grid && !grid.isDisposed()) grid.dispose();
        this.owned = false;
      }
    }

    private rows(): readonly Row[] {
      return this.data ?? this.cfg?.rowData ?? [];
    }

    /**
     * Without a `getRowId`, rows are known by their `id` field when every row
     * has a distinct one, and by position otherwise. Checked for each new set
     * of rows, so rows that arrive after the grid was built are covered.
     */
    private defaultRowId():
      ((row: Row, index: number) => string | number) | undefined {
      if (this.extra?.getRowId || this.remoteData) return undefined;
      const rows = this.rows();
      this.readIdField(rows);
      // Rows without ids keep the position ids and the warning of createGrid.
      if (rows.length && !this.idField) return undefined;
      return (row, index) => {
        const id = row['id'];
        return this.idField &&
          (typeof id === 'string' || typeof id === 'number')
          ? id
          : index;
      };
    }

    private readIdField(rows: readonly Row[]): void {
      const seen = new Set<string>();
      this.idField = rows.length > 0;
      for (const row of rows) {
        const id = row['id'];
        const known = typeof id === 'string' || typeof id === 'number';
        if (!known || seen.has(String(id))) {
          this.idField = false;
          return;
        }
        seen.add(String(id));
      }
    }

    /** Columns with their `format` turned into a formatter. */
    private definitions(): readonly WarGridColumn<Row>[] {
      const found =
        (this.pivoted?.columns as readonly WarGridColumn<Row>[] | undefined) ??
        this.rawDefinitions();
      if (!found.some((column) => column.format)) return found;
      return found.map((column) =>
        column.format && !column.valueFormatter
          ? {
              ...column,
              valueFormatter: localeFormatter(column.format, () =>
                this.activeLocale(),
              ),
            }
          : column,
      );
    }

    private rawDefinitions(): readonly WarGridColumn<Row>[] {
      if (this.cols) return this.cols;
      const configured = this.cfg?.columns;
      if (configured)
        return configured.map((column) => ({
          id: column.id,
          ...(column.field !== undefined && { field: column.field }),
          ...(column.headerName !== undefined && { header: column.headerName }),
          ...((column.width ?? this.cfg?.defaultColDef?.width) !==
            undefined && {
            width: column.width ?? this.cfg?.defaultColDef?.width,
          }),
          ...(column.valueGetter && { valueGetter: column.valueGetter }),
        }));
      return Object.keys(this.rows()[0] ?? {}).map((id) => ({
        id,
        field: id,
      }));
    }

    private create(): GridApi<Row> {
      this.pivoted?.dispose();
      this.pivoted = undefined;
      let definitions = this.definitions();
      this.calc = undefined;
      this.grouped = undefined;
      this.treed = undefined;
      if (this.groupOpts && (this.treeOpts || this.detailOpts))
        throw new Error('grouping cannot be combined with treeData or detail');
      if (
        this.trackOpts &&
        (this.groupOpts || this.treeOpts || this.detailOpts)
      )
        throw new Error(
          'changes cannot be combined with grouping, treeData or detail',
        );
      if (
        this.formulaOpts &&
        (this.groupOpts || this.treeOpts || this.detailOpts || this.remoteData)
      )
        throw new Error(
          'formulas cannot be combined with grouping, treeData, detail or serverData',
        );
      if (this.pivotOpts) {
        if (
          this.groupOpts ||
          this.treeOpts ||
          this.detailOpts ||
          this.remoteData ||
          this.trackOpts ||
          this.formulaOpts
        )
          throw new Error(
            'pivot cannot be combined with grouping, treeData, detail, serverData, changes or formulas',
          );
        if (pivotModule) return this.createPivot(this.pivotOpts);
        this.loadPivot();
      }
      if (this.groupOpts && !groupingModule) this.loadGrouping();
      if ((this.treeOpts || this.detailOpts) && !treeModule) this.loadTree();
      if ((this.treeOpts || this.detailOpts) && treeModule) {
        this.treed = treeModule.createTreeBinding<Row>({
          rows: this.rows(),
          columns: definitions,
          getRowId: this.extra?.getRowId ?? this.cfg?.getRowId,
          tree: this.treeOpts,
          detail: this.detailOpts,
          doc: this.ownerDocument,
        });
        return this.treed.grid as unknown as GridApi<Row>;
      }
      if (this.groupOpts && groupingModule) {
        const getRowId = this.extra?.getRowId ?? this.cfg?.getRowId;
        this.grouped = groupingModule.createGroupedGrid<Row>({
          rows: this.rows(),
          columns: definitions,
          getRowId,
          options: this.groupOpts,
        });
        return this.grouped.grid as unknown as GridApi<Row>;
      }
      if (this.cfg) {
        const checked = validateConfig({
          ...this.cfg,
          columns:
            this.cfg.columns ??
            definitions.map((column) => ({ id: column.id })),
          rowData: this.rows(),
        });
        const first = checked.errors[0];
        if (first) throw new Error(`${first.code}: ${first.message}`);
      }
      const getRowId = this.cfg?.getRowId ?? this.defaultRowId();
      // Getters run inside createGrid, before there is a grid to ask.
      // eslint-disable-next-line prefer-const
      let made: GridApi<Row> | undefined;
      if (this.formulaOpts) {
        if (formulaModule) {
          const initial = this.rows();
          this.calc = formulaModule.createElementFormulas(
            this.formulaOpts === true ? {} : this.formulaOpts,
            definitions,
            () => made?.getState().rows ?? initial,
          );
          definitions = this.calc.columns;
        } else this.loadFormulas();
      }
      made = createGrid<Row>({
        batching: 'sync',
        defaultColDef: { sortable: true },
        ...(getRowId && { getRowId }),
        ...this.extra,
        ...(this.remoteData && { manualSorting: true }),
        rows: this.remoteData ? [] : this.rows(),
        columns: definitions.map(coreColumn),
      } as GridOptions<Row>);
      return made;
    }

    private createPivot(options: WarGridPivotOptions): GridApi<Row> {
      this.pivoted = pivotModule!.createElementPivot(
        options,
        this.rawDefinitions(),
        this.rows(),
      );
      return createGrid<Row>({
        batching: 'sync',
        ...this.extra,
        // The pivot orders the rows itself so the groups stay together.
        manualSorting: true,
        getRowId: (row) => row['id'] as string,
        rows: this.pivoted.rows(),
        columns: this.definitions().map(coreColumn),
      } as GridOptions<Row>);
    }

    /** The flat rows show until the pivot code has arrived. */
    private loadPivot(): void {
      void import('./element-pivot.js').then(
        (loaded) => {
          pivotModule = loaded;
          if (this.pivotOpts && !this.pivoted) this.rebuild();
        },
        (error: unknown) => this.fail(error),
      );
    }

    /** The flat rows show until the grouping code has arrived. */
    private loadGrouping(): void {
      void import('./element-grouping.js').then(
        (loaded) => {
          groupingModule = loaded;
          if (this.groupOpts && !this.grouped) this.rebuild();
        },
        (error: unknown) => this.fail(error),
      );
    }

    /** Opens or closes a pivot row group and redraws the rows. */
    private togglePivot(id: string, open?: boolean): void {
      if (!this.pivoted?.toggle(id, open)) return;
      this.current?.setRows(this.pivoted.rows());
      this.current?.flush();
    }

    /** The flat rows show until the tree code has arrived. */
    private joinSync(): void {
      if (!this.isConnected || !this.syncGroup) return;
      if (syncModule) {
        syncModule.joinElementSync(this);
        return;
      }
      void import('./element-sync.js').then(
        (loaded) => {
          syncModule = loaded;
          if (this.isConnected && this.syncGroup) loaded.joinElementSync(this);
        },
        (error: unknown) => this.fail(error),
      );
    }

    /** The flat rows show until the tree code has arrived. */
    private loadTree(): void {
      void import('./element-tree.js').then(
        (loaded) => {
          treeModule = loaded;
          if ((this.treeOpts || this.detailOpts) && !this.treed) this.rebuild();
        },
        (error: unknown) => this.fail(error),
      );
    }

    /** Cells show their text until the formula engine has arrived. */
    private loadFormulas(): void {
      void import('./element-formulas.js').then(
        (loaded) => {
          formulaModule = loaded;
          if (this.formulaOpts && !this.calc) this.rebuild();
        },
        (error: unknown) => this.fail(error),
      );
    }

    /** Replaces the grid (unless it is external) and the view. */
    private rebuild(): void {
      if (!this.isConnected) return;
      this.teardown();
      this.filtering = false;
      const own = this.filterOpts;
      this.store = own
        ? createFilterStore<Row>({
            ...own,
            onChange: (state) => {
              this.applyFilter(true);
              own.onChange?.(state);
            },
          })
        : undefined;
      try {
        if (this.external) {
          this.current = this.external;
          this.owned = false;
        } else {
          this.current = this.create();
          this.owned = true;
          if (this.kept)
            this.current.importState(this.kept, {
              include: ['query', 'selection'],
            });
        }
        this.kept = undefined;
        this.mount();
        this.tracking?.reset();
      } catch (error) {
        this.fail(error);
      }
    }

    /** Replaces only the view, keeping the grid and its state. */
    private remount(): void {
      if (!this.isConnected || !this.current) return;
      this.unwatch();
      for (const release of this.releases.splice(0)) release();
      this.currentView?.destroy();
      this.currentView = undefined;
      try {
        this.mount();
      } catch (error) {
        this.fail(error);
      }
    }

    private fail(error: unknown): void {
      this.dispatchEvent(
        new CustomEvent('war-error', {
          detail: {
            message: error instanceof Error ? error.message : String(error),
          },
          bubbles: true,
          composed: true,
        }),
      );
    }

    /** `war-before-cell-edit` may be cancelled with `preventDefault()`. */
    private mayEdit(detail: WarGridBeforeCellEditDetail): boolean {
      return this.dispatchEvent(
        new CustomEvent('war-before-cell-edit', {
          detail,
          cancelable: true,
          bubbles: true,
          composed: true,
        }),
      );
    }

    private emit(name: string, detail: unknown): void {
      this.dispatchEvent(
        new CustomEvent(name, { detail, bubbles: true, composed: true }),
      );
    }

    private mount(): void {
      const grid = this.current;
      if (!grid) return;
      const hooks = this.hooks ?? {};
      const definitions = this.owned ? this.definitions() : [];
      const editable = definitions
        .filter((column) => column.editable)
        .map((column) => column.id);
      const pinned: Record<string, 'left' | 'right'> = {};
      for (const column of definitions)
        if (column.pinned) pinned[column.id] = column.pinned;
      const hasPinned = Object.keys(pinned).length > 0;
      const texts = this.viewTexts();
      if (!this.showFilters) this.boxes.clear();
      const group = this.grouped;
      const tree = this.treed;
      const merged = (
        this.pivoted
          ? pivotModule!.pivotHooks(
              this.ownerDocument,
              hooks,
              (id) => this.togglePivot(id),
              defaultGroupingTexts,
            )
          : tree
            ? treeModule!.treeHooks(
                this.ownerDocument,
                tree,
                this.treeOpts,
                definitions as ColumnDef<Row>[],
                hooks as never,
                this.treeOpts !== undefined,
              )
            : group && this.groupOpts
              ? groupingModule!.groupingHooks(
                  this.ownerDocument,
                  group.kit,
                  this.groupOpts,
                  hooks as never,
                )
              : hooks
      ) as WarGridViewOptions<Row>;
      const checking = this.checking;
      const tracking = this.tracking;
      const idOf = (row: Row) =>
        this.idOf(row, grid.getState().rows.indexOf(row));
      const byId = new Map(definitions.map((column) => [column.id, column]));
      const groups = this.groupModel();
      if (this.owned) this.fold(groups);
      const view = mountGridView<Row>(this, grid, {
        ...(editable.length > 0 && { editable }),
        ...(definitions.some((column) => column.group) && {
          headerGroup: (id: string) => groups.header(id),
        }),
        editorFor: (id: string, row?: Row) => {
          const column = byId.get(id);
          if (!column?.editor) return undefined;
          // A number input could not take "=".
          if (column.editor === 'number' && this.calc?.accepts(id))
            return undefined;
          const choices = column.editorOptions;
          return {
            type: column.editor,
            options:
              typeof choices === 'function' ? row && choices(row) : choices,
          };
        },
        ...(definitions.some((column) => column.headerClass) && {
          headerClass: (id: string) => {
            const rule = byId.get(id)?.headerClass;
            return typeof rule === 'function'
              ? rule(this.current?.getVisibleRows() ?? [])
              : rule;
          },
        }),
        ...(hasPinned && { pinned: () => pinned }),
        ...(this.virtualColumns && {
          columnVirtualization: this.virtualColumns,
        }),
        // An application page shows the row count, not a keyboard lesson;
        // `viewOptions.footer: true` brings the hints back.
        footer: 'range' as const,
        ...merged,
        texts,
        ...(this.calc && { editSource: this.calc.editing }),
        interceptEdit: (change, apply) => {
          if (!this.mayEdit(change)) return;
          if (checking?.blocks)
            checking.gate(
              change.rowId,
              change.columnId,
              change.newValue,
              apply,
            );
          else apply();
        },
        ...((checking || tracking) && {
          cellClass: (row: Row, columnId: string, value: unknown) => {
            const own = merged.cellClass?.(row, columnId, value);
            const id = idOf(row);
            if (id === undefined) return own;
            const issue = checking?.issueOf(id, columnId);
            return [
              own,
              tracking?.cellClass(id, columnId),
              issue &&
                (issue.severity === 'error' ? 'is-invalid' : 'is-warning'),
              checking?.api.isPending(id, columnId) && 'is-pending',
            ]
              .filter(Boolean)
              .join(' ');
          },
        }),
        ...(checking && {
          renderCell: (
            host: HTMLElement,
            row: Row,
            columnId: string,
            value: unknown,
          ) => {
            if (merged.renderCell?.(host, row, columnId, value)) return true;
            const id = this.idOf(row, grid.getState().rows.indexOf(row));
            const issue =
              id === undefined ? undefined : checking.issueOf(id, columnId);
            if (!issue) return false;
            features.validation!.drawIssue(host, value, issue, this.texts());
            return true;
          },
        }),
        ...(this.showFilters && {
          headerExtras: (columnId: string, index: number) => {
            const own = hooks.headerExtras?.(columnId, index);
            if (own) return own;
            const column = grid
              .getColumns()
              .find((item) => item.id === columnId);
            return this.filterBox(
              columnId,
              texts.filterLabel(column?.header ?? columnId),
            );
          },
        }),
        ...(this.remoteData?.mode === 'window' && {
          getRows: (current: GridApi<Row>) =>
            (this.server?.rows?.() as readonly Row[] | undefined) ??
            current.getVisibleRows(),
          isPlaceholder: (row: Row) =>
            this.server?.isPlaceholder?.(row) ?? false,
        }),
        label: this.accessibleName(),
        selection: this.selectionMode,
        height: this.heightPx ?? 400,
        onEdit: (edit) => {
          hooks.onEdit?.(edit);
          this.emit('war-cell-edit', edit);
          tracking?.edited(
            edit.rowId,
            edit.columnId,
            edit.oldValue,
            edit.newValue,
          );
          // With `changes` the check runs there, before an automatic save.
          if (!tracking)
            void checking?.edited(edit.rowId, edit.columnId, edit.newValue);
        },
        onActiveCellChange: (cell) => {
          hooks.onActiveCellChange?.(cell);
          this.emit('war-active-cell-change', cell);
        },
      });
      this.currentView = view;
      if (group) this.bindGroups(group, view);
      if (this.pivoted)
        this.releases.push(
          pivotModule!.attachPivotKeys(
            view.gridElement,
            () => view.getActiveCell(),
            (id, open) => this.togglePivot(id, open),
          ),
        );
      if (tree) this.bindTree(tree, view);
      const onClick = (event: Event) => this.onClick(event);
      view.gridElement.addEventListener('click', onClick);
      this.releases.push(() =>
        view.gridElement.removeEventListener('click', onClick),
      );
      this.applyFilter();
      this.mountPager(grid, view);
      this.watch(grid);
      this.look();
      this.mountExtras(view);
      if (this.captionText || this.descriptionText || this.speaks)
        this.releases.push(
          mountElementA11y({
            element: this,
            frame: view.element,
            gridElement: view.gridElement,
            grid: grid as unknown as GridApi<object>,
            texts: () => this.texts(),
            caption: this.captionText,
            description: this.descriptionText,
            announce: this.speaks,
            named: !!(this.name ?? this.getAttribute('aria-label')),
          }),
        );
      if (this.accessOptions) {
        this.accessApi = mountElementAccess(this.accessOptions, {
          element: this,
          frame: view.element,
          gridElement: view.gridElement,
          grid: grid as unknown as GridApi<object>,
          locale: () => this.activeLocale(),
          rtl: () => getComputedStyle(view.gridElement).direction === 'rtl',
          moveColumn: (from, to, message) => {
            const ids = grid.getColumns().map((column) => column.id);
            const all = [...(this.columns ?? [])];
            const a = all.findIndex((column) => column.id === ids[from]);
            const b = all.findIndex((column) => column.id === ids[to]);
            const [moved] = all.splice(a, 1);
            if (a < 0 || b < 0 || !moved) return;
            all.splice(b, 0, moved);
            this.columns = all;
            queueMicrotask(() => {
              this.accessApi?.announce(message);
              this.accessApi?.focusCell(-1, to);
            });
          },
        });
        const access = this.accessApi;
        this.releases.push(() => {
          access.dispose();
          if (this.accessApi === access) this.accessApi = undefined;
        });
      }
      if (this.sheet && !group && !tree && !this.pivoted) this.mountSheet(view);
    }

    private mountSheet(view: GridView<Row>): void {
      if (!sheetModule) {
        void import('./element-spreadsheet.js').then(
          (loaded) => {
            sheetModule = loaded;
            if (this.sheet && this.current) this.remount();
          },
          (error: unknown) => this.fail(error),
        );
        return;
      }
      const own = this.sheet === true ? {} : this.sheet || {};
      const columns = () =>
        (this.current?.getColumns() ?? []).filter((column) => !column.hidden);
      const column = (id: string) =>
        this.definitions().find((item) => item.id === id);
      const field = (id: string) => {
        const found = column(id)?.field;
        return typeof found === 'string' ? found : undefined;
      };
      const options =
        // `changes.paste` already takes pasted blocks, with validation.
        this.trackOpts?.paste ? { ...own, paste: false } : own;
      this.releases.push(
        sheetModule.mountElementSpreadsheet(options, {
          frame: view.element,
          grid: view.gridElement,
          rowIds: () => {
            const grid = this.current;
            if (!grid) return [];
            const all = grid.getState().rows;
            return grid
              .getVisibleRows()
              .map((row) => this.idOf(row, all.indexOf(row)) ?? '');
          },
          columnIds: () => columns().map((item) => item.id),
          value: (rowId, columnId) => {
            const row = this.current?.getRowNode(rowId)?.data;
            return row && this.current?.getCellValue(row, columnId);
          },
          editable: (id) =>
            this.owned && !!column(id)?.editable && field(id) !== undefined,
          ...(this.calc && {
            formula: (rowId: string, columnId: string) => {
              const data = this.current?.getRowNode(rowId)?.data;
              if (!this.calc!.accepts(columnId)) return undefined;
              const raw = data && this.calc!.editing.raw(data, columnId);
              return typeof raw === 'string' && /^=.{1,}/.test(raw)
                ? raw
                : undefined;
            },
            shift: (
              text: string,
              from: { rowId: string; columnId: string },
              to: { rowId: string; columnId: string },
            ) => {
              const all = this.current?.getState().rows ?? [];
              const rowAt = (id: string) =>
                all.indexOf(this.current?.getRowNode(id)?.data as Row);
              const calc = this.calc!;
              return shiftFormula(
                text,
                rowAt(to.rowId) - rowAt(from.rowId),
                calc.position(to.columnId) - calc.position(from.columnId),
              );
            },
          }),
          write: (cells, anchor, block) => {
            if (this.tracking) {
              void this.tracking.api.paste(block, anchor);
              return;
            }
            for (const cell of cells)
              this.writeCell(cell.rowId, cell.columnId, cell.text);
          },
          changed: (range) => this.emit('war-range-change', range),
          expose: (api) => {
            this.rangeHandle = api;
          },
          columnLabel: (id) =>
            String(
              this.definitions().find((item) => item.id === id)?.header ?? id,
            ),
          summaryText: (range) => {
            const texts = this.texts();
            const number = new Intl.NumberFormat(this.activeLocale(), {
              maximumFractionDigits: 2,
            });
            const shown = own.aggregates ?? ['count', 'sum', 'average'];
            const labels = {
              sum: texts.rangeSum,
              average: texts.rangeAverage,
              min: texts.rangeMin,
              max: texts.rangeMax,
            };
            return shown
              .map((name) => {
                if (name === 'count')
                  return `${texts.rangeCells}: ${range.cells}`;
                const value = range[name];
                return (
                  value !== undefined &&
                  `${labels[name]}: ${number.format(value)}`
                );
              })
              .filter(Boolean)
              .join(' · ');
          },
        }),
      );
    }

    /** One typed value, checked and reported like an inline edit. */
    private writeCell(rowId: string, columnId: string, text: string): void {
      const grid = this.current;
      const row = grid?.getRowNode(rowId)?.data;
      const found = this.definitions().find((item) => item.id === columnId);
      if (!grid || !row || typeof found?.field !== 'string') return;
      const field = found.field;
      const old = row[field];
      let value: unknown = text;
      const parsed = this.calc?.editing.parse(columnId, text, old);
      // An emptied cell still belongs to a number column.
      const sample =
        old ??
        grid.getState().rows.find((item) => item[field] != null)?.[field];
      if (parsed !== undefined) value = parsed;
      else if (typeof sample === 'number' || found.editor === 'number') {
        value = text.trim() ? Number(text) : null;
        if (value !== null && !Number.isFinite(value)) return;
      } else if (typeof sample === 'boolean') {
        const word = text.trim().toLowerCase();
        if (word !== 'true' && word !== 'false') return;
        value = word === 'true';
      }
      if (Object.is(old, value)) return;
      const apply = () => {
        const next = { ...grid.getRowNode(rowId)!.data, [field]: value };
        grid.setRows(
          grid
            .getState()
            .rows.map((item, index) =>
              this.idOf(item, index) === rowId ? next : item,
            ),
        );
        grid.flush();
        this.emit('war-cell-edit', {
          rowId,
          columnId,
          oldValue: old,
          newValue: value,
          row: next,
          header: found.header ?? columnId,
        });
        void this.checking?.edited(rowId, columnId, value);
      };
      if (!this.mayEdit({ rowId, columnId, oldValue: old, newValue: value }))
        return;
      if (this.checking?.blocks)
        this.checking.gate(rowId, columnId, value, apply);
      else apply();
    }

    private mountExtras(view: GridView<Row>): void {
      const element = this as unknown as WarGridElement<Row>;
      const space = this.wantsChrome() ? this.ensureSpace() : this.space;
      if (!space && this.wantsChrome()) {
        void this.loadSpace().then(() => {
          if (this.current && this.currentView === view) this.remount();
        });
      }
      if (space && chromeParts)
        this.releases.push(
          chromeParts.chrome.mountChrome(element, {
            texts: this.texts(),
            toolbar: this.tools,
            statusBar: this.status,
            headerMenu: this.headMenu,
            contextMenu: this.cellMenu,
            workspace: space,
          }),
          space.mount(view.element, view.gridElement),
        );
      if (this.tracking)
        this.releases.push(this.tracking.mount(view.element, view.gridElement));
      const checking = this.checking;
      if (!checking) return;
      if (this.checks?.summary) {
        const summary = chromeParts!.chrome.mountIssueSummary(
          element,
          this.texts(),
        );
        this.drawChecks = () => summary.draw(checking.api.getIssues());
        this.drawChecks();
        this.releases.push(() => {
          this.drawChecks = undefined;
          summary.destroy();
        });
      }
      if (this.checks?.trigger === 'load')
        queueMicrotask(() => {
          if (this.currentView === view) void checking.validate();
        });
    }

    /** Keeps the grid in step with the kit and reports its changes as events. */
    private bindGroups(group: GroupedGrid<Row>, view: GridView<Row>): void {
      const kit = group.kit;
      const offs = [
        kit.on('changed', () => {
          const before = this.current;
          if (!before || before.isDisposed() || this.currentView !== view)
            return;
          const next = group.sync(
            before as unknown as GridApi<GroupDisplayRow<Row>>,
          ) as unknown as GridApi<Row>;
          if (next === before) return;
          this.unwatch();
          this.current = next;
          view.setGrid(next);
          this.watch(next);
          before.dispose();
        }),
        kit.on('groupingChanged', (event) => {
          if (!event.groupBy) return;
          queueMicrotask(() => {
            const detail: WarGridGroupChangeDetail = {
              groupBy: kit.getGroupBy(),
            };
            this.emit('war-group-change', detail);
          });
        }),
        kit.on('groupExpandedChanged', (event) => {
          const detail: WarGridGroupExpandChangeDetail = {
            path: event.path,
            expanded: event.expanded,
          };
          this.emit('war-group-expand-change', detail);
        }),
        groupingModule!.attachGroupKeys(view.gridElement, kit, () =>
          view.getActiveCell(),
        ),
      ];
      this.releases.push(() => {
        for (const off of offs) off();
      });
    }

    private bindTree(tree: TreeBinding<Row>, view: GridView<Row>): void {
      const first = this.definitions()[0]?.id ?? 'id';
      tree.bind((rowId, columnId) => void view.focusRow(rowId, columnId));
      const emit =
        (expanded: boolean) =>
        (event: { rowId: string; level: number; source: string }) => {
          const detail: WarGridTreeExpandChangeDetail = {
            rowId: event.rowId,
            expanded,
            level: event.level,
            source: event.source as WarGridTreeExpandChangeDetail['source'],
          };
          this.emit('war-tree-expand-change', detail);
        };
      const offs = [
        tree.kit.on('rowExpanded', emit(true)),
        tree.kit.on('rowCollapsed', emit(false)),
        treeModule!.attachTreeKeys(view.gridElement, tree, first, view),
      ];
      this.releases.push(() => {
        for (const off of offs) off();
      });
    }

    private indexOf(rowId: string): number {
      const row = this.current?.getRowNode(rowId)?.data;
      return row === undefined
        ? -1
        : (this.current?.getVisibleRows().indexOf(row) ?? -1);
    }

    private onClick(event: Event): void {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const cell = target.closest<HTMLElement>('[role=gridcell]');
      const line = cell?.closest<HTMLElement>('[data-row]');
      if (!cell || !line) return;
      const column = this.current?.getColumns().filter((item) => !item.hidden)[
        Number(cell.dataset['col'])
      ];
      const rowId = line.dataset['rowId'];
      const detail: WarCellClickDetail = {
        rowIndex: Number(line.dataset['row']),
        columnId: column?.id ?? '',
        value: cell.textContent ?? '',
        ...(rowId !== undefined && { rowId }),
      };
      this.emit('war-cell-click', detail);
    }
  }
  return WarGrid;
}

/** True when both are the same object or have the same own values by identity. */
function sameShallow(
  left: object | undefined,
  right: object | undefined,
): boolean {
  if (left === right) return true;
  if (!left || !right) return false;
  const a = left as Record<string, unknown>;
  const b = right as Record<string, unknown>;
  const keys = Object.keys(a);
  return (
    keys.length === Object.keys(b).length &&
    keys.every((key) => Object.is(a[key], b[key]))
  );
}

function sameColumns(
  left: readonly object[] | undefined,
  right: readonly object[] | undefined,
): boolean {
  if (left === right) return true;
  if (!left || !right || left.length !== right.length) return false;
  // `group` paths are usually literals, new on every render.
  const plain = (column: object) => {
    const group = (column as { group?: unknown }).group;
    return Array.isArray(group)
      ? { ...column, group: JSON.stringify(group) }
      : column;
  };
  return left.every((column, index) =>
    sameShallow(plain(column), plain(right[index]!)),
  );
}

/** Drops what only the element understands before the core validates the column. */
function coreColumn(column: WarGridColumn<Row>): ColumnDef<Row> {
  const copy: Record<string, unknown> = { ...column };
  delete copy['aggregate'];
  delete copy['groupable'];
  delete copy['editable'];
  delete copy['pinned'];
  delete copy['group'];
  delete copy['groupShow'];
  delete copy['editor'];
  delete copy['editorOptions'];
  delete copy['headerClass'];
  return copy as unknown as ColumnDef<Row>;
}

function wholePositive(value: number | undefined | null): number | undefined {
  const size = positive(value);
  return size === undefined ? undefined : Math.max(1, Math.trunc(size));
}

function positive(value: number | undefined | null): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
    ? value
    : undefined;
}

/**
 * Registers the `<war-grid>` custom element. Registering twice is safe and
 * returns the tag name. Returns the tag without registering when no registry exists.
 */
/** Loaded lazy parts; `full.ts` fills them in before the first grid exists. */
const features: {
  validation?: typeof import('./element-validation.js');
  changes?: typeof import('./element-changes.js');
  grouping?: typeof import('./element-grouping.js');
  tree?: typeof import('./element-tree.js');
  spreadsheet?: typeof import('./element-spreadsheet.js');
  sync?: typeof import('./element-sync.js');
  serverBlocks?: typeof import('./element-server-blocks.js');
  serverExtras?: typeof import('./element-server-extras.js');
  workspace?: typeof import('./element-workspace.js');
  chrome?: typeof import('./element-chrome.js');
} = {};

/** Gives the grid its lazy parts up front, so options apply without a wait. */
export function provideGridFeatures(loaded: typeof features): void {
  Object.assign(features, loaded);
  if (loaded.grouping) groupingModule = loaded.grouping;
  if (loaded.serverBlocks && loaded.serverExtras)
    serverParts = { blocks: loaded.serverBlocks, extras: loaded.serverExtras };
  if (loaded.workspace && loaded.chrome)
    chromeParts = { workspace: loaded.workspace, chrome: loaded.chrome };
  if (loaded.sync) syncModule = loaded.sync;
  if (loaded.tree) treeModule = loaded.tree;
  if (loaded.spreadsheet) sheetModule = loaded.spreadsheet;
}

let groupingModule: typeof import('./element-grouping.js') | undefined;
let treeModule: typeof import('./element-tree.js') | undefined;
let sheetModule: typeof import('./element-spreadsheet.js') | undefined;
let syncModule: typeof import('./element-sync.js') | undefined;
let serverParts:
  | {
      blocks: typeof import('./element-server-blocks.js');
      extras: typeof import('./element-server-extras.js');
    }
  | undefined;
let chromeParts:
  | {
      workspace: typeof import('./element-workspace.js');
      chrome: typeof import('./element-chrome.js');
    }
  | undefined;
let pivotModule: typeof import('./element-pivot.js') | undefined;
let formulaModule: typeof import('./element-formulas.js') | undefined;

export function defineWarGrid(options: DefineWarGridOptions = {}): string {
  const tag = options.tagName ?? 'war-grid';
  const registry = options.registry ?? globalThis.customElements;
  if (!registry) return tag;
  if (registry.get(tag)) return tag;
  try {
    registry.define(tag, getWarGridClass());
  } catch {
    // A class registers once per registry: another tag name gets its own copy.
    registry.define(tag, createClass());
  }
  return tag;
}

let shared: CustomElementConstructor | undefined;

/**
 * The class behind `<war-grid>`, for packages that register or extend it
 * themselves. `defineWarGrid()` registers this same class.
 */
export function getWarGridClass(): CustomElementConstructor {
  shared ??= createClass();
  return shared;
}
