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
target.append(warGrid);
const people = createPeople(200);
const c = attachColumnLayout<any>(warGrid, {
  rows: people,
  columnDefs: peopleColumns,
  columns: layoutColumns({
    name: { group: 'Person' },
    age: { group: 'Person' },
    email: { group: 'Contact' },
    phone: { group: 'Contact' },
  }),
  getRowId: (row) => String(row.id),
  groups: true,
});
addButton('Move Contact left', () => c.layout.moveGroup('Contact', -1));
addButton('Move Contact right', () => c.layout.moveGroup('Contact', 1));
addButton('Widen Person group', () => {
  const span = c.layout.groupSpans().find((s) => s.group === 'Person');
  if (span) c.layout.resizeGroup('Person', span.width + 80);
});
`;

export default {
  featureId: 'GRID-A08-F17',
  title: 'Group-Aware Reordering and Resizing',
  description:
    'This feature defines how moves and resizes interact with header groups. Groups can be marked as kept together so their children cannot be dragged out. Resizing a group header distributes the width change across its children.',
  expectedBehavior:
    "Dragging a group header moves all its children as a block. For a keepTogether group, its children can reorder only among themselves, and drop indicators outside the group are suppressed. Dragging a group's edge distributes the width delta across its children according to the selected mode, respecting each child's limits.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columnGroupDef.keepTogether',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'columnGroupDef.resizable',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Event',
      name: 'event:columnMoved',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const c = mountColumnDemo(target, {
      groups: true,
      columns: layoutColumns({
        name: { group: 'Person' },
        age: { group: 'Person' },
        email: { group: 'Contact' },
        phone: { group: 'Contact' },
      }),
    });
    c.demo.button('Move Contact left', () => c.layout.moveGroup('Contact', -1));
    c.demo.button('Move Contact right', () => c.layout.moveGroup('Contact', 1));
    c.demo.button('Widen Person group', () => {
      const span = c.layout.groupSpans().find((s) => s.group === 'Person');
      if (span) c.layout.resizeGroup('Person', span.width + 80);
    });
  },
} satisfies Example;
