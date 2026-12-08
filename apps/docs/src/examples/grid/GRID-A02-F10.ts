import {
  createGrid,
  defineWarGrid,
  type ColumnDef,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `import { Component, computed, signal } from '@angular/core';
import {
  createSelectionBridge,
  createWarGridState,
  WarGridComponent,
} from '@warlockcode/warui-angular';

@Component({
  standalone: true,
  imports: [WarGridComponent],
  template: \`
    <header aria-live="polite">
      Selected total: {{ total() }} — {{ state.selectedRows().length }} rows
    </header>
    <war-grid-angular
      [rowData]="rows()"
      selectionMode="multiple"
      (selectionChange)="onSelection($event)" />
  \`,
})
export class Page {
  readonly rows = signal([
    { id: 'p1', name: 'Alpha', price: 3 },
    { id: 'p2', name: 'Beta', price: 5 },
    { id: 'p3', name: 'Gamma', price: 7 },
  ]);
  // Created once the grid API is available (WarGridComponent#gridApi).
  readonly state = createWarGridState(this.gridApi);
  // computed() derives from the read-only signal.
  readonly total = computed(() =>
    this.state.selectedRows().reduce((sum, row) => sum + row.price, 0),
  );
  // Two-way: bridge.setSelection writes to the grid; grid-side
  // selection changes flow back into bridge.selection.
  readonly bridge = createSelectionBridge(this.gridApi, this.destroyRef);
  onSelection(event: CustomEvent) {
    console.log(event.detail);
  }
}`;

type El = HTMLElement & {
  rowData: Record<string, unknown>[] | undefined;
  selectionMode: string;
  config?: { getRowId: (row: Record<string, unknown>) => string };
  api?: { setSelection: (ids: readonly string[]) => void } | undefined;
};

const mirrorColumns: ColumnDef<Product>[] = [
  { id: 'name', field: 'name', header: 'Name', width: 180, sortable: true },
  { id: 'price', field: 'price', header: 'Price', width: 110, sortable: true },
];

interface Product {
  id: string;
  name: string;
  price: number;
}

const initialRows: Product[] = [
  { id: 'p1', name: 'Alpha', price: 3 },
  { id: 'p2', name: 'Beta', price: 5 },
  { id: 'p3', name: 'Gamma', price: 7 },
];

export default {
  featureId: 'GRID-A02-F10',
  title: 'Angular signals integration',
  description:
    'Feed the grid from a signal store and derive UI with computed(): a selection total in the header, read-only state signals, and a two-way selection bridge that converges without loops.',
  expectedBehavior:
    'Mutating the source signal updates the grid. Selecting rows updates the computed total immediately. Writing the selection from the parent updates the headless state and the signals. No infinite update loop.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createWarGridState',
      description: 'Creates read-only state signals from the grid API.',
      type: '(api: GridApi<TRow>) => WarGridState<TRow>',
    },
    {
      kind: 'Signal',
      name: 'WarGridState.selectedRows',
      description: 'Full row objects for the current selection, in row order.',
    },
    {
      kind: 'Signal',
      name: 'WarGridState.sortModel / visibleRowCount / focusedCell',
      description: 'Read-only signals updated after each state commit.',
    },
    {
      kind: 'Function',
      name: 'createSelectionBridge',
      description:
        'Two-way selection between a signal store and the grid, loop-safe. Works zoneless, no RxJS.',
    },
    {
      kind: 'Function',
      name: 'injectWarGrid',
      description:
        'Injects the headless grid API of the nearest WarGridComponent ancestor.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// Angular only\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const tag = defineWarGrid();
    const el = doc.createElement(tag) as El;
    el.selectionMode = 'multiple';
    // Row identity, so the parent can select rows by id through the API.
    el.config = { getRowId: (row) => String(row['id']) };

    let rows = initialRows.map((row) => ({ ...row }));
    el.rowData = rows as unknown as Record<string, unknown>[];
    const mirror = () =>
      createGrid<Product>({
        batching: 'sync',
        rows,
        columns: mirrorColumns,
        getRowId: (row) => row.id,
      });
    const demo = mountGridDemo<Product>(target, {
      grid: mirror(),
      label: 'Source rows',
      selection: 'multiple',
      editable: [],
      height: 220,
    });

    // The signal store: selected row ids (mirrors the Angular demo).
    let selectedIds: readonly string[] = [];
    // The computed(): total price of the selected rows.
    const header = demo.output('Selected total', '', 'Computed total');
    header.setAttribute('aria-live', 'polite');
    const renderHeader = () => {
      const selected = rows.filter((row) => selectedIds.includes(row.id));
      const total = selected.reduce((sum, row) => sum + row.price, 0);
      header.value = `Selected total: ${total} — ${selected.length} rows`;
    };

    const log = demo.log('Signal log');
    const write = (text: string) => log.add(text);

    // Grid → signals: the committed selection updates the store.
    el.addEventListener('war-selection-change', (event) => {
      const detail = (event as CustomEvent<{ rowIndices: number[] }>).detail;
      selectedIds = detail.rowIndices.map((index) => rows[index]!.id);
      renderHeader();
      write(`selection signal set [${selectedIds.join(', ')}]`);
    });

    demo.box('<war-grid> element').append(el);

    // Two-way bridge: parent writes go through setSelection.
    const parentWrite = (ids: readonly string[]) => {
      selectedIds = [...ids];
      el.api?.setSelection(ids);
      demo.grid.setSelection([...ids]);
      renderHeader();
      write(`bridge.setSelection [${ids.join(', ')}]`);
    };

    let mutation = 0;
    demo.button('Mutate source signal', () => {
      mutation++;
      rows = rows.map((row, i) => ({ ...row, price: row.price + 1 + i }));
      el.rowData = rows as unknown as Record<string, unknown>[];
      const previous = demo.grid;
      demo.setGrid(mirror());
      previous.dispose();
      renderHeader();
      write(`rowData signal set — mutation ${mutation}`);
    });
    demo.button('Select first two rows (parent write)', () =>
      parentWrite([rows[0]!.id, rows[1]!.id]),
    );
    demo.button('Clear selection (parent write)', () => parentWrite([]));
    renderHeader();
  },
} satisfies Example;
