import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  NgModule,
  NgZone,
  effect,
  inject,
  input,
  output,
  untracked,
} from '@angular/core';
import {
  createGridAdapter,
  type ColumnDef,
  type GridAdapter,
  type GridAdapterProps,
  type GridAdapterView,
  type GridSort,
} from '@warlockcode/warui-core';

type Row = Record<string, unknown>;

/**
 * Thin Angular binding (GRID-A01-F27). Signal inputs go to the shared adapter,
 * which diffs them into minimal core updates; this component holds no grid
 * logic. The adapter renders the grid itself, so zoneless change detection
 * needs no extra work: inputs are read in an effect and outputs re-enter the
 * zone only when zone.js is present.
 */
@Component({
  selector: 'war-grid-view-angular',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display:block' },
  template: '',
})
export class WarGridViewComponent {
  readonly rows = input.required<readonly Row[]>();
  readonly columns = input.required<readonly ColumnDef<Row>[]>();
  readonly getRowId = input<(row: Row, index: number) => string | number>();
  readonly sort = input<readonly GridSort[]>();
  readonly pageSize = input<number>();
  readonly pageIndex = input<number>();
  readonly selectionMode = input<'none' | 'single' | 'multi'>();
  readonly selection = input<readonly string[]>();
  readonly label = input<string>();
  readonly viewChange = output<GridAdapterView>();
  /** Emits the shared kernel once it exists; `adapter.getApi()` reaches the core. */
  readonly gridReady = output<GridAdapter<Row>>();

  private kernel: GridAdapter<Row> | undefined;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly zone = inject(NgZone, { optional: true });

  /** The shared kernel; `adapter.getApi()` returns the headless core. */
  get adapter(): GridAdapter<Row> {
    if (!this.kernel)
      throw new Error('WarGridViewComponent has not run change detection yet.');
    return this.kernel;
  }

  constructor() {
    effect(() => {
      const props = this.props();
      untracked(() => {
        if (this.kernel) {
          this.kernel.update(props);
          return;
        }
        const adapter = createGridAdapter(props);
        this.kernel = adapter;
        adapter.subscribe((view) => {
          if (this.zone) this.zone.run(() => this.viewChange.emit(view));
          else this.viewChange.emit(view);
        });
        void adapter.attach(this.host.nativeElement);
        this.gridReady.emit(adapter);
      });
    });
    inject(DestroyRef).onDestroy(() => this.kernel?.dispose());
  }

  private props(): GridAdapterProps<Row> {
    const values: Record<string, unknown> = {
      rows: this.rows(),
      columns: this.columns(),
      getRowId: this.getRowId(),
      sort: this.sort(),
      pageSize: this.pageSize(),
      pageIndex: this.pageIndex(),
      selectionMode: this.selectionMode(),
      selection: this.selection(),
      label: this.label(),
    };
    for (const key of Object.keys(values))
      if (values[key] === undefined) delete values[key];
    return values as unknown as GridAdapterProps<Row>;
  }
}

/** NgModule entry point for applications that do not import standalone components directly. */
@NgModule({
  imports: [WarGridViewComponent],
  exports: [WarGridViewComponent],
})
export class WarGridModule {}
