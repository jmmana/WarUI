import {
  ChangeDetectionStrategy,
  CUSTOM_ELEMENTS_SCHEMA,
  Component,
  DestroyRef,
  ElementRef,
  NgModule,
  NgZone,
  effect,
  inject,
  input,
  output,
  viewChild,
  type OutputEmitterRef,
} from '@angular/core';
import { defineWarGrid } from '@warlockcode/warui-core';
import type {
  GridApi,
  WarGridActiveCellChangeDetail,
  WarGridCellEditDetail,
  WarGridElement,
  WarGridErrorDetail,
  WarGridFilterChangeDetail,
  WarGridFilterModel,
  WarGridGroupChangeDetail,
  WarGridGroupExpandChangeDetail,
  WarGridRangeDetail,
  WarGridTreeExpandChangeDetail,
  WarGridPageChangeDetail,
  WarGridSortChangeDetail,
} from '@warlockcode/warui-core';
import {
  mergeWarGridOptions,
  WAR_GRID_OPTIONS,
  type WarGridCellClickDetail,
  type WarGridColumn,
  type WarGridOptions,
  type WarGridSelectionChangeDetail,
} from './war-grid-options.js';
import { WAR_GRID_API, type GridApiLike } from './war-grid-state.js';

type Row = Record<string, unknown>;
type NativeGrid = WarGridElement<Row>;

/**
 * Standalone wrapper for `<war-grid>`: every element property is an input and
 * every `war-*` event an output. Creating the component registers the element.
 *
 * Provides `WAR_GRID_API` so descendant components can call `injectWarGrid()`
 * to access the headless `GridApi`.
 *
 * Compatible with zoneless applications. With zone.js the native listeners are
 * registered outside the Angular zone, so scrolling the grid adds no
 * application-wide change detection.
 */
@Component({
  selector: 'war-grid-angular',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display:block' },
  providers: [{ provide: WAR_GRID_API, useExisting: WarGridComponent }],
  template: ` <war-grid #grid></war-grid> `,
})
export class WarGridComponent {
  readonly rowData = input<readonly Row[]>();
  readonly columns = input<readonly WarGridColumn[]>();
  readonly config = input<Record<string, unknown>>();
  readonly gridOptions = input<NativeGrid['gridOptions']>();
  /** An existing headless grid to show; the component never disposes it. */
  readonly grid = input<GridApi<Row>>();
  readonly viewOptions = input<NativeGrid['viewOptions']>();
  readonly rowHeight = input<number>();
  readonly height = input<number>();
  readonly theme = input<string>();
  readonly density = input<'compact' | 'standard' | 'comfortable'>();
  readonly emptyRows = input<boolean>();
  readonly autoHeight = input<boolean>();
  readonly label = input<string>();
  readonly selectionMode = input<'none' | 'single' | 'multiple'>();
  readonly pageSize = input<number>();
  readonly pageIndex = input<number>();
  readonly filterable = input<boolean>();
  readonly filterModel = input<WarGridFilterModel>();
  readonly quickFilter = input<string>();
  readonly pagination = input<NativeGrid['pagination']>();
  readonly filters = input<NativeGrid['filters']>();
  readonly grouping = input<NativeGrid['grouping']>();
  readonly treeData = input<NativeGrid['treeData']>();
  readonly detail = input<NativeGrid['detail']>();
  readonly formulas = input<NativeGrid['formulas']>();
  readonly pivot = input<NativeGrid['pivot']>();
  readonly spreadsheet = input<NativeGrid['spreadsheet']>();
  readonly syncGroup = input<string>();
  readonly syncOptions = input<NativeGrid['syncOptions']>();
  readonly columnGroups = input<NativeGrid['columnGroups']>();
  readonly columnVirtualization = input<NativeGrid['columnVirtualization']>();
  readonly caption = input<NativeGrid['caption']>();
  readonly description = input<NativeGrid['description']>();
  readonly announce = input<NativeGrid['announce']>();
  readonly access = input<NativeGrid['access']>();
  readonly validation = input<NativeGrid['validation']>();
  readonly toolbar = input<NativeGrid['toolbar']>();
  readonly statusBar = input<NativeGrid['statusBar']>();
  readonly headerMenu = input<NativeGrid['headerMenu']>();
  readonly contextMenu = input<NativeGrid['contextMenu']>();
  readonly changes = input<NativeGrid['changes']>();
  readonly sideBar = input<NativeGrid['sideBar']>();
  readonly commands = input<NativeGrid['commands']>();
  readonly commandPalette = input<NativeGrid['commandPalette']>();
  readonly menuOptions = input<NativeGrid['menuOptions']>();
  readonly persistence = input<NativeGrid['persistence']>();
  readonly serverData = input<NativeGrid['serverData']>();
  readonly locale = input<NativeGrid['locale']>();
  readonly localeText = input<NativeGrid['localeText']>();

