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
const panel = target.appendChild(document.createElement('div'));
const addOutput = (label: string, initial = '', _title?: string) => {
  const result = panel.appendChild(document.createElement('output'));
  result.setAttribute('aria-label', label);
  result.value = initial;
  return result;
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
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'People';
warGrid.height = 320;
target.append(warGrid, panel);
const people = createPeople(200);
const c = attachColumnLayout<any>(warGrid, {
  rows: people,
  columnDefs: peopleColumns,
  columns: layoutColumns({
    email: { group: 'Contact' },
    phone: { group: 'Contact' },
    name: { group: 'Person' },
    age: { group: 'Person' },
  }),
  getRowId: (row) => String(row.id),
  groups: true,
});
const result = addOutput('Group action', 'none', 'Actions');
for (const group of ['Person', 'Contact'])
  addButton(\`Hide \${group} group\`, () => {
    const ids = c.layout
      .all()
      .filter((x) => x.group === group)
      .map((x) => x.id);
    c.layout.setVisible(ids, false, 'menu');
    result.textContent = \`hide \${group}\`;
  });
addButton('Show all', () =>
  c.layout.setVisible(
    c.layout.all().map((x) => x.id),
    true,
  ),
);
`;

export default {
  featureId: 'GRID-A08-F36',
  title: 'Column-group header actions',
  description:
    'A group header can host configured actions with a stable group key. Group renaming reuses the editable label workflow in this part.',
  expectedBehavior:
    "Activating an action reports the current group's key once.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'groupHeaderActions',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'canRunGroupAction',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'onGroupHeaderAction',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const c = mountColumnDemo(target, {
      groups: true,
      columns: layoutColumns({
        email: { group: 'Contact' },
        phone: { group: 'Contact' },
        name: { group: 'Person' },
        age: { group: 'Person' },
      }),
    });
    const result = c.demo.output('Group action', 'none', 'Actions');
    for (const group of ['Person', 'Contact'])
      c.demo.button(`Hide ${group} group`, () => {
        const ids = c.layout
          .all()
          .filter((x) => x.group === group)
          .map((x) => x.id);
        c.layout.setVisible(ids, false, 'menu');
        result.textContent = `hide ${group}`;
      });
    c.demo.button('Show all', () =>
      c.layout.setVisible(
        c.layout.all().map((x) => x.id),
        true,
      ),
    );
  },
} satisfies Example;
