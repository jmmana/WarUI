import {
  effect,
  type ElementRef,
  type NgZone,
  type OutputEmitterRef,
  type Signal,
} from '@angular/core';
import type { WarGridElement } from '@warlockcode/warui-core';
import {
  mergeWarGridOptions,
  type WarGridOptions,
} from './war-grid-options.js';
import type { WarGridComponent } from './war-grid.js';

type Row = Record<string, unknown>;
type NativeGrid = WarGridElement<Row>;
export type GridRef = Signal<ElementRef<NativeGrid> | undefined>;

/** Runs a write against the native grid element whenever its signals change. */
export function apply(
  ref: GridRef,
  write: (element: NativeGrid) => void,
): void {
  effect(() => {
    const element = ref()?.nativeElement;
    if (element) write(element);
  });
}

/** Assigns an input to the element once it has a value. */
export function forward<T>(
  ref: GridRef,
  source: () => T | undefined,
  write: (element: NativeGrid, value: T) => void,
): void {
  apply(ref, (element) => {
    const value = source();
    if (value !== undefined) write(element, value);
  });
}

/** Re-emits a native grid event through an Angular output. */
export function listen<T extends Event>(
  ref: GridRef,
  zone: NgZone | null,
  type: string,
  target: OutputEmitterRef<T>,
): void {
  effect((onCleanup) => {
    const element = ref()?.nativeElement;
    if (!element) return;
    const listener = (event: Event) => target.emit(event as T);
    const add = () => element.addEventListener(type, listener);
    if (zone) zone.runOutsideAngular(add);
    else add();
    onCleanup(() => element.removeEventListener(type, listener));
  });
}

/** Wires the config-like inputs (row height, theme, selection mode, config, columns). */
export function wireConfigInputs(
  grid: WarGridComponent,
  ref: GridRef,
  defaults: WarGridOptions | null,
): void {
  // One effect per input, so a change re-applies only what it touches.
  apply(ref, (element) => {
    const rowHeight = grid.rowHeight();
    const theme = grid.theme();
    const selectionMode = grid.selectionMode();
    const config = grid.config();
    const merged = mergeWarGridOptions(defaults, {
      ...(rowHeight !== undefined && { rowHeight }),
      ...(theme !== undefined && { theme }),
      ...(selectionMode !== undefined && { selectionMode }),
      ...(config && { config }),
    });
    element.config = merged.config;
    element.rowHeight = merged.rowHeight;
    element.theme = merged.theme;
    if (merged.selectionMode !== undefined)
      element.selectionMode = merged.selectionMode;
  });
  forward(ref, grid.columns, (element, columns) => {
    element.columns = columns.map((column) =>
      column.headerName !== undefined && column.header === undefined
        ? { ...column, header: column.headerName }
        : column,
    );
  });
}

/** Wires the data, view and layout inputs. */
export function wireDataInputs(grid: WarGridComponent, ref: GridRef): void {
  forward(ref, grid.gridOptions, (e, value) => (e.gridOptions = value));
  forward(ref, grid.grid, (e, value) => (e.grid = value));
  forward(ref, grid.rowData, (e, value) => (e.rowData = value));
  forward(ref, grid.viewOptions, (e, value) => (e.viewOptions = value));
  forward(ref, grid.height, (e, value) => (e.height = value));
  forward(ref, grid.density, (e, value) => (e.density = value));
  forward(ref, grid.emptyRows, (e, value) => (e.emptyRows = value));
  forward(ref, grid.autoHeight, (e, value) => (e.autoHeight = value));
  forward(ref, grid.label, (e, value) => (e.label = value));
  forward(ref, grid.pageSize, (e, value) => (e.pageSize = value));
  forward(ref, grid.pageIndex, (e, value) => (e.pageIndex = value));
  forward(ref, grid.filterable, (e, value) => (e.filterable = value));
  forward(ref, grid.filterModel, (e, value) => (e.filterModel = value));
  forward(ref, grid.quickFilter, (e, value) => (e.quickFilter = value));
  forward(ref, grid.pagination, (e, value) => (e.pagination = value));
  forward(ref, grid.filters, (e, value) => (e.filters = value));
  forward(ref, grid.grouping, (e, value) => (e.grouping = value));
  forward(ref, grid.treeData, (e, value) => (e.treeData = value));
  forward(ref, grid.detail, (e, value) => (e.detail = value));
  forward(ref, grid.formulas, (e, value) => (e.formulas = value));
  forward(ref, grid.pivot, (e, value) => (e.pivot = value));
  forward(ref, grid.spreadsheet, (e, value) => (e.spreadsheet = value));
  forward(ref, grid.syncGroup, (e, value) => (e.syncGroup = value));
}

