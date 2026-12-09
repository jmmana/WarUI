import type { Example } from '../../lib/examples.js';
import { createColumnSummaries } from '@warlockcode/warui-core';
import {
  createPeople,
  createPeopleGrid,
  mountGridDemo,
} from './_demo/index.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createColumnSummaries,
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
const all = createPeople(300);
const grid = createPeopleGrid(300);
const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});
let rows = all;
const summaries = createColumnSummaries<(typeof all)[number]>({
  getRows: () => rows,
  getAllRows: () => all,
  columns: [
    {
      id: 'name',
      footerRenderer: ({ rows: shown }) => \`\${shown.length} people\`,
    },
    { id: 'age', footerAggregate: 'avg', footerLabel: 'avg' },
    {
      id: 'balance',
      footerAggregate: 'sum',
      footerLabel: 'sum',
      valueFormatter: (v) => usd.format(v as number),
    },
    {
      id: 'active',
      footerRenderer: ({ rows: shown }) =>
        \`\${shown.filter((p) => !p.active).length} inactive\`,
    },
  ],
});
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.grid = grid;
warGrid.selectionMode = 'multiple';
warGrid.label = 'People';
warGrid.viewOptions = {
  pinnedBottomRows: () => [{ footer: true } as never],
  pinnedText: (_row, columnId) => summaries.text(columnId),
};
target.append(warGrid);
addInput('Company contains', { type: 'search' }, (text) => {
  rows = all.filter((p) =>
    p.company.toLowerCase().includes(text.toLowerCase()),
  );
  grid.setRows(rows);
});
`;

export default {
  featureId: 'GRID-A07-F18',
  title: 'Footer templates and column summaries',
  description:
    "Columns can declare a `footer` that renders a summary row cell. The cell is either a built-in aggregate (sum, avg, min, max, count) shown with the column's formatter, or a custom framework template. Footers update with filtering, and can be configured to aggregate visible rows or all rows.",
  expectedBehavior:
    'A footer row shows the balance sum, the average age and a custom count of inactive people. Filtering the rows updates it.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'footer',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'footerAggregate',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'footerRenderer',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'FooterRendererProps',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const all = createPeople(300);
    const grid = createPeopleGrid(300);
    const usd = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    });
    let rows = all;
    const summaries = createColumnSummaries<(typeof all)[number]>({
      getRows: () => rows,
      getAllRows: () => all,
      columns: [
        {
          id: 'name',
          footerRenderer: ({ rows: shown }) => `${shown.length} people`,
        },
        { id: 'age', footerAggregate: 'avg', footerLabel: 'avg' },
        {
          id: 'balance',
          footerAggregate: 'sum',
          footerLabel: 'sum',
          valueFormatter: (v) => usd.format(v as number),
        },
        {
          id: 'active',
          footerRenderer: ({ rows: shown }) =>
            `${shown.filter((p) => !p.active).length} inactive`,
        },
      ],
    });
    const demo = mountGridDemo(target, {
      grid,
      pinnedBottomRows: () => [{ footer: true } as never],
      pinnedText: (_row, columnId) => summaries.text(columnId),
    });
    demo.input('Company contains', { type: 'search' }, (text) => {
      rows = all.filter((p) =>
        p.company.toLowerCase().includes(text.toLowerCase()),
      );
      grid.setRows(rows);
    });
  },
} satisfies Example;
