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
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'People';
warGrid.height = 320;
target.append(warGrid, panel);
const people = createPeople(200);
const c = attachColumnLayout<any>(warGrid, {
  rows: people,
  columnDefs: peopleColumns,
  columns: layoutColumns({ id: { lockPosition: 'left' } }),
  getRowId: (row) => String(row.id),
});
const said = addOutput(
  'Announcement',
  'Focus a header and press Ctrl+Shift+Arrow',
  'Keyboard',
);
c.headerKeys((id, event) => {
  if (
    !event.ctrlKey ||
    !event.shiftKey ||
    (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')
  )
    return false;
  if (c.layout.keyboardMove(id, event.key)) {
    const order = c.layout.visible().map((x) => x.id);
    said.textContent = \`\${c.layout.get(id).header} moved to position \${order.indexOf(id) + 1} of \${order.length}\`;
  } else said.textContent = 'That move is not allowed';
  return true;
});
`;

export default {
  featureId: 'GRID-A08-F09',
  title: 'Keyboard Column Reordering',
  description:
    'Users can move the focused column left or right with keyboard shortcuts. Each move is announced. This gives full parity with drag reordering for keyboard and assistive-technology users.',
  expectedBehavior:
    "Ctrl+Shift+ArrowLeft or ArrowRight swaps the focused column with its neighbour. Focus follows the moved header. The announcement reads 'Region moved to position 3 of 10'. The column cannot cross a pinned or locked boundary unless pinning rules allow it.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'gridOptions.keyboardMoveBindings',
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
      columns: layoutColumns({ id: { lockPosition: 'left' } }),
    });
    const said = c.demo.output(
      'Announcement',
      'Focus a header and press Ctrl+Shift+Arrow',
      'Keyboard',
    );
    c.headerKeys((id, event) => {
      if (
        !event.ctrlKey ||
        !event.shiftKey ||
        (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')
      )
        return false;
      if (c.layout.keyboardMove(id, event.key)) {
        const order = c.layout.visible().map((x) => x.id);
        said.textContent = `${c.layout.get(id).header} moved to position ${order.indexOf(id) + 1} of ${order.length}`;
      } else said.textContent = 'That move is not allowed';
      return true;
    });
  },
} satisfies Example;
