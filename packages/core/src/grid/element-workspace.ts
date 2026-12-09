/**
 * The workspace around `<war-grid>` (GRID-A22): commands with shortcuts and a
 * palette, the sidebar with its tool panels, exporting, and the state of all
 * of it. Everything goes through the public properties of the element.
 */
import type { ColumnDef } from './create-grid.js';
import type { WarGridElement } from './element.js';
import type { WarGridTexts } from './element-texts.js';
import { formatCellText } from './local-data.js';
import type { PopupMenuItem, PopupMenuOptions } from './popup-menu.js';
import { protectSpreadsheetValue } from './spreadsheet-formulas.js';

type Row = Record<string, unknown>;
type Grid = WarGridElement<Row>;

export interface WarGridCommand {
  readonly id: string;
  readonly label: string;
  readonly category?: string;
  /** Such as `Mod+D` or `Shift+Alt+X`; `Mod` is Cmd on macOS and Ctrl elsewhere. */
  readonly shortcut?: string;
  readonly isEnabled?: (element: HTMLElement) => boolean;
  readonly run: (element: HTMLElement, args?: unknown) => void;
  /** Lets the shortcut work while a cell editor or a text field has focus. */
  readonly allowInEditor?: boolean;
}

export interface WarGridCommandPaletteOptions {
  /** Defaults to `Mod+K`. */
  readonly shortcut?: string;
  /** Defaults to 20. */
  readonly maxResults?: number;
  /** Recent commands listed first. Defaults to 5. */
  readonly recentCount?: number;
  /** Listens on the document instead of only inside the grid. */
  readonly global?: boolean;
}

export interface WarGridToolPanel {
  readonly id: string;
  readonly label: string;
  /** A short text or symbol shown before the label of the tab. */
  readonly icon?: string;
  /** Draws the panel; a returned function is called before the next draw. */
  readonly render: (
    container: HTMLElement,
    element: HTMLElement,
  ) => void | (() => void);
  readonly onOpen?: () => void;
  readonly onClose?: () => void;
  readonly destroy?: () => void;
}

export interface WarGridSideBarOptions {
  /** `end` (default) or `start`; they follow the text direction. */
  readonly position?: 'start' | 'end';
  /** Defaults to `['columns', 'filters']`. */
  readonly panels?: readonly (
    'columns' | 'filters' | 'pivot' | WarGridToolPanel
  )[];
  /** Panel open at first. */
  readonly defaultPanel?: string;
  /** Width of the open panel in px. Defaults to 260. */
  readonly width?: number;
  readonly minWidth?: number;
  readonly maxWidth?: number;
  /** Defaults to true. */
  readonly resizable?: boolean;
  /** Hides the tab strip; panels still open through `openToolPanel`. */
  readonly hiddenByDefault?: boolean;
  readonly columnsPanel?: {
    readonly suppressSearch?: boolean;
    readonly suppressSelectAll?: boolean;
    readonly suppressRowGroups?: boolean;
  };
  readonly filtersPanel?: {
    readonly suppressSearch?: boolean;
    readonly showActiveOnly?: boolean;
    /** Opens the sections of filtered columns. Defaults to true. */
    readonly expandActive?: boolean;
  };
}

export interface WarGridMenuOptions {
  /** Typing letters moves to the matching item. Defaults to true. */
  readonly typeahead?: boolean;
  /** Arrows wrap around. Defaults to true. */
  readonly loop?: boolean;
  readonly touch?: {
    /** Defaults to 500. */
    readonly longPressMs?: number;
    /** `auto` (default) uses a sheet under `sheetBreakpoint`. */
    readonly presentation?: 'popover' | 'sheet' | 'auto';
    /** Viewport width in px. Defaults to 600. */
    readonly sheetBreakpoint?: number;
  };
}

export type WarGridExportFormat = 'csv' | 'tsv' | 'json' | 'xlsx' | 'clipboard';
export type WarGridExportScope = 'all' | 'filtered' | 'selected';

export interface WarGridExportData {
  readonly format: WarGridExportFormat;
  readonly fileName: string;
  readonly columns: readonly { readonly id: string; readonly header: string }[];
  /** One array per row, in the order of `columns`. */
  readonly rows: readonly (readonly unknown[])[];
}

export interface WarGridExportOptions {
  /** Defaults to every format. */
  readonly formats?: readonly WarGridExportFormat[];
  /** Without extension. Defaults to `export`. */
  readonly fileName?: string;
  /** Defaults to `filtered`. */
  readonly scope?: WarGridExportScope;
  /** Column ids; defaults to the visible columns. */
  readonly columns?: readonly string[];
  /** Defaults to true. */
  readonly includeHeaders?: boolean;
  /**
   * Fetches every row to export when the grid only holds some of them (server
   * data or server paging). Replaces `scope`.
   */
  readonly loadRows?: () => Promise<readonly object[]>;
  /** Writes the row values instead of the formatted text. */
  readonly useRawValues?: boolean;
  /**
   * CSV, TSV and clipboard text: a text value that a spreadsheet would run as
   * a formula (it starts with `=`, `+`, `-` or `@`) gets a leading quote.
   * Numbers and dates are never changed. Defaults to true.
   */
  readonly formulaGuard?: boolean;
  /** Return false to cancel, or other `rows` to change what is written. */
  readonly onBeforeExport?: (
    data: WarGridExportData,
  ) => boolean | void | { readonly rows: readonly (readonly unknown[])[] };
  readonly onAfterExport?: (data: WarGridExportData) => void;
}

export interface WarGridChromeState {
  readonly version: 1;
  readonly density?: string;
  readonly sideBar?: { readonly open: string | null; readonly width: number };
  readonly recentCommands?: readonly string[];
}

export interface WarGridPersistenceOptions {
  readonly key: string;
  /** Defaults to `local`. */
  readonly storage?:
    | 'local'
    | 'session'
    | {
        getItem(key: string): string | null;
        setItem(key: string, value: string): void;
      };
  /** Parts to keep. Defaults to all. */
  readonly include?: readonly ('density' | 'sideBar' | 'recentCommands')[];
}

