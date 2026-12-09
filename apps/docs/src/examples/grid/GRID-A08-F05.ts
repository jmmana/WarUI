import type { Example } from '../../lib/examples.js';
import { mountColumnDemo, layoutColumns } from './_demo/column-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  attachColumnLayout,
  defineWarGrid,
  type ColumnDef,
  type LayoutColumn,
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
const layoutColumns = (
  overrides: Record<string, Partial<LayoutColumn>> = {},
): LayoutColumn[] =>
  peopleColumns.map((c) => ({
    id: c.id,
    header: c.header!,
    width: c.width!,
    ...overrides[c.id],
  }));
const toolbar = target.appendChild(document.createElement('div'));
const addField = (label: string, control: HTMLElement) => {
  const wrapper = toolbar.appendChild(document.createElement('label'));
  wrapper.append(label + ' ', control);
  return control;
};
const addSelect = (
  label: string,
  choices: readonly (readonly [string, string])[],
  onChange: (value: string) => void,
  initial?: string,
) => {
  const list = document.createElement('select');
  for (const [value, text] of choices)
    list.appendChild(
      Object.assign(document.createElement('option'), {
        value,
        textContent: text,
      }),
    );
  if (initial !== undefined) list.value = initial;
  list.addEventListener('change', () => onChange(list.value));
  addField(label, list);
  return list;
};
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'People';
warGrid.height = 320;
target.append(warGrid);
const people = createPeople(200);
const c = attachColumnLayout<any>(warGrid, {
  rows: people,
  columnDefs: peopleColumns,
  columns: layoutColumns({
    name: { flex: 1 },
    company: { flex: 2 },
    email: { flex: 1 },
  }).slice(0, 5),
  getRowId: (row) => String(row.id),
});
addSelect(
  'Container width',
  [
    ['700', '700px'],
    ['900', '900px'],
    ['1100', '1100px'],
  ],
  (w) => c.layout.applyFlex(Number(w)),
  '900',
);
c.layout.applyFlex(900);
`;

export default {
  featureId: 'GRID-A08-F05',
  title: 'Flex Column Widths',
  description:
    'Columns can declare a flex factor so they share the remaining horizontal space proportionally, while fixed-width columns keep their width. This gives a responsive layout without imperative fit calls.',
  expectedBehavior:
    'The flex columns split the remaining width in proportion to their flex values, and they recompute when the container width changes. If a user drag-resizes a flex column, that column becomes fixed at the new width, and the flex columns to its right redistribute the remaining space.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columnDef.flex',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'columnDef.width',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Event',
      name: 'event:columnResized',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const c = mountColumnDemo(target, {
      columns: layoutColumns({
        name: { flex: 1 },
        company: { flex: 2 },
        email: { flex: 1 },
      }).slice(0, 5),
    });
    c.demo.select(
      'Container width',
      [
        ['700', '700px'],
        ['900', '900px'],
        ['1100', '1100px'],
      ],
      (w) => c.layout.applyFlex(Number(w)),
      '900',
    );
    c.layout.applyFlex(900);
  },
} satisfies Example;
