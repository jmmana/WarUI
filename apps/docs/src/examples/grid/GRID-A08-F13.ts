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
  columns: layoutColumns({ id: { lockVisible: true } }),
  getRowId: (row) => String(row.id),
});
const open = () =>
  c.menu(
    'Column chooser',
    c.layout.all().map((x) => ({
      label: \`\${x.hidden ? '☐' : '☑'} \${x.header}\`,
      disabled: !!x.lockVisible,
      run: () => {
        c.layout.setVisible([x.id], !!x.hidden, 'chooser');
        open();
      },
    })),
  );
addButton('Choose columns', open);
`;

export default {
  featureId: 'GRID-A08-F13',
  title: 'Column Chooser Panel',
  description:
    'A built-in panel lists all columns with checkboxes, so end users can manage column visibility without any custom UI. It can be opened from a toolbar button or from the header menu.',
  expectedBehavior:
    'The panel lists columns in their current display order, with checkboxes that reflect visibility. Toggling a checkbox updates the grid live. Columns with lockVisible appear with a disabled checkbox. Escape closes the panel and returns focus to the button that opened it.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'gridOptions.columnChooser',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'api.openColumnChooser()',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'api.closeColumnChooser()',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const c = mountColumnDemo(target, {
      columns: layoutColumns({ id: { lockVisible: true } }),
    });
    const open = () =>
      c.menu(
        'Column chooser',
        c.layout.all().map((x) => ({
          label: `${x.hidden ? '☐' : '☑'} ${x.header}`,
          disabled: !!x.lockVisible,
          run: () => {
            c.layout.setVisible([x.id], !!x.hidden, 'chooser');
            open();
          },
        })),
      );
    c.demo.button('Choose columns', open);
  },
} satisfies Example;
