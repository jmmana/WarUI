/**
 * The workspace around `<war-grid>` (GRID-A22): commands with shortcuts and a
 * palette, the sidebar with its tool panels, exporting, and the state of all
 * of it. Everything goes through the public properties of the element.
 */
import type { ColumnDef } from './create-grid.js';
import type { WarGridElement } from './element.js';
import type { WarGridTexts } from './element-texts.js';
import type { PopupMenuItem, PopupMenuOptions } from './popup-menu.js';
import { createLazyPart } from './lazy-part.js';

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
  /** CSV and TSV: starts the file with a UTF-8 BOM so Excel reads accents. */
  readonly bom?: boolean;
  /** Return false to cancel, or other `rows` to change what is written. */
  readonly onBeforeExport?: (
    data: WarGridExportData,
  ) => boolean | void | { readonly rows: readonly (readonly unknown[])[] };
  readonly onAfterExport?: (data: WarGridExportData) => void;
}

/** The export methods of `<war-grid>`. */
export interface WarGridExportMethods {
  /**
   * Writes the rows as a file or to the clipboard; false when cancelled.
   *
   * The export code downloads on the first call, and Safari refuses a
   * clipboard write that waited for it. The toolbar menu downloads it when it
   * opens; before calling `exportData('clipboard')` from your own button,
   * preload it once, writing nothing:
   * `grid.exportData('clipboard', { loadRows: async () => [], onBeforeExport: () => false })`
   */
  exportData(
    format: WarGridExportFormat,
    options?: WarGridExportOptions,
  ): Promise<boolean>;
  /** Downloads the rows as CSV; false when cancelled. */
  exportCsv(options?: WarGridExportOptions): Promise<boolean>;
  /** Downloads the rows as an Excel workbook; false when cancelled. */
  exportXlsx(options?: WarGridExportOptions): Promise<boolean>;
}

/** Adds the export methods to the element; the writers load on first use. */
export function applyExportMethods(prototype: object): void {
  type Host = { readonly space: Pick<Workspace, 'exportData'> };
  const methods: Record<string, unknown> = {
    exportData(
      this: Host,
      format: WarGridExportFormat,
      options?: WarGridExportOptions,
    ) {
      return this.space.exportData(format, options);
    },
    exportCsv(this: Host, options?: WarGridExportOptions) {
      return this.space.exportData('csv', options);
    },
    exportXlsx(this: Host, options?: WarGridExportOptions) {
      return this.space.exportData('xlsx', options);
    },
  };
  Object.assign(prototype, methods);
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

let exporter: typeof import('./element-export.js') | undefined;
/** The command palette and the tool panels, downloaded when first opened. */
export const palettePart = createLazyPart(() => import('./workspace-palette.js'));
export const panelsPart = createLazyPart(() => import('./workspace-panels.js'));

/** Downloads the export code the first time it is needed. */
const loadExporter = async () =>
  (exporter ??= await import('./element-export.js'));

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
          ? { id: 'columns', label: text.panelColumns, render: panelRender('columnsPanel') }
          : panel === 'filters'
            ? { id: 'filters', label: text.panelFilters, render: panelRender('filtersPanel') }
            : panel === 'pivot'
              ? { id: 'pivot', label: text.panelPivot, render: panelRender('pivotPanel') }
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
    // Once loaded it is called at once: the clipboard needs the user gesture.
    const code = exporter ?? (await loadExporter());
    // The grid may be gone or rebuilt while the code was downloading.
    if (element.api !== api) return false;
    return code.createGridExport({ element, api, emit }, format, {
      ...config().exporting,
      ...overrides,
    });
  };
  const formats = () => config().exporting?.formats ?? allFormats;
  const formatLabel = (format: WarGridExportFormat) =>
    format === 'clipboard' ? words().exportCopy : format.toUpperCase();

  /** Items of the export menu: formats, then the scope as radio-like checks. */
  const exportItems = (redraw: () => void): PopupMenuItem[] => {
    void loadExporter().catch(() => undefined);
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

  const panelContext = () => ({ element, words, make, check, columns, headerOf, setHidden, side });
  const paletteContext = (options: WarGridCommandPaletteOptions, closed: () => void) => ({
    ...{ element, words, make, options, closed, recent },
    uid: `wg-palette-${++serial}`,
    ...{ allCommands, commandScore, formatShortcut, enabled, execute },
  });
  const report = (error: unknown) =>
    emit('war-error', { message: error instanceof Error ? error.message : String(error) });
  /** Renders a built-in panel, now or when its code arrives. */
  const panelRender = (name: 'columnsPanel' | 'filtersPanel' | 'pivotPanel') => (container: HTMLElement) => {
    let cleanup: (() => void) | undefined;
    let closed = false;
    panelsPart.use(
      (part) => {
        cleanup = part[name](panelContext(), container);
        // Focus asked for the panel while it was empty moves to its first control.
        if (element.ownerDocument.activeElement === container)
          container.querySelector<HTMLElement>('input, button, select, [tabindex]')?.focus();
      },
      () => !closed,
      report,
    );
    return () => {
      closed = true;
      cleanup?.();
    };
  };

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
    let close: ((refocus?: boolean) => void) | undefined;
    let asked = false;
    let gone = false;
    const open = () => {
      const options = paletteOptions();
      if (!options || close || asked) return;
      asked = true;
      palettePart.use(
        (part) => {
          asked = false;
          close = part.open(paletteContext(options, () => (close = undefined)), frame);
        },
        () => !gone,
        (error) => {
          asked = false;
          report(error);
        },
      );
    };
    showPalette = open;
    return () => {
      gone = true;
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