  readonly groupChange = output<CustomEvent<WarGridGroupChangeDetail>>();
  readonly groupExpandChange =
    output<CustomEvent<WarGridGroupExpandChangeDetail>>();
  readonly treeExpandChange =
    output<CustomEvent<WarGridTreeExpandChangeDetail>>();
  readonly menuFocus = output<CustomEvent<{ id: string; label: string }>>();
  readonly columnGroupChange =
    output<CustomEvent<{ key: string; collapsed: boolean }>>();
  readonly rangeChange = output<CustomEvent<WarGridRangeDetail | undefined>>();
  readonly beforeCellEdit = output<CustomEvent>();
  readonly cellClick = output<CustomEvent<WarGridCellClickDetail>>();
  readonly selectionChange =
    output<CustomEvent<WarGridSelectionChangeDetail>>();
  readonly sortChange = output<CustomEvent<WarGridSortChangeDetail>>();
  readonly filterChange = output<CustomEvent<WarGridFilterChangeDetail>>();
  readonly pageChange = output<CustomEvent<WarGridPageChangeDetail>>();
  readonly cellEdit = output<CustomEvent<WarGridCellEditDetail>>();
  readonly activeCellChange =
    output<CustomEvent<WarGridActiveCellChangeDetail>>();
  readonly validationChange = output<CustomEvent<{ issues: unknown[] }>>();
  readonly changesChange = output<CustomEvent<{ changes: unknown[] }>>();
  readonly saveError =
    output<CustomEvent<{ rowId: string; message: string }>>();
  readonly menuOpen = output<CustomEvent<{ source: string; kind: string }>>();
  readonly toolPanelChange = output<CustomEvent<{ panel: string | null }>>();
  readonly toolPanelResize = output<CustomEvent<{ width: number }>>();
  readonly commandExecute = output<CustomEvent<{ id: string }>>();
  readonly dataExport = output<CustomEvent<{ format: string; rows: number }>>();
  readonly chromeStateChange = output<CustomEvent<{ state: object }>>();
  readonly serverStateChange = output<CustomEvent<object>>();
  readonly gridError = output<CustomEvent<WarGridErrorDetail>>();

  private readonly gridRef = viewChild<ElementRef<NativeGrid>>('grid');
  private readonly defaults = inject<WarGridOptions | null>(WAR_GRID_OPTIONS, {
    optional: true,
  });
  // NgZone is optional so the component works in zoneless apps.
  private readonly zone = inject(NgZone, { optional: true });

  /** The underlying native grid element, if rendered. */
  get gridElement(): NativeGrid | undefined {
    return this.gridRef()?.nativeElement;
  }

  /** Implements the WAR_GRID_API token — exposes the headless grid API. */
  get gridApi(): GridApiLike<Row> | undefined {
    return this.gridElement?.api;
  }