/** Wires the feature and accessibility inputs. */
export function wireFeatureInputs(grid: WarGridComponent, ref: GridRef): void {
  forward(ref, grid.syncOptions, (e, value) => (e.syncOptions = value));
  forward(ref, grid.columnGroups, (e, value) => (e.columnGroups = value));
  forward(
    ref,
    grid.columnVirtualization,
    (e, value) => (e.columnVirtualization = value),
  );
  forward(ref, grid.caption, (e, value) => (e.caption = value));
  forward(ref, grid.description, (e, value) => (e.description = value));
  forward(ref, grid.announce, (e, value) => (e.announce = value));
  forward(ref, grid.access, (e, value) => (e.access = value));
  forward(ref, grid.validation, (e, value) => (e.validation = value));
  forward(ref, grid.toolbar, (e, value) => (e.toolbar = value));
  forward(ref, grid.statusBar, (e, value) => (e.statusBar = value));
  forward(ref, grid.headerMenu, (e, value) => (e.headerMenu = value));
  forward(ref, grid.contextMenu, (e, value) => (e.contextMenu = value));
  forward(ref, grid.changes, (e, value) => (e.changes = value));
  forward(ref, grid.sideBar, (e, value) => (e.sideBar = value));
  forward(ref, grid.commands, (e, value) => (e.commands = value));
  forward(ref, grid.commandPalette, (e, value) => (e.commandPalette = value));
  forward(ref, grid.menuOptions, (e, value) => (e.menuOptions = value));
  forward(ref, grid.persistence, (e, value) => (e.persistence = value));
  forward(ref, grid.serverData, (e, value) => (e.serverData = value));
  forward(ref, grid.locale, (e, value) => (e.locale = value));
  forward(ref, grid.localeText, (e, value) => (e.localeText = value));
}

/** Wires every native grid event to its Angular output. */
export function wireOutputs(
  grid: WarGridComponent,
  ref: GridRef,
  zone: NgZone | null,
): void {
  listen(ref, zone, 'war-group-change', grid.groupChange);
  listen(ref, zone, 'war-group-expand-change', grid.groupExpandChange);
  listen(ref, zone, 'war-tree-expand-change', grid.treeExpandChange);
  listen(ref, zone, 'war-menu-focus', grid.menuFocus);
  listen(ref, zone, 'war-column-group-change', grid.columnGroupChange);
  listen(ref, zone, 'war-range-change', grid.rangeChange);
  listen(ref, zone, 'war-before-cell-edit', grid.beforeCellEdit);
  listen(ref, zone, 'war-cell-click', grid.cellClick);
  listen(ref, zone, 'war-selection-change', grid.selectionChange);
  listen(ref, zone, 'war-sort-change', grid.sortChange);
  listen(ref, zone, 'war-filter-change', grid.filterChange);
  listen(ref, zone, 'war-page-change', grid.pageChange);
  listen(ref, zone, 'war-cell-edit', grid.cellEdit);
  listen(ref, zone, 'war-active-cell-change', grid.activeCellChange);
  listen(ref, zone, 'war-validation-change', grid.validationChange);
  listen(ref, zone, 'war-changes-change', grid.changesChange);
  listen(ref, zone, 'war-save-error', grid.saveError);
  listen(ref, zone, 'war-menu-open', grid.menuOpen);
  listen(ref, zone, 'war-tool-panel-change', grid.toolPanelChange);
  listen(ref, zone, 'war-tool-panel-resize', grid.toolPanelResize);
  listen(ref, zone, 'war-command-execute', grid.commandExecute);
  listen(ref, zone, 'war-export', grid.dataExport);
  listen(ref, zone, 'war-chrome-state-change', grid.chromeStateChange);
  listen(ref, zone, 'war-server-state-change', grid.serverStateChange);
  listen(ref, zone, 'war-error', grid.gridError);
}
