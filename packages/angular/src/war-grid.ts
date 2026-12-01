import {
  CUSTOM_ELEMENTS_SCHEMA,
  Component,
  DestroyRef,
  ElementRef,
  effect,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import {
  mergeWarGridOptions,
  WAR_GRID_OPTIONS,
  type WarGridCellClickDetail,
  type WarGridColumn,
  type WarGridOptions,
  type WarGridSelectionChangeDetail,
} from './war-grid-options.js';
import { WAR_GRID_API, type GridApiLike } from './war-grid-state.js';

type NativeGrid = HTMLElement & {
  rowData?: readonly Record<string, unknown>[];
  config?: Record<string, unknown>;
  rowHeight?: number;
  theme?: string;
  selectionMode?: string;
  api?: { dispose?: () => void };
};

/**
 * Standalone wrapper for `<war-grid>`. Call `defineWarGrid()` from
 * `@warlockcode/warui-core` once before the component renders.
 *
 * Provides `WAR_GRID_API` so descendant components can call `injectWarGrid()`
 * to access the headless `GridApi`.
 */
@Component({
  selector: 'war-grid-angular',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  host: { style: 'display:block' },
  providers: [{ provide: WAR_GRID_API, useExisting: WarGridComponent }],
  template: `
    <war-grid
      #grid
      (war-cell-click)="handleCellClick($event)"
      (war-selection-change)="handleSelectionChange($event)"
    ></war-grid>
  `,
})
export class WarGridComponent {
  readonly rowData = input<readonly Record<string, unknown>[]>();
  readonly columns = input<readonly WarGridColumn[]>();
  readonly config = input<Record<string, unknown>>();
  readonly rowHeight = input<number>();
  readonly theme = input<string>();
  readonly selectionMode = input<'none' | 'single' | 'multiple'>();
  readonly cellClick = output<CustomEvent<WarGridCellClickDetail>>();
  readonly selectionChange =
    output<CustomEvent<WarGridSelectionChangeDetail>>();

  private readonly grid = viewChild<ElementRef<NativeGrid>>('grid');
  private readonly defaults = inject<WarGridOptions | null>(WAR_GRID_OPTIONS, {
    optional: true,
  });

  /** The underlying native grid element, if rendered. */
  get gridElement(): NativeGrid | undefined {
    return this.grid()?.nativeElement;
  }

  /** Implements the WAR_GRID_API token — exposes the headless grid API. */
  get gridApi(): GridApiLike<Record<string, unknown>> | undefined {
    return this.grid()?.nativeElement.api as
      | GridApiLike<Record<string, unknown>>
      | undefined;
  }

  constructor() {
    effect(() => {
      const element = this.grid()?.nativeElement;
      if (!element) return;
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
      const columns = this.columns();
      const full = {
        ...merged.config,
        ...(columns && { columns }),
      };
      element.config = Object.keys(full).length ? full : undefined;
      element.rowData = this.rowData();
      element.rowHeight = merged.rowHeight;
      element.theme = merged.theme;
      if (merged.selectionMode !== undefined)
        element.selectionMode = merged.selectionMode;
    });
    inject(DestroyRef).onDestroy(() => {
      const element = this.grid()?.nativeElement;
      element?.api?.dispose?.();
      element?.remove();
    });
  }

  protected handleCellClick(event: Event): void {
    this.cellClick.emit(event as CustomEvent<WarGridCellClickDetail>);
  }

  protected handleSelectionChange(event: Event): void {
    this.selectionChange.emit(
      event as CustomEvent<WarGridSelectionChangeDetail>,
    );
  }
}
