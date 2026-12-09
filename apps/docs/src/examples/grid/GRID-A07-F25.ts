import type { Example } from '../../lib/examples.js';
import { createCellSpans } from '@warlockcode/warui-core';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createCellSpans,
  createGrid,
  defineWarGrid,
  type ColumnDef,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

function createPeople(count = 500, firstId = 0) {
  const names = [
    'Ada Abbott',
    'Bruno Castillo',
    'Carmen Moreno',
    'Diego Pinto',
    'Elena Tanaka',
    'Farid Okafor',
  ];
  const companies = [
    'Acme Labs',
    'Brightwave',
    'Cobalt Systems',
    'Dunmore',
    'Evergreen Co',
  ];
  return Array.from({ length: count }, (_, i) => i + firstId).map((id) => ({
    id,
    name: names[id % names.length]!,
    age: 20 + ((id * 7) % 41),
    gender: id % 2 ? 'male' : 'female',
    company: companies[(id * 3) % companies.length]!,
    registered: \`20\${10 + (id % 16)}-0\${1 + (id % 9)}-1\${id % 10}\`,
    email: \`person\${id}@example.com\`,
    phone: \`+1 555 \${String(1000 + id)}\`,
    address: \`\${100 + id} Harbor Street\`,
    balance: ((id * 7919) % 400000) / 100,
    active: id % 3 !== 0,
  }));
}
const peopleColumns: ColumnDef<any>[] = [
  'id',
  'name',
  'age',
  'gender',
  'company',
  'registered',
  'email',
  'phone',
  'address',
  'balance',
  'active',
].map((id) => ({
  id,
  field: id,
  header: id[0]!.toUpperCase() + id.slice(1),
  width: id === 'address' || id === 'email' ? 240 : 130,
}));
const createPeopleGrid = (count = 500, options: Record<string, unknown> = {}) =>
  createGrid<any>({
    getRowId: (row) => String(row.id),
    defaultColDef: { sortable: true },
    rows: createPeople(count),
    columns: peopleColumns,
    ...options,
  });
const rows = Array.from({ length: 90 }, (_, i) => ({
  id: i,
  order: 1000 + Math.floor(i / 3),
  customer: ['Northwind', 'Contoso', 'Fabrikam'][Math.floor(i / 6) % 3]!,
  item: \`Line \${i + 1}\`,
}));
const grid = createPeopleGrid(0, {
  rows: rows as never,
  columns: [
    {
      id: 'order',
      field: 'order' as never,
      header: 'Order #',
      width: 130,
      sortable: true,
    },
    {
      id: 'customer',
      field: 'customer' as never,
      header: 'Customer',
      width: 180,
      sortable: true,
    },
    {
      id: 'item',
      field: 'item' as never,
      header: 'Item',
      width: 180,
      sortable: true,
    },
  ],
});
const spans = createCellSpans<(typeof rows)[number]>({
  getColumns: () => merged,
  getRows: () => grid.getVisibleRows() as never,
});
const merged = [
  { id: 'order', mergeIdentical: true },
  { id: 'customer', mergeIdentical: true },
  { id: 'item' },
];
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.grid = grid;
warGrid.label = 'Order lines';
warGrid.selectionMode = 'multiple';
warGrid.viewOptions = {
  cellSpan: (row, col) => spans.get(row, col),
};
target.append(warGrid);
`;

export default {
  featureId: 'GRID-A07-F25',
  title: 'Row spanning and merging of identical values',
  description:
    '`rowSpan` lets a cell span multiple rows. An automatic `mergeIdentical` mode merges consecutive equal values within a column. The feature behaves correctly with sorting, filtering and row virtualization, and keeps the merged value visible when it is partially scrolled out.',
  expectedBehavior:
    'Equal consecutive Order and Customer values merge into one tall cell. Sorting recomputes the merges.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'rowSpan',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'mergeIdentical',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'mergeComparator',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'RowSpanParams',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = Array.from({ length: 90 }, (_, i) => ({
      id: i,
      order: 1000 + Math.floor(i / 3),
      customer: ['Northwind', 'Contoso', 'Fabrikam'][Math.floor(i / 6) % 3]!,
      item: `Line ${i + 1}`,
    }));
    const grid = createPeopleGrid(0, {
      rows: rows as never,
      columns: [
        {
          id: 'order',
          field: 'order' as never,
          header: 'Order #',
          width: 130,
          sortable: true,
        },
        {
          id: 'customer',
          field: 'customer' as never,
          header: 'Customer',
          width: 180,
          sortable: true,
        },
        {
          id: 'item',
          field: 'item' as never,
          header: 'Item',
          width: 180,
          sortable: true,
        },
      ],
    });
    const spans = createCellSpans<(typeof rows)[number]>({
      getColumns: () => merged,
      getRows: () => grid.getVisibleRows() as never,
    });
    const merged = [
      { id: 'order', mergeIdentical: true },
      { id: 'customer', mergeIdentical: true },
      { id: 'item' },
    ];
    mountGridDemo(target, {
      grid,
      label: 'Order lines',
      cellSpan: (row, col) => spans.get(row, col),
    });
  },
} satisfies Example;
