import {
  ChangeDetectionStrategy,
  CUSTOM_ELEMENTS_SCHEMA,
  Component,
  DestroyRef,
  ElementRef,
  NgModule,
  NgZone,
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
  WAR_GRID_OPTIONS,
  type WarGridCellClickDetail,
  type WarGridColumn,
  type WarGridOptions,
  type WarGridSelectionChangeDetail,
  mergeWarGridOptions,
} from './war-grid-options.js';
import { WAR_GRID_API, type GridApiLike } from './war-grid-state.js';
import { apply, forward, listen, withHeader } from './war-grid-wiring.js';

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
    this.wireConfigInputs();
    this.wireDataInputs();
    this.wireFeatureInputs();
    this.wireOutputs();
    inject(DestroyRef).onDestroy(() => this.gridElement?.remove());
  }

  /** Forwards one input to the native element. */
  private pass = <T>(
    source: () => T | undefined,
    write: (element: NativeGrid, value: T) => void,
  ) => forward(this.gridRef, source, write);

  /** Re-emits one native event through an output. */
  private relay = <T extends Event>(type: string, to: OutputEmitterRef<T>) =>
    listen(this.gridRef, this.zone, type, to);

  /** Wires the config-like inputs (row height, theme, selection mode, config, columns). */
  private wireConfigInputs(): void {
    // One effect per input, so a change re-applies only what it touches.
    apply(this.gridRef, (element) => {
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
    this.pass(this.columns, (element, columns) => {
      element.columns = columns.map(withHeader);
    });
  }

  /** Wires the data, view and layout inputs. */
  private wireDataInputs(): void {
    this.pass(this.gridOptions, (e, value) => (e.gridOptions = value));
    this.pass(this.grid, (e, value) => (e.grid = value));
    this.pass(this.rowData, (e, value) => (e.rowData = value));
    this.pass(this.viewOptions, (e, value) => (e.viewOptions = value));
    this.pass(this.height, (e, value) => (e.height = value));
    this.pass(this.density, (e, value) => (e.density = value));
    this.pass(this.emptyRows, (e, value) => (e.emptyRows = value));
    this.pass(this.autoHeight, (e, value) => (e.autoHeight = value));
    this.pass(this.label, (e, value) => (e.label = value));
    this.pass(this.pageSize, (e, value) => (e.pageSize = value));
    this.pass(this.pageIndex, (e, value) => (e.pageIndex = value));
    this.pass(this.filterable, (e, value) => (e.filterable = value));
    this.pass(this.filterModel, (e, value) => (e.filterModel = value));
    this.pass(this.quickFilter, (e, value) => (e.quickFilter = value));
    this.pass(this.pagination, (e, value) => (e.pagination = value));
    this.pass(this.filters, (e, value) => (e.filters = value));
    this.pass(this.grouping, (e, value) => (e.grouping = value));
    this.pass(this.treeData, (e, value) => (e.treeData = value));
    this.pass(this.detail, (e, value) => (e.detail = value));
    this.pass(this.formulas, (e, value) => (e.formulas = value));
    this.pass(this.pivot, (e, value) => (e.pivot = value));
    this.pass(this.spreadsheet, (e, value) => (e.spreadsheet = value));
    this.pass(this.syncGroup, (e, value) => (e.syncGroup = value));
  }

  /** Wires the feature and accessibility inputs. */
  private wireFeatureInputs(): void {
    this.pass(this.syncOptions, (e, value) => (e.syncOptions = value));
    this.pass(this.columnGroups, (e, value) => (e.columnGroups = value));
    this.pass(
      this.columnVirtualization,
      (e, value) => (e.columnVirtualization = value),
    );
    this.pass(this.caption, (e, value) => (e.caption = value));
    this.pass(this.description, (e, value) => (e.description = value));
    this.pass(this.announce, (e, value) => (e.announce = value));
    this.pass(this.access, (e, value) => (e.access = value));
    this.pass(this.validation, (e, value) => (e.validation = value));
    this.pass(this.toolbar, (e, value) => (e.toolbar = value));
    this.pass(this.statusBar, (e, value) => (e.statusBar = value));
    this.pass(this.headerMenu, (e, value) => (e.headerMenu = value));
    this.pass(this.contextMenu, (e, value) => (e.contextMenu = value));
    this.pass(this.changes, (e, value) => (e.changes = value));
    this.pass(this.sideBar, (e, value) => (e.sideBar = value));
    this.pass(this.commands, (e, value) => (e.commands = value));
    this.pass(this.commandPalette, (e, value) => (e.commandPalette = value));
    this.pass(this.menuOptions, (e, value) => (e.menuOptions = value));
    this.pass(this.persistence, (e, value) => (e.persistence = value));
    this.pass(this.serverData, (e, value) => (e.serverData = value));
    this.pass(this.locale, (e, value) => (e.locale = value));
    this.pass(this.localeText, (e, value) => (e.localeText = value));
  }

  /** Wires every native grid event to its Angular output. */
  private wireOutputs(): void {
    this.relay('war-group-change', this.groupChange);
    this.relay('war-group-expand-change', this.groupExpandChange);
    this.relay('war-tree-expand-change', this.treeExpandChange);
    this.relay('war-menu-focus', this.menuFocus);
    this.relay('war-column-group-change', this.columnGroupChange);
    this.relay('war-range-change', this.rangeChange);
    this.relay('war-before-cell-edit', this.beforeCellEdit);
    this.relay('war-cell-click', this.cellClick);
    this.relay('war-selection-change', this.selectionChange);
    this.relay('war-sort-change', this.sortChange);
    this.relay('war-filter-change', this.filterChange);
    this.relay('war-page-change', this.pageChange);
    this.relay('war-cell-edit', this.cellEdit);
    this.relay('war-active-cell-change', this.activeCellChange);
    this.relay('war-validation-change', this.validationChange);
    this.relay('war-changes-change', this.changesChange);
    this.relay('war-save-error', this.saveError);
    this.relay('war-menu-open', this.menuOpen);
    this.relay('war-tool-panel-change', this.toolPanelChange);
    this.relay('war-tool-panel-resize', this.toolPanelResize);
    this.relay('war-command-execute', this.commandExecute);
    this.relay('war-export', this.dataExport);
    this.relay('war-chrome-state-change', this.chromeStateChange);
    this.relay('war-server-state-change', this.serverStateChange);
    this.relay('war-error', this.gridError);
  }
}

/** NgModule entry point for applications that do not import standalone components directly. */
@NgModule({
  imports: [WarGridComponent],
  exports: [WarGridComponent],
})
export class WarGridModule {}
