import {
  ChangeDetectionStrategy,
  CUSTOM_ELEMENTS_SCHEMA,
  Component,
  DestroyRef,
  ElementRef,
  NgZone,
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
 *
 * Uses `ChangeDetectionStrategy.OnPush` so the component is only checked
 * when signal inputs change, an output emits, or `markForCheck()` is called
 * explicitly. Internal scroll, resize, and pointer handlers run on the native
 * custom element and do not trigger Angular change detection on their own.
 *
 * Compatible with zoneless applications (`provideZonelessChangeDetection`):
 * native DOM events on the `<war-grid>` element are registered outside the
 * Angular zone when zone.js is present, so scroll frames add zero
 * application-wide CD cycles. Output emissions (cellClick, selectionChange)
 * re-enter the zone/scheduler so the host view is updated exactly once per
 * event.
 */
@Component({
  selector: 'war-grid-angular',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display:block' },
  providers: [{ provide: WAR_GRID_API, useExisting: WarGridComponent }],
  template: `
    <war-grid #grid></war-grid>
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
  get gridApi(): GridApiLike<Record<string, unknown>> | undefined {
    return this.gridRef()?.nativeElement.api as
      | GridApiLike<Record<string, unknown>>
      | undefined;
  }

  constructor() {
    // Apply signal inputs to the native element inside an effect so that
    // only the inputs that actually changed are re-applied. With OnPush this
    // effect runs only when a tracked signal changes, keeping CD lean.
    effect(() => {
      const element = this.gridRef()?.nativeElement;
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

    // Register native event listeners on the <war-grid> element.
    // With zone.js present we run outside the zone so scroll/pointer events
    // on the grid do not trigger application-wide CD.
    // The output.emit() calls below re-enter the zone (Angular's output()
    // primitive handles that automatically) so the host view is updated.
    effect(() => {
      const element = this.gridRef()?.nativeElement;
      if (!element) return;

      const addListener = this.zone
        ? (type: string, fn: (e: Event) => void) =>
            this.zone!.runOutsideAngular(() =>
              element.addEventListener(type, fn),
            )
        : (type: string, fn: (e: Event) => void) =>
            element.addEventListener(type, fn);

      const onCellClick = (event: Event): void => {
        this.cellClick.emit(event as CustomEvent<WarGridCellClickDetail>);
      };
      const onSelectionChange = (event: Event): void => {
        this.selectionChange.emit(
          event as CustomEvent<WarGridSelectionChangeDetail>,
        );
      };

      addListener('war-cell-click', onCellClick);
      addListener('war-selection-change', onSelectionChange);

      return () => {
        element.removeEventListener('war-cell-click', onCellClick);
        element.removeEventListener('war-selection-change', onSelectionChange);
      };
    });

    inject(DestroyRef).onDestroy(() => {
      const element = this.gridRef()?.nativeElement;
      element?.api?.dispose?.();
      element?.remove();
    });
  }
}
