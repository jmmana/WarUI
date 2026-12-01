import { defineWarGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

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

    const status = doc.createElement('output');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Host status');
    const log = doc.createElement('ol');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-label', 'Outputs log');
    const write = (text: string) => {
      const item = doc.createElement('li');
      item.textContent = text;
      log.append(item);
    };
    const host = doc.createElement('div');
    host.style.display = 'block';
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
    target.append(
      action(doc, 'Change rowData', () => {
        rows = rows === rowsA ? rowsB : rowsA;
        apply();
      }),
      action(doc, 'Toggle column input', () => {
        columns = columns ? undefined : [{ id: 'name', field: 'name' }];
        apply();
      }),
      action(doc, 'Change global options', () => {
        defaults.theme = defaults.theme === 'light' ? 'dark' : 'light';
        input = {};
        apply();
      }),
      action(doc, 'Destroy host', () => {
        if (!el) return;
        el.remove();
        el = undefined;
        status.value = 'Destroyed';
        write('destroy: grid disposed');
      }),
      status,
      host,
      log,
    );
    apply();
  },
} satisfies Example;