export interface WorkspaceConfig {
  readonly sideBar: boolean | WarGridSideBarOptions | undefined;
  readonly commands: readonly WarGridCommand[] | undefined;
  readonly commandPalette: boolean | WarGridCommandPaletteOptions | undefined;
  readonly menu: WarGridMenuOptions | undefined;
  readonly exporting: WarGridExportOptions | undefined;
  readonly persistence: WarGridPersistenceOptions | undefined;
}

/** Prefixes of the ids of built-in commands; a column id follows the colon. */
export const builtInCommandIds = [
  'column.hide:',
  'column.show:',
  'column.goTo:',
  'sort.ascending:',
  'sort.descending:',
  'sort.clear',
  'filter.clear',
  'density.compact',
  'density.standard',
  'density.comfortable',
  'panel.open:',
  'panel.close',
  'export.csv',
  'export.tsv',
  'export.json',
  'export.xlsx',
  'export.clipboard',
] as const;

const allFormats: readonly WarGridExportFormat[] = [
  'csv',
  'tsv',
  'json',
  'xlsx',
  'clipboard',
];

const apple = () =>
  /mac|iphone|ipad/iu.test(globalThis.navigator?.userAgent ?? '');

/** True when a key event is the shortcut. */
export function matchesShortcut(shortcut: string, event: KeyboardEvent) {
  const parts = shortcut.toLowerCase().split('+');
  const key = parts.pop();
  const mod = parts.includes('mod');
  const ctrl = parts.includes('ctrl') || (mod && !apple());
  const meta =
    parts.includes('meta') || parts.includes('cmd') || (mod && apple());
  return (
    event.key.toLowerCase() === key &&
    event.ctrlKey === ctrl &&
    event.metaKey === meta &&
    event.shiftKey === parts.includes('shift') &&
    event.altKey === parts.includes('alt')
  );
}

/** A shortcut as the platform writes it: `Mod+K` is `⌘K` or `Ctrl+K`. */
export function formatShortcut(shortcut: string): string {
  const mac = apple();
  return shortcut
    .split('+')
    .map((part) =>
      part.toLowerCase() === 'mod'
        ? mac
          ? '⌘'
          : 'Ctrl'
        : part.length === 1
          ? part.toUpperCase()
          : part,
    )
    .join(mac ? '' : '+');
}

/**
 * Distance of a query to a text, or -1. Each word of the query must appear in
 * order, with gaps allowed: `hd st` finds `Hide Status`.
 */
export function commandScore(query: string, text: string): number {
  const target = text.toLowerCase();
  let score = 0;
  let from = 0;
  for (const token of query.toLowerCase().split(/\s+/u).filter(Boolean)) {
    for (const letter of token) {
      const found = target.indexOf(letter, from);
      if (found < 0) return -1;
      score += found - from;
      from = found + 1;
    }
  }
  return score;
}

