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
} from './war-grid-options.js';
import { WAR_GRID_API, type GridApiLike } from './war-grid-state.js';
import {
  wireConfigInputs,
  wireDataInputs,
  wireFeatureInputs,
  wireOutputs,
} from './war-grid-wiring.js';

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
    const ref = this.gridRef;
    wireConfigInputs(this, ref, this.defaults);
    wireDataInputs(this, ref);
    wireFeatureInputs(this, ref);
    wireOutputs(this, ref, this.zone);

    inject(DestroyRef).onDestroy(() => this.gridElement?.remove());
  }

}

/** NgModule entry point for applications that do not import standalone components directly. */
@NgModule({
  imports: [WarGridComponent],
  exports: [WarGridComponent],
})
export class WarGridModule {}
