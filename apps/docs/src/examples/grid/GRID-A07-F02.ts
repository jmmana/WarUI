import type { Example } from '../../lib/examples.js';
import { createColumnSet } from '@warlockcode/warui-core';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createColumnSet,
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
const panel = target.appendChild(document.createElement('div'));
const addCode = (title: string, initial = '') => {
  const pre = panel.appendChild(document.createElement('pre'));
  pre.setAttribute('aria-label', title);
  pre.textContent = initial;
  return pre;
};
const toolbar = target.appendChild(document.createElement('div'));
const addButton = (
  label: string,
  run: () => void,
  _options?: { primary?: boolean; pressed?: boolean },
) => {
  const element = toolbar.appendChild(document.createElement('button'));
  element.type = 'button';
  element.textContent = label;
  element.addEventListener('click', run);
  return element;
};
const columns = createColumnSet({
  columns: [
    { id: 'name', field: 'name', header: 'Name' },
    { id: 'company', field: 'company', header: 'Company' },
    { id: 'email', field: 'email', header: 'Email', sortable: false },
    { id: 'age', field: 'age', header: 'Age', type: 'number' },
  ],
  defaultColumn: {
    minWidth: 100,
    resizable: true,
    sortable: true,
    width: 180,
  },
});
const build = () =>
  createPeopleGrid(200, { columns: columns.getColumns() as never });
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.grid = build();
warGrid.selectionMode = 'multiple';
warGrid.label = 'People';
target.append(warGrid, panel);
const out = addCode('Effective definition of Email');
const show = () =>
  (out.textContent = JSON.stringify(
    columns.getEffectiveColumnDef('email'),
    null,
    2,
  ));
addButton('Default width 220', () => {
  for (const column of warGrid.api!.getColumns())
    if (column.width !== columns.getEffectiveColumnDef(column.id)?.width)
      columns.setState(column.id, { width: column.width ?? 180 });
  columns.setDefaultColumn({
    minWidth: 100,
    resizable: true,
    sortable: true,
    width: 220,
  });
  const sort = warGrid.api!.getSortModel();
  warGrid.grid = build();
  warGrid.api!.setSort(sort);
  show();
});
show();
`;

export default {
  featureId: 'GRID-A07-F02',
  title: 'Default column definition',
  description:
    '`defaultColumn` supplies shared settings such as width, sortable, resizable and formatter, which every column inherits. Per-column values override the defaults with a documented shallow-merge order. This removes repetitive configuration in wide grids.',
  expectedBehavior:
    'Every column inherits defaultColumn (minWidth 100, resizable, sortable); Email turns sorting off. The panel shows the effective definition, and changing the defaults keeps a width you dragged.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'defaultColumn',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'columns',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'resizable',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'sortable',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const columns = createColumnSet({
      columns: [
        { id: 'name', field: 'name', header: 'Name' },
        { id: 'company', field: 'company', header: 'Company' },
        { id: 'email', field: 'email', header: 'Email', sortable: false },
        { id: 'age', field: 'age', header: 'Age', type: 'number' },
      ],
      defaultColumn: {
        minWidth: 100,
        resizable: true,
        sortable: true,
        width: 180,
      },
    });
    const build = () =>
      createPeopleGrid(200, { columns: columns.getColumns() as never });
    const demo = mountGridDemo(target, { grid: build() });
    const out = demo.code('Effective definition of Email');
    const show = () =>
      (out.textContent = JSON.stringify(
        columns.getEffectiveColumnDef('email'),
        null,
        2,
      ));
    demo.button('Default width 220', () => {
      for (const column of demo.grid.getColumns())
        if (column.width !== columns.getEffectiveColumnDef(column.id)?.width)
          columns.setState(column.id, { width: column.width ?? 180 });
      columns.setDefaultColumn({
        minWidth: 100,
        resizable: true,
        sortable: true,
        width: 220,
      });
      const sort = demo.grid.getSortModel();
      demo.setGrid(build());
      demo.grid.setSort(sort);
      show();
    });
    show();
  },
} satisfies Example;
