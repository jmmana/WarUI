import {
  createGrid,
  defineWarGrid,
  type ColumnDef,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `import { Component, signal } from '@angular/core';
import { WarGridComponent, provideWarGrid } from '@warlockcode/warui-angular';
import { defineWarGrid } from '@warlockcode/warui-core';

defineWarGrid();

@Component({
  standalone: true,
  imports: [WarGridComponent],
  providers: [provideWarGrid({ theme: 'light', rowHeight: 24 })],
  template: \`<war-grid-angular
    [rowData]="rows()"
    [columns]="columns()"
    selectionMode="single"
    (cellClick)="log($event.detail)"
    (selectionChange)="log($event.detail)" />\`,
})
export class Page {
  rows = signal([{ id: 1, name: 'Alpha', price: 3 }]);
  columns = signal([{ id: 'name', field: 'name' }]);
  log(detail: unknown) { console.log(detail); }
}`;

type El = HTMLElement & {
  rowData: Record<string, unknown>[] | undefined;
  config: Record<string, unknown> | undefined;
  theme: string | undefined;
  rowHeight: number | undefined;
  selectionMode: string;
};

type Item = { id: string | number; name: string; price: number };
const mirrorColumns: ColumnDef<Item>[] = [
  { id: 'name', field: 'name', header: 'Name', width: 180, sortable: true },
  { id: 'price', field: 'price', header: 'Price', width: 110, sortable: true },
];
const mirror = (rows: readonly Item[]) =>
  createGrid<Item>({
    batching: 'sync',
    rows,
    columns: mirrorColumns,
    getRowId: (row) => String(row.id),
  });

const rowsA = [
  { id: 1, name: 'Alpha', price: 3 },
  { id: 2, name: 'Beta', price: 5 },
];
const rowsB = [
  { id: 3, name: 'Gamma', price: 7 },
  { id: 4, name: 'Delta', price: 9 },
  { id: 5, name: 'Epsilon', price: 11 },
];

export default {
  featureId: 'GRID-A02-F09',
  title: 'Angular standalone component',
  description:
    'Bind rowData and columns inputs and read typed outputs, with provideWarGrid defaults merged under the inputs. The demo reproduces the component behaviour on the custom element.',
  expectedBehavior:
    'Input changes apply incrementally. Outputs log typed events. Destroying the host disposes the grid.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Component',
      name: 'WarGridComponent',
      description: 'Standalone component that wraps <war-grid>.',
    },
    {
      kind: 'Input',
      name: 'rowData, columns, config',
      description: 'Signal inputs applied incrementally to the element.',
    },
    {
      kind: 'Output',
      name: 'cellClick, selectionChange',
      description: 'Typed events from the grid.',
    },
    {
      kind: 'Function',
      name: 'provideWarGrid',
      description: 'Global defaults that merge under the component inputs.',
      type: '(options: WarGridOptions) => Provider',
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
    let el: El | undefined = doc.createElement(tag) as El;
    el.selectionMode = 'single';
    const defaults = { theme: 'light', rowHeight: 24 };
    let rows = rowsA;
    let columns: Record<string, unknown>[] | undefined = [
      { id: 'name', field: 'name' },
    ];
    let input: { theme?: string } = {};

    const demo = mountGridDemo<Item>(target, {
      grid: mirror(rows),
      label: 'Source rows',
      selection: 'single',
      editable: [],
      height: 220,
    });
    const status = demo.output('Host status', '', 'Host');
    const log = demo.log('Outputs log');
    const write = (text: string) => log.add(text);
    const host = demo.box('<war-grid> host');
    const apply = () => {
      if (!el) return;
      const theme = input.theme ?? defaults.theme;
      el.config = columns ? { columns } : undefined;
      el.rowData = rows;
      el.theme = theme;
      el.rowHeight = defaults.rowHeight;
      const count = columns?.length ?? Object.keys(rows[0] ?? {}).length;
      status.value = `Rows: ${rows.length}, columns: ${count}, theme: ${theme}`;
    };
    el.addEventListener('war-cell-click', (event) =>
      write(`cellClick ${JSON.stringify((event as CustomEvent).detail)}`),
    );
    el.addEventListener('war-selection-change', (event) =>
      write(`selectionChange ${JSON.stringify((event as CustomEvent).detail)}`),
    );
    host.append(el);
    demo.button('Change rowData', () => {
      rows = rows === rowsA ? rowsB : rowsA;
      const previous = demo.grid;
      demo.setGrid(mirror(rows));
      previous.dispose();
      apply();
    });
    demo.button('Toggle column input', () => {
      columns = columns ? undefined : [{ id: 'name', field: 'name' }];
      apply();
    });
    demo.button('Change global options', () => {
      defaults.theme = defaults.theme === 'light' ? 'dark' : 'light';
      input = {};
      apply();
    });
    demo.button('Destroy host', () => {
      if (!el) return;
      el.remove();
      el = undefined;
      status.value = 'Destroyed';
      write('destroy: grid disposed');
    });
    apply();
  },
} satisfies Example;