  constructor() {
    defineWarGrid();

    // One effect per input, so a change re-applies only what it touches.
    this.apply((element) => {
      const rowHeight = this.rowHeight();
      const theme = this.theme();
      const selectionMode = this.selectionMode();
      const config = this.config();
      const merged = mergeWarGridOptions(this.defaults, {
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
    this.forward(this.columns, (element, columns) => {
      element.columns = columns.map((column) =>
        column.headerName !== undefined && column.header === undefined
          ? { ...column, header: column.headerName }
          : column,
      );
    });
    this.forward(this.gridOptions, (e, value) => (e.gridOptions = value));
    this.forward(this.grid, (e, value) => (e.grid = value));
    this.forward(this.rowData, (e, value) => (e.rowData = value));
    this.forward(this.viewOptions, (e, value) => (e.viewOptions = value));
    this.forward(this.height, (e, value) => (e.height = value));
    this.forward(this.density, (e, value) => (e.density = value));
    this.forward(this.emptyRows, (e, value) => (e.emptyRows = value));
    this.forward(this.autoHeight, (e, value) => (e.autoHeight = value));
    this.forward(this.label, (e, value) => (e.label = value));
    this.forward(this.pageSize, (e, value) => (e.pageSize = value));
    this.forward(this.pageIndex, (e, value) => (e.pageIndex = value));
    this.forward(this.filterable, (e, value) => (e.filterable = value));
    this.forward(this.filterModel, (e, value) => (e.filterModel = value));
    this.forward(this.quickFilter, (e, value) => (e.quickFilter = value));
    this.forward(this.pagination, (e, value) => (e.pagination = value));
    this.forward(this.filters, (e, value) => (e.filters = value));
    this.forward(this.grouping, (e, value) => (e.grouping = value));
    this.forward(this.treeData, (e, value) => (e.treeData = value));
    this.forward(this.detail, (e, value) => (e.detail = value));
    this.forward(this.formulas, (e, value) => (e.formulas = value));
    this.forward(this.pivot, (e, value) => (e.pivot = value));
    this.forward(this.spreadsheet, (e, value) => (e.spreadsheet = value));
    this.forward(this.syncGroup, (e, value) => (e.syncGroup = value));
    this.forward(this.syncOptions, (e, value) => (e.syncOptions = value));
    this.forward(this.columnGroups, (e, value) => (e.columnGroups = value));
    this.forward(
      this.columnVirtualization,
      (e, value) => (e.columnVirtualization = value),
    );
    this.forward(this.caption, (e, value) => (e.caption = value));
    this.forward(this.description, (e, value) => (e.description = value));
    this.forward(this.announce, (e, value) => (e.announce = value));
    this.forward(this.access, (e, value) => (e.access = value));
    this.forward(this.validation, (e, value) => (e.validation = value));
    this.forward(this.toolbar, (e, value) => (e.toolbar = value));
    this.forward(this.statusBar, (e, value) => (e.statusBar = value));
    this.forward(this.headerMenu, (e, value) => (e.headerMenu = value));
    this.forward(this.contextMenu, (e, value) => (e.contextMenu = value));
    this.forward(this.changes, (e, value) => (e.changes = value));
    this.forward(this.sideBar, (e, value) => (e.sideBar = value));
    this.forward(this.commands, (e, value) => (e.commands = value));
    this.forward(this.commandPalette, (e, value) => (e.commandPalette = value));
    this.forward(this.menuOptions, (e, value) => (e.menuOptions = value));
    this.forward(this.persistence, (e, value) => (e.persistence = value));
    this.forward(this.serverData, (e, value) => (e.serverData = value));
    this.forward(this.locale, (e, value) => (e.locale = value));
    this.forward(this.localeText, (e, value) => (e.localeText = value));

    this.listen('war-group-change', this.groupChange);
    this.listen('war-group-expand-change', this.groupExpandChange);
    this.listen('war-tree-expand-change', this.treeExpandChange);
    this.listen('war-menu-focus', this.menuFocus);
    this.listen('war-column-group-change', this.columnGroupChange);
    this.listen('war-range-change', this.rangeChange);
    this.listen('war-before-cell-edit', this.beforeCellEdit);
    this.listen('war-cell-click', this.cellClick);
    this.listen('war-selection-change', this.selectionChange);
    this.listen('war-sort-change', this.sortChange);
    this.listen('war-filter-change', this.filterChange);
    this.listen('war-page-change', this.pageChange);
    this.listen('war-cell-edit', this.cellEdit);
    this.listen('war-active-cell-change', this.activeCellChange);
    this.listen('war-validation-change', this.validationChange);
    this.listen('war-changes-change', this.changesChange);
    this.listen('war-save-error', this.saveError);
    this.listen('war-menu-open', this.menuOpen);
    this.listen('war-tool-panel-change', this.toolPanelChange);
    this.listen('war-tool-panel-resize', this.toolPanelResize);
    this.listen('war-command-execute', this.commandExecute);
    this.listen('war-export', this.dataExport);
    this.listen('war-chrome-state-change', this.chromeStateChange);
    this.listen('war-server-state-change', this.serverStateChange);
    this.listen('war-error', this.gridError);

    inject(DestroyRef).onDestroy(() => this.gridElement?.remove());
  }

  private apply(write: (element: NativeGrid) => void): void {
    effect(() => {
      const element = this.gridRef()?.nativeElement;
      if (element) write(element);
    });
  }

  /** Assigns an input to the element once it has a value. */
  private forward<T>(
    source: () => T | undefined,
    write: (element: NativeGrid, value: T) => void,
  ): void {
    this.apply((element) => {
      const value = source();
      if (value !== undefined) write(element, value);
    });
  }

  private listen<T extends Event>(
    type: string,
    target: OutputEmitterRef<T>,
  ): void {
    effect((onCleanup) => {
      const element = this.gridRef()?.nativeElement;
      if (!element) return;
      const listener = (event: Event) => target.emit(event as T);
      const add = () => element.addEventListener(type, listener);
      if (this.zone) this.zone.runOutsideAngular(add);
      else add();
      onCleanup(() => element.removeEventListener(type, listener));
    });
  }
}

/** NgModule entry point for applications that do not import standalone components directly. */
@NgModule({
  imports: [WarGridComponent],
  exports: [WarGridComponent],
})
export class WarGridModule {}
