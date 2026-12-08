import { createServerFilter } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountFilterDemo, filterRows } from './_demo/filter-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createServerFilter,
  defineWarGrid,
  type ColumnDef,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const filterRows = Array.from({ length: 300 }, (_, i) => ({
  id: i + 1,
  product:
    [
      'Monitor',
      'Keyboard',
      'Café grinder',
      'Cable',
      'Écran',
      'Chair',
      'Desk lamp',
      '',
      null,
    ][(i * 5) % 9] ?? null,
  category: ['Office', 'Hardware', 'Kitchen'][i % 3]!,
  price: (i * 7919) % 500,
  shipped: new Date(
    Date.UTC(2024, i % 12, (i % 27) + 1, (i * 7) % 24),
  ).toISOString(),
}));
const filterColumns: ColumnDef<any>[] = [
  { id: 'id', header: 'Id', field: 'id', width: 70 },
  { id: 'product', header: 'Product', field: 'product', width: 180 },
  { id: 'category', header: 'Category', field: 'category', width: 130 },
  { id: 'price', header: 'Price', field: 'price', width: 110 },
  { id: 'shipped', header: 'Shipped (UTC)', field: 'shipped', width: 220 },
];
const panel = target.appendChild(document.createElement('div'));
const addLog = (label = 'Event log', _title?: string) => {
  const list = panel.appendChild(document.createElement('ol'));
  list.setAttribute('aria-label', label);
  return {
    element: list,
    add: (message: string) =>
      (list.appendChild(document.createElement('li')).textContent = message),
    clear: () => list.replaceChildren(),
    get size() {
      return list.children.length;
    },
  };
};
const toolbar = target.appendChild(document.createElement('div'));
const addField = (label: string, control: HTMLElement) => {
  const wrapper = toolbar.appendChild(document.createElement('label'));
  wrapper.append(label + ' ', control);
  return control;
};
const addInput = (
  label: string,
  attributes: Record<string, string>,
  onInput: (value: string, box: HTMLInputElement) => void,
) => {
  const box = document.createElement('input');
  for (const [name, value] of Object.entries(attributes))
    box.setAttribute(name, value);
  box.addEventListener('input', () => onInput(box.value, box));
  addField(label, box);
  return box;
};
let send = (_: string) => {};
let served: readonly (typeof filterRows)[number][] = filterRows;
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Products';
warGrid.rowData = filterRows;
warGrid.columns = filterColumns;
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
warGrid.filters = { onChange: () => send(warGrid.filterApi!.serialize()) };
warGrid.viewOptions = {
  getRows: () => served,
};
target.append(warGrid, panel);
const log = addLog('Requests');
const request = createServerFilter<(typeof filterRows)[number]>({
  load: (state, signal) =>
    new Promise((resolve) => {
      log.add(state);
      const query = (
        JSON.parse(state) as { quick: string }
      ).quick.toLowerCase();
      const timer = setTimeout(
        () =>
          resolve(
            filterRows.filter((r) =>
              String(r.product).toLowerCase().includes(query),
            ),
          ),
        300,
      );
      signal.addEventListener('abort', () => clearTimeout(timer));
    }),
  onRows: (rows) => {
    served = rows;
    warGrid.refresh();
  },
  onLoading: (loading) =>
    warGrid.view?.setBusy(loading ? 'dim' : 'off', 'Loading'),
});
send = (state) => void request(state);
addInput('Search server', { type: 'search' }, (text) =>
  warGrid.filterApi!.setQuick(text),
);
`;

export default {
  featureId: 'GRID-A10-F27',
  title: 'Server-side filtering mode',
  description:
    'In server mode, the grid does no local predicate evaluation. It emits the serialized filter model, quick search and query tree to a datasource, with cancellation of superseded requests. This lets very large data sets be filtered where the data lives.',
  expectedBehavior:
    'Typing sends the serialized filter; only the latest response is shown.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'createServerFilter',
      description: 'Sends the state to a server',
    },
    { kind: 'Option', name: 'stale responses are aborted.', description: '' },
    { kind: 'Method', name: 'serialize', description: 'The payload.' },
  ],
  sources: gridSources(snippet),
  render(target) {
    let send = (_: string) => {};
    let served: readonly (typeof filterRows)[number][] = filterRows;
    const { filters, demo, redraw } = mountFilterDemo(
      target,
      { onChange: () => send(warGrid.filterApi!.serialize()) },
      { getRows: () => served },
    );
    const log = demo.log('Requests');
    const request = createServerFilter<(typeof filterRows)[number]>({
      load: (state, signal) =>
        new Promise((resolve) => {
          log.add(state);
          const query = (
            JSON.parse(state) as { quick: string }
          ).quick.toLowerCase();
          const timer = setTimeout(
            () =>
              resolve(
                filterRows.filter((r) =>
                  String(r.product).toLowerCase().includes(query),
                ),
              ),
            300,
          );
          signal.addEventListener('abort', () => clearTimeout(timer));
        }),
      onRows: (rows) => {
        served = rows;
        redraw();
      },
      onLoading: (loading) =>
        demo.view.setBusy(loading ? 'dim' : 'off', 'Loading'),
    });
    send = (state) => void request(state);
    demo.input('Search server', { type: 'search' }, (text) =>
      filters.setQuick(text),
    );
  },
} satisfies Example;
