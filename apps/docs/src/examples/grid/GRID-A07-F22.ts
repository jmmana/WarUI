import type { Example } from '../../lib/examples.js';
import { attachTooltips } from '@warlockcode/warui-core';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  attachTooltips,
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
const grid = createPeopleGrid(200);
grid.setColumnWidth('address', 120);
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.grid = grid;
warGrid.selectionMode = 'multiple';
warGrid.label = 'People';
target.append(warGrid);
attachTooltips(warGrid.view!.element, {
  selector: '[role=gridcell], [role=columnheader]',
  resolve(element) {
    const column = grid.getColumns()[Number(element.dataset.col)];
    if (element.getAttribute('role') === 'columnheader')
      return column?.id === 'balance'
        ? { content: 'Balance in US dollars, updated nightly' }
        : undefined;
    return column?.id === 'address'
      ? { content: element.textContent ?? '', overflowOnly: true }
      : undefined;
  },
});
`;

export default {
  featureId: 'GRID-A07-F22',
  title: 'Cell and header tooltips',
  description:
    "Columns can define a `tooltip` as a field, a function or a framework template. Header tooltips are configured separately. Tooltips show on hover after a delay and on keyboard focus, and can be dismissed with Escape. An 'overflow only' mode shows them only when text is truncated.",
  expectedBehavior:
    'Hover or focus a cut off Address to read it, or the Balance header for its meaning. Escape closes the tooltip.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'tooltip',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'tooltipRenderer',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'headerTooltip',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'tooltipMode',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const grid = createPeopleGrid(200);
    grid.setColumnWidth('address', 120);
    const demo = mountGridDemo(target, { grid });
    attachTooltips(demo.view.element, {
      selector: '[role=gridcell], [role=columnheader]',
      resolve(element) {
        const column = grid.getColumns()[Number(element.dataset.col)];
        if (element.getAttribute('role') === 'columnheader')
          return column?.id === 'balance'
            ? { content: 'Balance in US dollars, updated nightly' }
            : undefined;
        return column?.id === 'address'
          ? { content: element.textContent ?? '', overflowOnly: true }
          : undefined;
      },
    });
  },
} satisfies Example;
