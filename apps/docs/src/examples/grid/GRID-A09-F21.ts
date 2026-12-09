import type { Example } from '../../lib/examples.js';
import { mountSortDemo, sortSamples, sortColumns } from './_demo/sort-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createGrid,
  createSortController,
  defineWarGrid,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const rows = Array.from({ length: 120 }, (_, i) => ({
  id: i + 1,
  name: ['Zoe', 'adam', 'Noah'][i % 3]!,
  amount: (i * 7919) % 500,
}));
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
const grid = createGrid<any>({
  rows,
  columns: [
    { id: 'name', header: 'Name', field: 'name' },
    { id: 'amount', header: 'Amount', field: 'amount' },
  ],
  getRowId: (row) => row.id,
  manualSorting: true,
  defaultColDef: { sortable: true },
});
const sort = createSortController(grid, {
  onSortChanged: () => warGrid.refresh(),
});
warGrid.grid = grid;
warGrid.viewOptions = {
  getRows: () => sort.rows(),
  headerExtras: (columnId) => {
    const menu = document.createElement('select');
    menu.setAttribute('aria-label', \`\${columnId} column menu\`);
    for (const [value, text] of [
      ['', 'Menu'],
      ['asc', 'Sort ascending'],
      ['desc', 'Sort descending'],
      ['add', 'Add to sort'],
      ['clear', 'Clear sort'],
      ['all', 'Clear all sorts'],
    ]) {
      const option = menu.appendChild(document.createElement('option'));
      option.value = value!;
      option.textContent = text!;
    }
    menu.addEventListener('change', () => {
      const v = menu.value;
      if (v === 'asc' || v === 'desc') sort.setSortModel([{ columnId, direction: v }]);
      else if (v === 'add') sort.addSort(columnId, 'asc');
      else if (v) sort.clearSort(v === 'clear' ? columnId : undefined);
    });
    return menu;
  },
};
target.append(warGrid);
`;

export default {
  featureId: 'GRID-A09-F21',
  title: 'Sorting from the Header Menu',
  description:
    'A header menu offers sort ascending, sort descending, add to sort and clear sort as a discoverable alternative to modifier keys.',
  expectedBehavior: 'Every menu entry changes the sort and the headers.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'addSort',
      description: 'Appends or replaces one key.',
    },
    {
      kind: 'Method',
      name: 'clearSort',
      description: 'Removes one key or all.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let controller: ReturnType<typeof mountSortDemo>['sort'] | undefined;
    const { sort, demo } = mountSortDemo(
      target,
      sortSamples,
      sortColumns,
      {},
      {
        headerExtras: (columnId) => {
          const menu = document.createElement('select');
          menu.setAttribute('aria-label', `${columnId} column menu`);
          for (const [value, text] of [
            ['', 'Menu'],
            ['asc', 'Sort ascending'],
            ['desc', 'Sort descending'],
            ['add', 'Add to sort'],
            ['clear', 'Clear sort'],
            ['all', 'Clear all sorts'],
          ])
            menu.add(new Option(text, value));
          menu.addEventListener('change', () => {
            const v = menu.value;
            if (v === 'asc' || v === 'desc')
              controller?.setSortModel([{ columnId, direction: v }]);
            else if (v === 'add') controller?.addSort(columnId, 'asc');
            else if (v)
              controller?.clearSort(v === 'clear' ? columnId : undefined);
          });
          return menu;
        },
      },
    );
    controller = sort;
    demo.refresh();
  },
} satisfies Example;