/** RFC 4180: quotes a field that holds the delimiter, a quote or a line break. */
const delimited = (
  lines: readonly (readonly unknown[])[],
  delimiter: string,
): string =>
  lines
    .map((line) =>
      line
        .map((value) => {
          const text =
            typeof value === 'string'
              ? value
              : typeof value === 'number' ||
                  typeof value === 'boolean' ||
                  typeof value === 'bigint'
                ? String(value)
                : value instanceof Date
                  ? value.toISOString()
                  : value === null || value === undefined
                    ? ''
                    : JSON.stringify(value);
          return text.includes(delimiter) || /["\r\n]/u.test(text)
            ? `"${text.replaceAll('"', '""')}"`
            : text;
        })
        .join(delimiter),
    )
    .join('\r\n');

const save = (doc: Document, blob: Blob, fileName: string) => {
  const link = doc.createElement('a');
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export function createWorkspace(
  element: Grid,
  config: () => WorkspaceConfig,
  words: () => WarGridTexts,
  emit: (name: string, detail: unknown) => void,
) {
  const registered = new Map<string, WarGridCommand>();
  let recent: string[] = [];
  let opened: string | null | undefined;
  let width: number | undefined;
  let restored = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  /** Redraws the mounted sidebar. */
  let drawSide: ((focus?: boolean) => void) | undefined;
  let refreshPanel: ((id: string) => void) | undefined;
  let showPalette: (() => void) | undefined;

  const side = (): WarGridSideBarOptions | undefined => {
    const value = config().sideBar;
    return value === true ? {} : value || undefined;
  };
  const limits = () => {
    const options = side() ?? {};
    return { min: options.minWidth ?? 180, max: options.maxWidth ?? 480 };
  };
  const clamp = (value: number) =>
    Math.max(limits().min, Math.min(value, limits().max));
  const panelsOf = (): readonly WarGridToolPanel[] => {
    const text = words();
    const list = (side()?.panels ?? ['columns', 'filters']).map(
      (panel): WarGridToolPanel =>
        panel === 'columns'
          ? { id: 'columns', label: text.panelColumns, render: columnsPanel }
          : panel === 'filters'
            ? { id: 'filters', label: text.panelFilters, render: filtersPanel }
            : panel === 'pivot'
              ? { id: 'pivot', label: text.panelPivot, render: pivotPanel }
              : panel,
    );
    const seen = new Set<string>();
    for (const panel of list) {
      if (seen.has(panel.id))
        throw new Error(`sideBar: duplicate panel id "${panel.id}"`);
      seen.add(panel.id);
    }
    return list;
  };

  const columns = (): readonly ColumnDef<Row>[] =>
    element.api?.getColumns() ?? [];
  const headerOf = (column: ColumnDef<Row>) => column.header ?? column.id;
  const setHidden = (hidden: (column: ColumnDef<Row>) => boolean) =>
    element.api?.setColumnsHidden(
      Object.fromEntries(columns().map((c) => [c.id, hidden(c)])),
    );
  const density = () => element.getAttribute('data-war-density') ?? 'standard';

  // --- state -------------------------------------------------------------
  const getState = (): WarGridChromeState => ({
    version: 1,
    density: density(),
    ...(side() && {
      sideBar: {
        open: opened ?? null,
        width: clamp(width ?? side()?.width ?? 260),
      },
    }),
    recentCommands: [...recent],
  });
  const storage = () => {
    const kind = config().persistence?.storage ?? 'local';
    try {
      return typeof kind === 'object'
        ? kind
        : kind === 'session'
          ? globalThis.sessionStorage
          : globalThis.localStorage;
    } catch {
      return undefined;
    }
  };
  const changed = () => {
    const state = getState();
    emit('war-chrome-state-change', { state });
    const persistence = config().persistence;
    if (!persistence) return;
    clearTimeout(timer);
    // Typing and dragging write once they stop.
    timer = setTimeout(() => {
      const include = persistence.include;
      const kept = Object.fromEntries(
        Object.entries(getState()).filter(
          ([key]) =>
            key === 'version' || !include || include.includes(key as never),
        ),
      );
      try {
        storage()?.setItem(persistence.key, JSON.stringify(kept));
      } catch {
        /* a full or blocked storage must not break the grid */
      }
    }, 300);
  };
  const applyState = (state: Partial<WarGridChromeState> | undefined) => {
    if (!state || typeof state !== 'object') return;
    // A state of another version is ignored instead of guessed.
    if (state.version !== undefined && state.version !== 1) return;
    if (typeof state.density === 'string') {
      element.setAttribute('data-war-density', state.density);
      element.refresh();
    }
    if (state.sideBar && typeof state.sideBar === 'object') {
      if (typeof state.sideBar.width === 'number')
        width = clamp(state.sideBar.width);
      if ('open' in state.sideBar) opened = state.sideBar.open;
    }
    if (Array.isArray(state.recentCommands))
      recent = state.recentCommands.filter(
        (id): id is string => typeof id === 'string',
      );
    drawSide?.();
    changed();
  };
  const restore = () => {
    if (restored) return;
    restored = true;
    const persistence = config().persistence;
    const initial = side()?.defaultPanel;
    if (opened === undefined) opened = initial ?? null;
    if (!persistence) return;
    try {
      const text = storage()?.getItem(persistence.key);
      if (text) applyState(JSON.parse(text) as Partial<WarGridChromeState>);
    } catch {
      /* unreadable state: start clean */
    }
  };

  // --- exporting ---------------------------------------------------------
  const exportData = async (
    format: WarGridExportFormat,
    overrides: WarGridExportOptions = {},
  ): Promise<boolean> => {
    const api = element.api;
    if (!api) return false;
    const options = { ...config().exporting, ...overrides };
    const scope = options.scope ?? 'filtered';
    const source = options.loadRows
      ? ((await options.loadRows()) as ReturnType<typeof api.getVisibleRows>)
      : scope === 'all'
        ? api.getState().rows
        : scope === 'selected'
          ? api.getState().selection.rowIds.flatMap((id) => {
              const row = api.getRowNode(id)?.data;
              return row ? [row] : [];
            })
          : api.getVisibleRows();
    const shown = columns().filter((column) =>
      options.columns ? options.columns.includes(column.id) : !column.hidden,
    );
    const raw = options.useRawValues || format === 'json' || format === 'xlsx';
    // JSON is data and the workbook writer types its own cells; the text
    // formats are opened by spreadsheets, which run what looks like a formula.
    const guard =
      options.formulaGuard !== false && format !== 'json' && format !== 'xlsx';
    const matrix = source.map((row) =>
      shown.map((column) => {
        const value = api.getCellValue(row, column.id);
        const written = raw
          ? value
          : column.valueFormatter
            ? column.valueFormatter(value, row)
            : formatCellText(value);
        return guard && typeof value === 'string'
          ? protectSpreadsheetValue(written, { formulaGuard: 'prefix' })
          : written;
      }),
    );
    const base = (options.fileName ?? 'export').replace(/\.[a-z]+$/iu, '');
    let data: WarGridExportData = {
      format,
      fileName: format === 'clipboard' ? base : `${base}.${format}`,
      columns: shown.map((column) => ({
        id: column.id,
        header: headerOf(column),
      })),
      rows: matrix,
    };
    const answer = options.onBeforeExport?.(data);
    if (answer === false) return false;
    if (answer && typeof answer === 'object')
      data = { ...data, rows: answer.rows };
    const headers = data.columns.map((column) => column.header);
    const lines =
      options.includeHeaders === false ? data.rows : [headers, ...data.rows];
    const doc = element.ownerDocument;
    if (format === 'clipboard')
      await doc.defaultView?.navigator.clipboard?.writeText(
        delimited(lines, '\t'),
      );
    else if (format === 'json')
      save(
        doc,
        new Blob(
          [
            JSON.stringify(
              data.rows.map((row) =>
                Object.fromEntries(
                  data.columns.map((column, index) => [column.id, row[index]]),
                ),
              ),
              null,
              2,
            ),
          ],
          { type: 'application/json' },
        ),
        data.fileName,
      );
    else if (format === 'xlsx') {
      // The workbook writer is loaded only when a workbook is asked for. It
      // reads the rows itself, so `onBeforeExport` can cancel it but not
      // change its values.
      const { createXlsxExport } = await import('./xlsx-export.js');
      const file = createXlsxExport(
        api,
        {
          format: 'xlsx',
          fileName: base,
          columns: shown.map((column) => column.id),
          includeHeader: options.includeHeaders !== false,
        },
        () => undefined,
        () => undefined,
        source,
      );
      save(
        doc,
        new Blob([file.bytes], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        }),
        file.fileName,
      );
    } else
      save(
        doc,
        new Blob([delimited(lines, format === 'tsv' ? '\t' : ',')], {
          type: format === 'tsv' ? 'text/tab-separated-values' : 'text/csv',
        }),
        data.fileName,
      );
    options.onAfterExport?.(data);
    emit('war-export', {
      format,
      fileName: data.fileName,
      rows: data.rows.length,
    });
    return true;
  };
  const formats = () => config().exporting?.formats ?? allFormats;
  const formatLabel = (format: WarGridExportFormat) =>
    format === 'clipboard' ? words().exportCopy : format.toUpperCase();

  /** Items of the export menu: formats, then the scope as radio-like checks. */
  const exportItems = (redraw: () => void): PopupMenuItem[] => {
    const text = words();
    const selected = element.api?.getState().selection.rowIds.length ?? 0;
    let scope = scopeChoice ?? config().exporting?.scope ?? 'filtered';
    if (scope === 'selected' && !selected) scope = 'filtered';
    return [
      ...formats().map((format) => ({
        id: `export-${format}`,
        label: formatLabel(format),
        run: () => void exportData(format, { scope }),
      })),
      { id: 'export-separator', label: '', separator: true },
      ...(['all', 'filtered', 'selected'] as const).map((item) => ({
        id: `scope-${item}`,
        label:
          item === 'all'
            ? text.exportScopeAll
            : item === 'filtered'
              ? text.exportScopeFiltered
              : text.exportScopeSelected,
        checked: scope === item,
        disabled: item === 'selected' && !selected,
        run: () => {
          scopeChoice = item;
          redraw();
        },
      })),
    ];
  };
  let scopeChoice: WarGridExportScope | undefined;

  // --- commands ----------------------------------------------------------
  const builtIn = (): WarGridCommand[] => {
    const text = words();
    const api = element.api;
    if (!api) return [];
    const list: WarGridCommand[] = [];
    const visible = columns().filter((column) => !column.hidden);
    for (const column of columns()) {
      const header = headerOf(column);
      if (column.hidden)
        list.push({
          id: `column.show:${column.id}`,
          label: text.cmdShow(header),
          category: text.catColumns,
          run: () =>
            setHidden((c) => (c.id === column.id ? false : !!c.hidden)),
        });
      else {
        list.push(
          {
            id: `column.hide:${column.id}`,
            label: text.cmdHide(header),
            category: text.catColumns,
            isEnabled: () => visible.length > 1,
            run: () => setHidden((c) => c.id === column.id || !!c.hidden),
          },
          {
            id: `column.goTo:${column.id}`,
            label: text.cmdGoTo(header),
            category: text.catColumns,
            run: () => {
              const rowId =
                element.view?.getActiveCell()?.rowId ??
                element.querySelector<HTMLElement>('[data-row-id]')?.dataset[
                  'rowId'
                ];
              if (rowId !== undefined) element.focusRow(rowId, column.id);
            },
          },
        );
        if (api.isSortable(column.id))
          for (const direction of ['asc', 'desc'] as const)
            list.push({
              id: `sort.${direction}ending:${column.id}`,
              label:
                direction === 'asc'
                  ? text.cmdSortAsc(header)
                  : text.cmdSortDesc(header),
              category: text.catSort,
              run: () => api.setSort([{ columnId: column.id, direction }]),
            });
      }
    }
    list.push(
      {
        id: 'sort.clear',
        label: text.sortClear,
        category: text.catSort,
        isEnabled: () => api.getSortModel().length > 0,
        run: () => api.setSort([]),
      },
      {
        id: 'filter.clear',
        label: text.clearFilters,
        category: text.catFilter,
        run: () => {
          element.filterModel = {};
          element.quickFilter = '';
        },
      },
      ...(['compact', 'standard', 'comfortable'] as const).map((value) => ({
        id: `density.${value}`,
        label: `${text.density}: ${
          value === 'compact'
            ? text.densityCompact
            : value === 'standard'
              ? text.densityStandard
              : text.densityComfortable
        }`,
        category: text.catView,
        run: () => applyState({ density: value }),
      })),
    );
    if (side()) {
      for (const panel of panelsOf())
        list.push({
          id: `panel.open:${panel.id}`,
          label: text.cmdOpenPanel(panel.label),
          category: text.catPanels,
          run: () => openPanel(panel.id),
        });
      list.push({
        id: 'panel.close',
        label: text.cmdClosePanel,
        category: text.catPanels,
        isEnabled: () => !!opened,
        run: () => closePanel(),
      });
    }
    if (config().exporting)
      for (const format of formats())
        list.push({
          id: `export.${format}`,
          label: `${text.exportLabel}: ${formatLabel(format)}`,
          category: text.catExport,
          run: () => void exportData(format),
        });
    return list;
  };
  const custom = (): WarGridCommand[] => {
    const all = new Map<string, WarGridCommand>();
    for (const command of config().commands ?? []) all.set(command.id, command);
    for (const [id, command] of registered) all.set(id, command);
    return [...all.values()];
  };
  const allCommands = () => [...custom(), ...builtIn()];
  const commandOf = (id: string) =>
    allCommands().find((command) => command.id === id);
  const enabled = (command: WarGridCommand) =>
    command.isEnabled?.(element) ?? true;
  const execute = (id: string, args?: unknown, source = 'api'): boolean => {
    const command = commandOf(id);
    if (!command || !enabled(command)) return false;
    command.run(element, args);
    recent = [id, ...recent.filter((item) => item !== id)].slice(0, 20);
    emit('war-command-execute', { id, args, source });
    changed();
    return true;
  };
  const warnDuplicates = () => {
    const seen = new Map<string, string>();
    for (const command of custom()) {
      if (!command.shortcut) continue;
      const key = command.shortcut.toLowerCase();
      const other = seen.get(key);
      if (other)
        console.warn(
          `<war-grid>: commands "${other}" and "${command.id}" share the shortcut ${command.shortcut}.`,
        );
      seen.set(key, command.id);
    }
  };

  /** Menu and toolbar items that name a command take its label and state. */
  const resolveItems = (
    items: readonly PopupMenuItem[],
  ): readonly PopupMenuItem[] =>
    items.map((item) => {
      const children = item.items && resolveItems(item.items);
      const command = item.command ? commandOf(item.command) : undefined;
      if (!command) return children ? { ...item, items: children } : item;
      return {
        ...item,
        label: item.label || command.label,
        disabled: item.disabled ?? !enabled(command),
        ...(command.shortcut && {
          shortcut: item.shortcut ?? formatShortcut(command.shortcut),
        }),
        run: item.run ?? (() => void execute(command.id, undefined, 'menu')),
        ...(children && { items: children }),
      };
    });

  // --- sidebar -----------------------------------------------------------
  const openPanel = (id: string, focus = true): boolean => {
    if (!side() || !panelsOf().some((panel) => panel.id === id)) return false;
    if (opened === id) return true;
    opened = id;
    drawSide?.(focus);
    emit('war-tool-panel-change', { panel: id });
    changed();
    return true;
  };
  const closePanel = () => {
    if (!opened) return;
    opened = null;
    drawSide?.();
    emit('war-tool-panel-change', { panel: null });
    changed();
  };

  const make = <K extends keyof HTMLElementTagNameMap>(
    tag: K,
    className = '',
    content = '',
  ) => {
    const node = element.ownerDocument.createElement(tag);
    if (className) node.className = className;
    if (content) node.textContent = content;
    return node;
  };
  const check = (label: string, on: boolean, run: (on: boolean) => void) => {
    const wrap = make('label', 'wg-side-check');
    const box = make('input');
    box.type = 'checkbox';
    box.checked = on;
    box.addEventListener('change', () => run(box.checked));
    wrap.append(box, ` ${label}`);
    return { wrap, box };
  };

  /** Chooses what the pivot of the grid uses: row groups, columns and values. */
  function pivotPanel(container: HTMLElement): () => void {
    const text = words();
    const aggregators = ['sum', 'avg', 'min', 'max', 'count'] as const;
    const current = element.pivot;
    const roles = new Map<string, 'none' | 'row' | 'column' | 'value'>();
    const rowIds: string[] = [...(current?.rows ?? [])];
    const columnIds: string[] = [...(current?.columns ?? [])];
    const valueList: { columnId: string; aggregate: string }[] = (
      current?.values ?? []
    ).map((value) => ({
      columnId: value.columnId,
      aggregate: (value.aggregate as string | undefined) ?? 'sum',
    }));
    const apply = () => {
      if (rowIds.length === 0 || valueList.length === 0) {
        element.pivot = undefined;
        return;
      }
      element.pivot = {
        ...current,
        rows: [...rowIds],
        columns: [...columnIds],
        values: valueList.map((value) => ({
          columnId: value.columnId,
          aggregate: value.aggregate as 'sum',
        })),
      };
    };
    const setRole = (id: string, role: string) => {
      for (const list of [rowIds, columnIds]) {
        const at = list.indexOf(id);
        if (at >= 0) list.splice(at, 1);
      }
      const at = valueList.findIndex((value) => value.columnId === id);
      if (at >= 0) valueList.splice(at, 1);
      if (role === 'row') rowIds.push(id);
      else if (role === 'column') columnIds.push(id);
      else if (role === 'value')
        valueList.push({ columnId: id, aggregate: 'sum' });
      apply();
      draw();
    };
    const list = make('ul', 'wg-side-list');
    const draw = () => {
      list.replaceChildren();
      for (const column of element.columns ?? []) {
        const role = rowIds.includes(column.id)
          ? 'row'
          : columnIds.includes(column.id)
            ? 'column'
            : valueList.some((value) => value.columnId === column.id)
              ? 'value'
              : 'none';
        roles.set(column.id, role);
        const item = make('li', 'wg-side-item');
        const name = column.header ?? column.id;
        item.append(make('span', 'wg-side-name', name));
        const choose = make('select');
        choose.setAttribute('aria-label', `${name}: ${text.pivotRole}`);
        for (const [value, label] of [
          ['none', text.pivotNone],
          ['row', text.pivotRows],
          ['column', text.pivotColumns],
          ['value', text.pivotValues],
        ] as const) {
          const option = make('option', '', label);
          option.value = value;
          option.selected = value === role;
          choose.append(option);
        }
        choose.addEventListener('change', () =>
          setRole(column.id, choose.value),
        );
        item.append(choose);
        if (role === 'value') {
          const entry = valueList.find(
            (value) => value.columnId === column.id,
          )!;
          const how = make('select');
          how.setAttribute('aria-label', `${name}: ${text.pivotAggregate}`);
          for (const kind of aggregators) {
            const option = make('option', '', kind);
            option.value = kind;
            option.selected = kind === entry.aggregate;
            how.append(option);
          }
          how.addEventListener('change', () => {
            entry.aggregate = how.value;
            apply();
          });
          item.append(how);
        }
        list.append(item);
      }
    };
    draw();
    container.append(list);
    return () => list.remove();
  }

  function columnsPanel(container: HTMLElement): () => void {
    const text = words();
    const options = side()?.columnsPanel ?? {};
    let query = '';
    const list = make('ul', 'wg-side-list');
    const groups = make('div', 'wg-side-groups');
    const all = check(text.selectAllColumns, true, (on) => {
      // The last visible column stays, so the grid is never empty.
      const first = columns()[0]?.id;
      setHidden((column) => (on ? false : column.id !== first));
    });
    const move = (id: string, by: number) => {
      const own = element.columns;
      const api = element.api;
      if (!own || !api) return;
      const order = own.map((column) => column.id);
      const at = order.indexOf(id);
      const to = at + by;
      if (at < 0 || to < 0 || to >= order.length) return;
      const next = own.map((column) => ({
        ...column,
        hidden: !!api.getColumns().find((c) => c.id === column.id)?.hidden,
      }));
      next.splice(to, 0, ...next.splice(at, 1));
      const sort = api.getSortModel();
      element.columns = next;
      element.api?.setSort(sort);
    };
    const draw = () => {
      const focused = (
        element.ownerDocument.activeElement as HTMLElement | null
      )?.dataset?.['key'];
      const shown = columns();
      const visible = shown.filter((column) => !column.hidden);
      all.box.checked = visible.length === shown.length;
      all.box.indeterminate = visible.length > 1 && !all.box.checked;
      const kit = element.groupingApi;
      const grouped = kit?.getGroupBy() ?? [];
      list.replaceChildren(
        ...shown
          .filter((column) =>
            headerOf(column).toLowerCase().includes(query.toLowerCase()),
          )
          .map((column, index, matches) => {
            const item = make('li');
            const { wrap, box } = check(
              headerOf(column),
              !column.hidden,
              (on) => setHidden((c) => (c.id === column.id ? !on : !!c.hidden)),
            );
            box.dataset['key'] = `show:${column.id}`;
            box.disabled = !column.hidden && visible.length === 1;
            item.append(wrap);
            const action = (key: string, label: string, run: () => void) => {
              const button = make('button', 'wg-btn wg-side-icon', label);
              button.type = 'button';
              button.dataset['key'] = `${key}:${column.id}`;
              button.setAttribute(
                'aria-label',
                `${key === 'up' ? text.moveUp : key === 'down' ? text.moveDown : text.groupBy}: ${headerOf(column)}`,
              );
              button.addEventListener('click', run);
              item.append(button);
              return button;
            };
            if (element.columns && !query) {
              action('up', '↑', () => move(column.id, -1)).disabled =
                index === 0;
              action('down', '↓', () => move(column.id, 1)).disabled =
                index === matches.length - 1;
            }
            const groupable =
              (column as { groupable?: boolean }).groupable !== false;
            if (kit && groupable && !options.suppressRowGroups) {
              const on = grouped.includes(column.id);
              action('group', '≡', () =>
                kit.setGroupBy(
                  on
                    ? grouped.filter((id) => id !== column.id)
                    : [...grouped, column.id],
                ),
              ).setAttribute('aria-pressed', String(on));
            }
            return item;
          }),
      );
      groups.hidden = !kit || !!options.suppressRowGroups;
      if (kit && !options.suppressRowGroups) {
        const chips = grouped.map((id, index) => {
          const header = headerOf(
            shown.find((column) => column.id === id) ?? { id },
          );
          const chip = make('button', 'wg-btn wg-side-chip', `${header} ×`);
          chip.type = 'button';
          chip.dataset['key'] = `chip:${id}`;
          chip.setAttribute('aria-label', text.removeGroup(header));
          chip.addEventListener('click', () =>
            kit.setGroupBy(grouped.filter((_, at) => at !== index)),
          );
          return chip;
        });
        groups.replaceChildren(
          make('p', '', text.rowGroups),
          ...(chips.length ? chips : [make('span', '', text.rowGroupsEmpty)]),
        );
      }
      if (focused)
        container
          .querySelector<HTMLElement>(`[data-key="${CSS.escape(focused)}"]`)
          ?.focus();
    };
    if (!options.suppressSearch) {
      const search = make('input');
      search.type = 'search';
      search.placeholder = text.searchColumns;
      search.setAttribute('aria-label', text.searchColumns);
      search.addEventListener('input', () => {
        query = search.value;
        draw();
      });
      container.append(search);
    }
    if (!options.suppressSelectAll) container.append(all.wrap);
    container.append(list, groups);
    draw();
    const off = element.api?.subscribe((state) => state.version, draw);
    element.addEventListener('war-group-change', draw);
    return () => {
      off?.();
      element.removeEventListener('war-group-change', draw);
    };
  }

  function filtersPanel(container: HTMLElement): () => void {
    const text = words();
    const options = side()?.filtersPanel ?? {};
    let query = '';
    let activeOnly = !!options.showActiveOnly;
    const list = make('div', 'wg-side-list');
    const boxes = new Map<string, HTMLInputElement>();
    const sections = new Map<string, HTMLDetailsElement>();
    const clear = make('button', 'wg-btn', text.clearFilters);
    clear.type = 'button';
    clear.addEventListener('click', () => (element.filterModel = {}));
    const sync = () => {
      const model = element.filterModel;
      clear.disabled = Object.keys(model).length === 0;
      for (const [id, section] of sections) {
        const active = !!model[id];
        const box = boxes.get(id)!;
        if (element.ownerDocument.activeElement !== box)
          box.value = model[id] ?? '';
        section.classList.toggle('is-active', active);
        section
          .querySelector('summary span')
          ?.replaceChildren(active ? ` (${text.filterActive})` : '');
        const header = section.dataset['header'] ?? '';
        section.hidden =
          (activeOnly && !active) ||
          !header.toLowerCase().includes(query.toLowerCase());
      }
    };
    for (const column of columns()) {
      const section = make('details');
      section.dataset['header'] = headerOf(column);
      const summary = make('summary', '', headerOf(column));
      summary.append(make('span'));
      const box = make('input');
      box.type = 'search';
      box.placeholder = text.filterColumn(headerOf(column));
      box.setAttribute('aria-label', text.filterColumn(headerOf(column)));
      box.addEventListener('input', () => {
        element.filterModel = {
          ...element.filterModel,
          [column.id]: box.value,
        };
      });
      section.append(summary, box);
      section.open =
        options.expandActive !== false && !!element.filterModel[column.id];
      boxes.set(column.id, box);
      sections.set(column.id, section);
      list.append(section);
    }
    if (!options.suppressSearch) {
      const search = make('input');
      search.type = 'search';
      search.placeholder = text.searchColumns;
      search.setAttribute('aria-label', text.searchColumns);
      search.addEventListener('input', () => {
        query = search.value;
        sync();
      });
      container.append(search);
    }
    const only = check(text.filtersActiveOnly, activeOnly, (on) => {
      activeOnly = on;
      sync();
    });
    container.append(clear, only.wrap, list);
    sync();
    element.addEventListener('war-filter-change', sync);
    return () => element.removeEventListener('war-filter-change', sync);
  }

  const mountSide = (frame: HTMLElement, grid: HTMLElement): (() => void) => {
    const options = side();
    if (!options) return () => undefined;
    const text = words();
    const panels = panelsOf();
    const start = options.position === 'start';
    const host = make('aside', `wg-side wg-side-${start ? 'start' : 'end'}`);
    host.setAttribute('aria-label', text.sideBarLabel);
    const tabs = make('div', 'wg-side-tabs');
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-orientation', 'vertical');
    tabs.hidden = !!options.hiddenByDefault;
    const body = make('div', 'wg-side-panel');
    body.setAttribute('role', 'tabpanel');
    body.tabIndex = -1;
    const handle = make('div', 'wg-side-resize');
    handle.setAttribute('role', 'separator');
    handle.setAttribute('aria-orientation', 'vertical');
    handle.setAttribute('aria-label', text.resizePanel);
    handle.tabIndex = 0;
    const uid = `wg-side-${++serial}`;
    body.id = `${uid}-panel`;
    let cleanup: void | (() => void);
    let shown: WarGridToolPanel | undefined;
    const buttons = panels.map((panel) => {
      const tab = make('button', 'wg-side-tab');
      tab.type = 'button';
      tab.id = `${uid}-tab-${panel.id}`;
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', body.id);
      tab.dataset['panel'] = panel.id;
      tab.textContent = panel.icon
        ? `${panel.icon} ${panel.label}`
        : panel.label;
      tab.addEventListener('click', () =>
        opened === panel.id ? closePanel() : openPanel(panel.id, false),
      );
      tabs.append(tab);
      return tab;
    });
    tabs.addEventListener('keydown', (event) => {
      const at = buttons.indexOf(event.target as HTMLButtonElement);
      const step =
        event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
      if (at < 0 || !step) return;
      event.preventDefault();
      buttons[(at + step + buttons.length) % buttons.length]?.focus();
    });
    const size = () => {
      const now = clamp(width ?? options.width ?? 260);
      body.style.inlineSize = `${now}px`;
      handle.setAttribute('aria-valuenow', String(now));
      handle.setAttribute('aria-valuemin', String(limits().min));
      handle.setAttribute('aria-valuemax', String(limits().max));
    };
    const resize = (next: number) => {
      const before = clamp(width ?? options.width ?? 260);
      width = clamp(next);
      if (width === before) return;
      size();
      emit('war-tool-panel-resize', { width });
      changed();
    };
    const render = (panel: WarGridToolPanel) => {
      if (typeof cleanup === 'function') cleanup();
      body.replaceChildren();
      cleanup = panel.render(body, element);
    };
    drawSide = (focus = false) => {
      const panel = panels.find((item) => item.id === opened);
      for (const tab of buttons) {
        const on = tab.dataset['panel'] === panel?.id;
        tab.setAttribute('aria-selected', String(on));
        tab.setAttribute('aria-expanded', String(on));
        tab.tabIndex = on || (!panel && tab === buttons[0]) ? 0 : -1;
      }
      body.hidden = !panel;
      handle.hidden = !panel || options.resizable === false;
      host.hidden = !panel && tabs.hidden;
      if (panel !== shown) {
        shown?.onClose?.();
        if (typeof cleanup === 'function') cleanup();
        cleanup = undefined;
        body.replaceChildren();
        shown = panel;
        if (panel) {
          body.setAttribute('aria-labelledby', `${uid}-tab-${panel.id}`);
          render(panel);
          panel.onOpen?.();
        }
      }
      size();
      if (focus && panel)
        (
          body.querySelector<HTMLElement>(
            'input, button, select, [tabindex]',
          ) ?? body
        ).focus();
    };
    refreshPanel = (id) => {
      if (shown?.id === id) render(shown);
    };
    handle.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      handle.setPointerCapture?.(event.pointerId);
      const from = event.clientX;
      const base = clamp(width ?? options.width ?? 260);
      const rtl = getComputedStyle(host).direction === 'rtl';
      // Dragging towards the grid widens the panel.
      const sign = (start ? 1 : -1) * (rtl ? -1 : 1);
      const onMove = (move: PointerEvent) =>
        resize(base + (move.clientX - from) * sign);
      const stop = () => {
        handle.removeEventListener('pointermove', onMove);
        handle.removeEventListener('pointerup', stop);
        handle.removeEventListener('pointercancel', stop);
      };
      handle.addEventListener('pointermove', onMove);
      handle.addEventListener('pointerup', stop);
      handle.addEventListener('pointercancel', stop);
    });
    handle.addEventListener('keydown', (event) => {
      const step =
        event.key === 'ArrowLeft' ? -16 : event.key === 'ArrowRight' ? 16 : 0;
      if (!step) return;
      event.preventDefault();
      const rtl = getComputedStyle(host).direction === 'rtl';
      resize(
        clamp(width ?? options.width ?? 260) +
          step * (start ? 1 : -1) * (rtl ? -1 : 1),
      );
    });
    host.append(tabs, body, handle);
    frame.classList.add('wg-has-side');
    if (start) grid.before(host);
    else grid.after(host);
    drawSide();
    return () => {
      shown?.onClose?.();
      if (typeof cleanup === 'function') cleanup();
      for (const panel of panels) panel.destroy?.();
      drawSide = undefined;
      refreshPanel = undefined;
      frame.classList.remove('wg-has-side');
      host.remove();
    };
  };

  // --- palette and shortcuts ----------------------------------------------
  const paletteOptions = (): WarGridCommandPaletteOptions | undefined => {
    const value = config().commandPalette;
    return value === true ? {} : value || undefined;
  };
  const mountPalette = (frame: HTMLElement): (() => void) => {
    const doc = element.ownerDocument;
    let close: (() => void) | undefined;
    const open = () => {
      const options = paletteOptions();
      if (!options || close) return;
      const text = words();
      const before = doc.activeElement;
      const uid = `wg-palette-${++serial}`;
      const back = make('div', 'wg-palette-backdrop');
      const box = make('div', 'wg-palette');
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-label', text.paletteLabel);
      const input = make('input');
      input.type = 'text';
      input.placeholder = text.palettePlaceholder;
      input.setAttribute('role', 'combobox');
      input.setAttribute('aria-label', text.paletteLabel);
      input.setAttribute('aria-expanded', 'true');
      input.setAttribute('aria-autocomplete', 'list');
      input.setAttribute('aria-controls', `${uid}-list`);
      const list = make('ul');
      list.id = `${uid}-list`;
      list.setAttribute('role', 'listbox');
      list.setAttribute('aria-label', text.paletteLabel);
      let results: WarGridCommand[] = [];
      let active = 0;
      const mark = () => {
        [...list.children].forEach((node, index) =>
          node.setAttribute('aria-selected', String(index === active)),
        );
        const current = list.children[active] as HTMLElement | undefined;
        if (current) {
          input.setAttribute('aria-activedescendant', current.id);
          current.scrollIntoView?.({ block: 'nearest' });
        } else input.removeAttribute('aria-activedescendant');
      };
      const draw = () => {
        const all = allCommands();
        const query = input.value.trim();
        const count = options.recentCount ?? 5;
        const first = recent.slice(0, count);
        const ranked = all
          .map((command, order) => ({
            command,
            order,
            score: query ? commandScore(query, command.label) : 0,
            recent: first.indexOf(command.id),
          }))
          .filter((item) => item.score >= 0)
          .sort(
            (a, b) =>
              a.score - b.score ||
              (a.recent < 0 ? count : a.recent) -
                (b.recent < 0 ? count : b.recent) ||
              a.order - b.order,
          );
        results = ranked
          .slice(0, options.maxResults ?? 20)
          .map((item) => item.command);
        active = 0;
        list.replaceChildren(
          ...results.map((command, index) => {
            const item = make('li');
            item.id = `${uid}-${index}`;
            item.setAttribute('role', 'option');
            item.dataset['command'] = command.id;
            if (!enabled(command)) item.setAttribute('aria-disabled', 'true');
            item.append(make('span', 'wg-palette-label', command.label));
            const meta = [
              first.includes(command.id) && !query ? text.paletteRecent : '',
              command.category ?? text.catCustom,
            ]
              .filter(Boolean)
              .join(' · ');
            item.append(make('span', 'wg-palette-meta', meta));
            if (command.shortcut)
              item.append(make('kbd', '', formatShortcut(command.shortcut)));
            item.addEventListener('click', () => run(index));
            return item;
          }),
        );
        if (!results.length) {
          const none = make('li', 'wg-palette-empty', text.paletteEmpty);
          none.setAttribute('role', 'presentation');
          list.append(none);
        }
        mark();
      };
      const shut = (refocus = true) => {
        back.remove();
        box.remove();
        close = undefined;
        if (refocus && before instanceof HTMLElement && before.isConnected)
          before.focus();
        else if (refocus) element.focus();
      };
      const run = (index: number) => {
        const command = results[index];
        if (!command || !enabled(command)) return;
        shut();
        execute(command.id, undefined, 'palette');
      };
      input.addEventListener('input', draw);
      box.addEventListener('keydown', (event) => {
        event.stopPropagation();
        if (event.key === 'Escape') {
          event.preventDefault();
          shut();
        } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          if (!results.length) return;
          active =
            (active + (event.key === 'ArrowDown' ? 1 : -1) + results.length) %
            results.length;
          mark();
        } else if (event.key === 'Enter') {
          event.preventDefault();
          run(active);
        } else if (event.key === 'Tab') event.preventDefault();
      });
      back.addEventListener('pointerdown', () => shut(false));
      box.append(input, list);
      frame.append(back, box);
      close = shut;
      draw();
      input.focus();
    };
    showPalette = open;
    return () => {
      close?.();
      showPalette = undefined;
    };
  };

  const mountKeys = (): (() => void) => {
    const doc = element.ownerDocument;
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      const target = event.target as Element | null;
      const inside = !!target && element.contains(target);
      const typing = !!target?.closest?.(
        'input, textarea, select, [contenteditable]',
      );
      const palette = paletteOptions();
      if (
        palette &&
        (inside || palette.global) &&
        matchesShortcut(palette.shortcut ?? 'Mod+K', event)
      ) {
        event.preventDefault();
        showPalette?.();
        return;
      }
      if (!inside) return;
      for (const command of custom()) {
        if (!command.shortcut || !matchesShortcut(command.shortcut, event))
          continue;
        if (typing && !command.allowInEditor) return;
        event.preventDefault();
        execute(command.id, undefined, 'shortcut');
        return;
      }
    };
    doc.addEventListener('keydown', onKey);
    return () => doc.removeEventListener('keydown', onKey);
  };

  return {
    registerCommand(command: WarGridCommand) {
      registered.set(command.id, command);
      warnDuplicates();
    },
    unregisterCommand: (id: string) => registered.delete(id),
    executeCommand: (id: string, args?: unknown) => execute(id, args),
    getCommands: allCommands,
    resolveItems,
    exportData,
    exportItems,
    /** Options every grid menu opens with. */
    menuOptions(touch = false): PopupMenuOptions {
      const menu = config().menu ?? {};
      const mode = menu.touch?.presentation ?? 'auto';
      const narrow =
        (element.ownerDocument.defaultView?.innerWidth ?? Infinity) <
        (menu.touch?.sheetBreakpoint ?? 600);
      return {
        ...(menu.typeahead !== undefined && { typeahead: menu.typeahead }),
        ...(menu.loop !== undefined && { loop: menu.loop }),
        presentation:
          mode === 'sheet' || (mode === 'auto' && narrow && touch)
            ? 'sheet'
            : mode === 'auto' && narrow
              ? 'sheet'
              : 'popover',
        backLabel: words().back,
        onFocusChange: (item) =>
          emit('war-menu-focus', { id: item.id, label: item.label }),
      };
    },
    openCommandPalette: () => showPalette?.(),
    openToolPanel: (id: string) => openPanel(id),
    closeToolPanel: closePanel,
    getOpenedToolPanel: () => (side() ? (opened ?? null) : null),
    refreshToolPanel: (id: string) => refreshPanel?.(id),
    getChromeState: getState,
    applyChromeState: applyState,
    /** Tells the workspace that the toolbar changed the density. */
    changed,
    mount(frame: HTMLElement, grid: HTMLElement): () => void {
      restore();
      warnDuplicates();
      const releases = [
        mountSide(frame, grid),
        mountPalette(frame),
        mountKeys(),
      ];
      return () => {
        for (const release of releases) release();
      };
    },
  };
}

let serial = 0;

export type Workspace = ReturnType<typeof createWorkspace>;
